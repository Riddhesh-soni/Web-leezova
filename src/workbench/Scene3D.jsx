import { useEffect, useRef, useState } from "react";
import { reduceMotion } from "../lib/anim";
import { addTicker, ORDER, progressOf } from "./motion";
import { whenSeen } from "./hooks";

/** 3D only where it will run well: WebGL, no reduced motion, not a small or low-power device. */
export function canUse3D() {
  if (typeof window === "undefined" || reduceMotion) return false;
  if (window.innerWidth < 760) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 8) <= 2) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Hosts one three.js scene.
 * - The static SVG blueprint (`fallback`) is rendered first and stays for reduced motion,
 *   no WebGL, or small/low-power devices.
 * - three.js is imported only when the host comes within ~200px of the viewport.
 * - Rendering runs on the shared loop and pauses while the canvas is off screen.
 * - The scene module exports createScene({ canvas, width, height, props }) returning
 *   { update(props), frame(time, dt, progress), resize(w, h), dispose() }.
 * `props` should be memoised by the caller; `progressRef` + `progressMode` feed scroll progress.
 */
export default function Scene3D({ load, fallback, props, progressRef, progressMode = "pass", className = "", style, onFallback }) {
  const host = useRef(null);
  const canvas = useRef(null);
  const api = useRef(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const [only2d, setOnly2d] = useState(() => !canUse3D());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (only2d) return;
    let dead = false;
    let offTick, ro, io;
    let visible = true;
    const off = whenSeen(host.current, async () => {
      try {
        const mod = await load();
        if (dead) return;
        const r = host.current.getBoundingClientRect();
        const a = mod.createScene({ canvas: canvas.current, width: r.width, height: r.height, props: propsRef.current });
        if (!a) {
          setOnly2d(true);
          onFallback?.();
          return;
        }
        api.current = a;
        ro = new ResizeObserver(([en]) => a.resize(en.contentRect.width, en.contentRect.height));
        ro.observe(host.current);
        io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
        io.observe(host.current);
        offTick = addTicker((t, dt) => {
          if (!visible) return;
          a.frame(t, dt, progressRef?.current ? progressOf(progressRef.current, progressMode) : 0);
        }, ORDER.scene);
        setReady(true);
      } catch (err) {
        console.warn("[Scene3D] falling back to the static drawing:", err);
        if (!dead) {
          setOnly2d(true);
          onFallback?.();
        }
      }
    }, 0, "200px");
    return () => {
      dead = true;
      off();
      offTick?.();
      ro?.disconnect();
      io?.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, [only2d]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.current?.update(props);
  }, [props]);

  return (
    <div ref={host} className={`scene-host ${ready && !only2d ? "is-3d" : ""} ${className}`} style={style}>
      <div className="scene-fallback">{fallback}</div>
      {!only2d && <canvas ref={canvas} aria-hidden="true" />}
    </div>
  );
}
