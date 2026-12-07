import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { animate, createAnimatable, utils } from "animejs";
import { reduceMotion } from "../lib/anim";

const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------------------------------------------------------------
   Embers — when a story reaches a moment (a card turns, the contact
   circle completes) burst(x, y) releases a few small accent-coloured
   flecks that drift up and fade. No cursor trail, nothing on ordinary clicks.
   The loop only runs while embers are alive.
   --------------------------------------------------------------- */
const FLECKS = ["#5442d6", "#0b7a6d", "#c98a12"];
export function Embers() {
  const ref = useRef(null);
  useEffect(() => {
    if (reduceMotion) return;
    const cv = ref.current;
    const c = cv.getContext("2d");
    const P = [];
    let raf = 0, running = false, last = 0, w = 0, h = 0;

    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();

    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      c.clearRect(0, 0, w, h);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        p.age += dt;
        if (p.age >= p.life) {
          P.splice(i, 1);
          continue;
        }
        p.vx *= 0.97;
        p.vy = p.vy * 0.97 - 14 * dt; // embers rise
        p.x += (p.vx + Math.sin(p.age * 3 + p.ph) * 6) * dt;
        p.y += p.vy * dt;
        const k = p.age / p.life;
        const a = (k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8) * p.a;
        // on paper: small solid flecks in the accent colours, with a faint halo of the same
        c.globalAlpha = a * 0.14;
        c.fillStyle = p.col;
        c.beginPath();
        c.arc(p.x, p.y, p.r * 3, 0, 6.283);
        c.fill();
        c.globalAlpha = a;
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, 6.283);
        c.fill();
      }
      c.globalAlpha = 1;
      if (P.length) raf = requestAnimationFrame(tick);
      else {
        running = false;
        c.clearRect(0, 0, w, h);
      }
    }

    const onBurst = (e) => {
      const { x, y, n = 10, spread = 1 } = e.detail || {};
      const count = Math.max(3, Math.round(n * 0.5));
      for (let i = 0; i < count; i++) {
        if (P.length > 80) P.shift();
        const ang = Math.random() * 6.283, v = (18 + Math.random() * 60) * spread;
        P.push({
          x: x + (Math.random() - 0.5) * 24 * spread, y: y + (Math.random() - 0.5) * 24 * spread,
          vx: Math.cos(ang) * v, vy: Math.sin(ang) * v * 0.6 - 20,
          r: 0.7 + Math.random() * 1.1, a: 0.55 + Math.random() * 0.45,
          life: 1.1 + Math.random() * 1.1, age: 0, ph: Math.random() * 6.283,
          col: FLECKS[(Math.random() * FLECKS.length) | 0],
        });
      }
      if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("sparkle", onBurst);
    window.addEventListener("resize", size);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("sparkle", onBurst);
      window.removeEventListener("resize", size);
    };
  }, []);
  return <canvas className="sparkles" ref={ref} aria-hidden="true" />;
}

/** Buttons press in a touch, and a soft light spreads from where they were pressed. */
export function usePressGlow() {
  useEffect(() => {
    if (reduceMotion) return;
    const down = (e) => {
      const b = e.target.closest?.(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      b.style.setProperty("--px", `${e.clientX - r.left}px`);
      b.style.setProperty("--py", `${e.clientY - r.top}px`);
      b.classList.remove("pressed");
      void b.offsetWidth; // restart the glow if pressed again quickly
      b.classList.add("pressed");
      clearTimeout(b._pressT);
      b._pressT = setTimeout(() => b.classList.remove("pressed"), 700);
    };
    window.addEventListener("pointerdown", down, { passive: true });
    return () => window.removeEventListener("pointerdown", down);
  }, []);
}

/* ---------------------------------------------------------------
   Cursor — a ring that trails the pointer and swells over anything
   you can click. Buttons, links, chips and pills lean toward it and
   wobble back into place when it leaves.
   --------------------------------------------------------------- */
const MAGNET = "a, button, .chip, .pill";
// the cursor never pulls these around: they are positioned or animated by their own code
const LEAVE_ALONE = "input, textarea, select, .tarot-table, .book-place, .wm, .mobile-menu, .pin, .work-card, .team-flip, .fw-list button, .ba-box, .tile, .cap-list a, .cs-toc a, .faq summary, .ft-block a";
const HOVER = "a, button, .flip, .chip, .pill, label, [role='button']";

export function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!fine() || reduceMotion) return;
    const cur = ref.current;
    const follow = createAnimatable(cur, { x: 450, y: 450, ease: "out(3)" });
    let shown = false, mag = null;

    const release = (el) => animate(el, { x: 0, y: 0, duration: 900, ease: "outElastic(1, .4)" });
    const pull = (el, e) => {
      const r = el.getBoundingClientRect();
      const btn = el.classList.contains("btn");
      const k = btn ? 0.3 : 0.2, lim = btn ? 14 : 8;
      const c = (v) => Math.max(-lim, Math.min(lim, v));
      animate(el, { x: c((e.clientX - r.left - r.width / 2) * k), y: c((e.clientY - r.top - r.height / 2) * k), duration: 300, ease: "outQuad" });
    };

    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      if (!shown) {
        utils.set(cur, { x: e.clientX, y: e.clientY });
        shown = true;
      }
      cur.classList.add("on");
      follow.x(e.clientX);
      follow.y(e.clientY);
      const t = e.target;
      const typing = !!t.closest?.("input, textarea, select");
      cur.classList.toggle("text", typing);
      cur.classList.toggle("hover", !typing && !!t.closest?.(HOVER));
      const el = t.closest?.(MAGNET);
      const next = el && !el.closest(LEAVE_ALONE) ? el : null;
      if (next !== mag) {
        if (mag) release(mag);
        mag = next;
      }
      if (mag) pull(mag, e);
    };
    const down = () => cur.classList.add("down");
    const up = () => cur.classList.remove("down");
    const out = () => {
      cur.classList.remove("on");
      if (mag) release(mag), (mag = null);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, []);
  return <div className="cursor" ref={ref} aria-hidden="true"><i /></div>;
}

/** Cards and `.spot` elements light up under the pointer (drives --mx / --my). */
export function useSpotlight() {
  useEffect(() => {
    if (!fine()) return;
    let raf = 0, ev = null;
    const apply = () => {
      raf = 0;
      const el = ev.target.closest?.(".card, .spot");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${ev.clientX - r.left}px`);
      el.style.setProperty("--my", `${ev.clientY - r.top}px`);
    };
    const move = (e) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
}

/* ---------------------------------------------------------------
   Page change — the new page fades up out of the dark while a single
   hairline of light crosses the top of the screen.
   --------------------------------------------------------------- */
export function PageVeil({ main }) {
  const { pathname } = useLocation();
  const line = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotion || !main.current) return;
    const page = main.current;
    // opacity only: a transform here would trap the stories' fixed and sticky layers
    const fade = animate(page, { opacity: [0, 1], duration: 650, delay: 60, ease: "outQuad", onComplete: () => (page.style.opacity = "") });
    const sweep = animate(line.current, {
      scaleX: [0, 1],
      opacity: [{ from: 0, to: 1, duration: 120 }, { to: 1, duration: 520 }, { to: 0, duration: 360 }],
      duration: 1000,
      ease: "inOutQuart",
    });
    return () => {
      fade.cancel();
      sweep.cancel();
      page.style.opacity = "";
    };
  }, [pathname, main]);

  return <i className="page-line" ref={line} aria-hidden="true" />;
}
