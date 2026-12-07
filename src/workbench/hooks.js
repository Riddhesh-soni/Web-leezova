import { useEffect, useLayoutEffect, useRef } from "react";
import { animate, stagger, utils, svg } from "animejs";
import { reduceMotion } from "../lib/anim";
import { addTicker, progressOf } from "./motion";

/** Run `fn(time, dt)` every frame of the shared loop while mounted. */
export function useTicker(fn, order, deps = []) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => addTicker((t, dt) => ref.current(t, dt), order), deps); // eslint-disable-line react-hooks/exhaustive-deps
}

/**
 * Calls `onChange(p)` whenever the reader's progress through `ref` changes.
 * Reads Lenis' scroll through the shared loop; does nothing with reduced motion.
 */
export function useScrollProgress(ref, mode, onChange) {
  const last = useRef(-1);
  useTicker(() => {
    if (reduceMotion || !ref.current) return;
    const p = progressOf(ref.current, mode);
    if (Math.abs(p - last.current) < 0.0005) return;
    last.current = p;
    onChange(p);
  });
}

/** Fires `fn` once, the first time `el` is at least `threshold` visible. */
export function whenSeen(el, fn, threshold = 0.2, rootMargin = "0px") {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        fn(en.target);
      }
    },
    { threshold, rootMargin }
  );
  [].concat(el).filter(Boolean).forEach((e) => io.observe(e));
  return () => io.disconnect();
}

/**
 * Small entrances for everything marked with data-wb inside `ref`:
 *   up       fades and rises 16px
 *   stagger  direct children fade up one after another
 *   count    counts from 0 to data-to (the real number is in the HTML from the start)
 *   draw     strokes in an SVG draw themselves; .dim-line elements grow left to right
 * Content is visible in the HTML; it's only hidden here, just before first paint.
 */
export function useWbReveal(ref, deps = []) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || reduceMotion) return;
    const offs = [];
    const anims = [];
    for (const el of root.querySelectorAll("[data-wb]")) {
      const kind = el.dataset.wb;
      const delay = +(el.dataset.delay || 0);
      if (kind === "up") {
        utils.set(el, { opacity: 0, y: 16 });
        offs.push(whenSeen(el, () => anims.push(animate(el, { opacity: 1, y: 0, duration: 700, delay, ease: "outCubic" })), 0.12));
      } else if (kind === "stagger") {
        const kids = [...el.children];
        utils.set(kids, { opacity: 0, y: 18 });
        offs.push(whenSeen(el, () => anims.push(animate(kids, { opacity: 1, y: 0, duration: 650, delay: stagger(60, { start: delay }), ease: "outCubic" })), 0.08));
      } else if (kind === "count") {
        const to = +el.dataset.to;
        const suffix = el.dataset.suffix || "";
        const prefix = el.dataset.prefix || "";
        offs.push(whenSeen(el, () => {
          const o = { v: 0 };
          anims.push(animate(o, {
            v: to, duration: 900, delay, ease: "outCubic",
            onUpdate: () => (el.textContent = prefix + Math.round(o.v) + suffix),
            onComplete: () => (el.textContent = prefix + to + suffix),
          }));
        }, 0.5));
      } else if (kind === "draw") {
        if (el.classList.contains("dim-line")) {
          utils.set(el, { scaleX: 0 });
          offs.push(whenSeen(el, () => anims.push(animate(el, { scaleX: 1, duration: 800, delay, ease: "outCubic" })), 0.3));
        } else {
          const strokes = svg.createDrawable(el.querySelectorAll("path, line, polyline, rect, circle, ellipse"));
          utils.set(strokes, { draw: "0 0" });
          offs.push(whenSeen(el, () => anims.push(animate(strokes, { draw: ["0 0", "0 1"], duration: 900, delay: stagger(40, { start: delay }), ease: "outCubic" })), 0.25));
        }
      }
    }
    return () => {
      offs.forEach((off) => off());
      anims.forEach((a) => a.revert());
      for (const el of root.querySelectorAll("[data-wb]")) {
        if (el.dataset.wb === "stagger") utils.set([...el.children], { opacity: 1, y: 0 });
        else if (el.dataset.wb !== "count") utils.set(el, { opacity: 1, y: 0, scaleX: 1 });
      }
    };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}
