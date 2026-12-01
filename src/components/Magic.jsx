import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { animate, createAnimatable, utils } from "animejs";
import { reduceMotion } from "../lib/anim";

const fine = () => matchMedia("(hover: hover) and (pointer: fine)").matches;

/* ---------------------------------------------------------------
   Starfield — a fixed night sky behind every page. Stars twinkle,
   drift with the scroll at different depths, and now and then a
   shooting star crosses. Like a lantern held up to the sky, stars
   near the pointer brighten a little. ~30fps, nothing when hidden.
   --------------------------------------------------------------- */
export function Starfield() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    const c = cv.getContext("2d");
    const TINTS = ["255,255,255", "214,208,255", "190,240,234", "255,233,190"];
    let w = 0, h = 0, stars = [], raf = 0, last = 0, shoot = null, nextShoot = performance.now() + 3500;
    // the lantern: eases toward the pointer, and fades out when the pointer leaves
    const lamp = { x: -999, y: -999, tx: -999, ty: -999, k: 0, on: 0 };
    const LAMP_R = 170;

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(280, (w * h) / 6500));
      stars = Array.from({ length: n }, () => {
        const bright = Math.random() < 0.07;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          z: Math.random(),
          r: bright ? 1.1 + Math.random() * 0.9 : 0.5 + Math.random() * 0.8,
          bright,
          tw: 0.5 + Math.random() * 2.2,
          ph: Math.random() * 6.283,
          tint: TINTS[Math.random() < 0.65 ? 0 : 1 + ((Math.random() * 3) | 0)],
        };
      });
    }

    function paint(now) {
      const t = now / 1000, sy = window.scrollY;
      lamp.x += (lamp.tx - lamp.x) * 0.18;
      lamp.y += (lamp.ty - lamp.y) * 0.18;
      lamp.k += (lamp.on - lamp.k) * 0.08;
      c.clearRect(0, 0, w, h);
      for (const s of stars) {
        let y = (s.y - sy * (0.015 + s.z * 0.05)) % h;
        if (y < 0) y += h;
        const tw = reduceMotion ? 0.8 : 0.5 + 0.5 * Math.sin(t * s.tw + s.ph);
        let lit = 0;
        if (lamp.k > 0.01) {
          const dx = s.x - lamp.x, dy = y - lamp.y, d2 = dx * dx + dy * dy;
          if (d2 < LAMP_R * LAMP_R) lit = (1 - Math.sqrt(d2) / LAMP_R) ** 2 * lamp.k;
        }
        c.globalAlpha = Math.min(1, (0.25 + 0.75 * tw) * (0.35 + s.z * 0.65) + lit * 0.75);
        c.fillStyle = `rgb(${s.tint})`;
        const r = s.r * (1 + lit * 0.7);
        if (s.bright || lit > 0.35) {
          c.beginPath();
          c.arc(s.x, y, r, 0, 6.283);
          c.fill();
          c.globalAlpha *= 0.45;
          const g = r * (2.5 + tw * 2 + lit * 2);
          c.fillRect(s.x - g, y - 0.35, g * 2, 0.7);
          c.fillRect(s.x - 0.35, y - g, 0.7, g * 2);
        } else {
          c.fillRect(s.x - r / 2, y - r / 2, r, r);
        }
      }
      if (!reduceMotion) {
        if (!shoot && now > nextShoot) {
          shoot = { x: w * (0.3 + Math.random() * 0.7), y: h * Math.random() * 0.45, t0: now, len: 110 + Math.random() * 130, ang: Math.PI * (0.78 + Math.random() * 0.12) };
        }
        if (shoot) {
          const k = (now - shoot.t0) / 950;
          if (k >= 1) {
            shoot = null;
            nextShoot = now + 6000 + Math.random() * 9000;
          } else {
            const d = k * 460;
            const x = shoot.x + Math.cos(shoot.ang) * d, y = shoot.y + Math.sin(shoot.ang) * d;
            const tx = x - Math.cos(shoot.ang) * shoot.len, ty = y - Math.sin(shoot.ang) * shoot.len;
            const g = c.createLinearGradient(x, y, tx, ty);
            g.addColorStop(0, `rgba(255,255,255,${0.95 * Math.sin(Math.PI * k)})`);
            g.addColorStop(1, "rgba(169,155,255,0)");
            c.globalAlpha = 1;
            c.strokeStyle = g;
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(x, y);
            c.lineTo(tx, ty);
            c.stroke();
          }
        }
      }
      c.globalAlpha = 1;
    }

    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;
      last = now;
      paint(now);
    }

    const onResize = () => {
      build();
      if (reduceMotion) paint(0);
    };
    build();
    if (reduceMotion) {
      paint(0);
      const onScroll = () => paint(0);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
      };
    }
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", onResize);
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return;
      if (lamp.on === 0) (lamp.x = e.clientX), (lamp.y = e.clientY);
      lamp.tx = e.clientX;
      lamp.ty = e.clientY;
      lamp.on = 1;
    };
    const onLeave = () => (lamp.on = 0);
    if (fine()) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return <canvas className="stars" ref={ref} aria-hidden="true" />;
}

/* ---------------------------------------------------------------
   Embers — when a story reaches a moment (a card turns, the contact
   circle completes) burst(x, y) releases a few slow gold motes that
   drift up and fade. No cursor trail, nothing on ordinary clicks.
   The loop only runs while embers are alive.
   --------------------------------------------------------------- */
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
      c.globalCompositeOperation = "lighter";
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
        c.globalAlpha = a * 0.25;
        c.fillStyle = "#ffcf7a";
        c.beginPath();
        c.arc(p.x, p.y, p.r * 3.2, 0, 6.283);
        c.fill();
        c.globalAlpha = a;
        c.fillStyle = "#fff1d0";
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, 6.283);
        c.fill();
      }
      c.globalCompositeOperation = "source-over";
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
const LEAVE_ALONE = "input, textarea, select, .tarot-table, .book-place, .wm, .mobile-menu";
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
