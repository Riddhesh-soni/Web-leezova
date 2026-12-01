import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { animate, onScroll, stagger, utils } from "animejs";
import { useBookCall } from "./BookCall";
import { CONTACT } from "../content";
import { NAV } from "./nav";
import { burst, onEnter, reduceMotion, useReveal } from "../lib/anim";
import "./footer.css";

// The footer is every page's closing line. [before, magic word, after, sub-line]
const DEFAULT_SUB = "Tell us what you're building. We'll reply within one working day with honest next steps — even if that's \"you don't need us yet\".";
const LINES = {
  "/": ["Let's make something", "magical", ".", DEFAULT_SUB],
  "/aboutUs": ["Let's build something that", "lasts", ".", DEFAULT_SUB],
  "/solutions": ["Don't see your industry?", "Ask us", ".", "If it runs on people, paperwork and processes, we've probably untangled something like it before."],
  "/products": ["See it running on", "your data", ".", "We'll set up a demo with your departments, shifts and payroll rules, so you can judge it on your own business — not ours."],
  "/trustedBy": ["Your project could be", "next", ".", DEFAULT_SUB],
  "/contact": ["Rather talk it", "through", "?", `Call ${CONTACT.phone} or message us on WhatsApp — a real engineer picks up.`],
};

function Call() {
  const { pathname } = useLocation();
  const [a, magic, b, sub] = LINES[pathname] || LINES["/"];
  const openBookCall = useBookCall();
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div className="night-call" ref={ref}>
      <p className="mono sec-label" data-reveal="up">The next chapter</p>
      <h2 data-reveal="words">{a} <span className="magic">{magic}</span>{b}</h2>
      <p data-reveal="up" data-delay="200">{sub}</p>
      <div className="night-actions" data-reveal="up" data-delay="320">
        <button className="btn" onClick={openBookCall}>Book a call <span className="arrow">→</span></button>
        <a className="night-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
      </div>
    </div>
  );
}

/* ---------- The wordmark: hand-lettered, drawn in light ---------- */
const WORD = "leezova";

function Wordmark() {
  const svgRef = useRef(null);
  const [m, setM] = useState(null);

  // Lay each letter where the font's own kerning puts it, once Fraunces has loaded
  useLayoutEffect(() => {
    let dead = false;
    const measure = () => {
      const t = svgRef.current?.querySelector(".wm-measure");
      if (dead || !t) return;
      try {
        const xs = [...WORD].map((_, i) => t.getStartPositionOfChar(i).x);
        const bb = t.getBBox();
        setM({ xs, vb: [bb.x - 12, bb.y - 26, bb.width + 70, bb.height + 44], end: bb.x + bb.width, top: bb.y });
      } catch {
        /* keep the single-word fallback */
      }
    };
    const fonts = document.fonts?.load('italic 600 200px "Fraunces"') || Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => requestAnimationFrame(measure), measure);
    return () => {
      dead = true;
    };
  }, []);

  useEffect(() => {
    if (!m) return;
    const svgEl = svgRef.current;
    const strokes = [...svgEl.querySelectorAll(".wm-stroke")];
    const fills = [...svgEl.querySelectorAll(".wm-base, .wm-lit")];
    const lantern = svgEl.querySelector(".wm-lantern");
    const [vx, vy, vw, vh] = m.vb;
    const D = 760; // longer than any glyph outline at 200 units
    const disposers = [];

    // 1 · the outline draws itself, then the letters fill with night and light
    if (!reduceMotion) {
      utils.set(strokes, { strokeDasharray: D, strokeDashoffset: D });
      utils.set(fills, { opacity: 0 });
      disposers.push(onEnter(svgEl, () => {
        animate(strokes, { strokeDashoffset: [D, 0], duration: 2600, delay: stagger(140), ease: "inOutSine" });
        animate(fills, { opacity: [0, 1], duration: 1600, delay: stagger(70, { start: 1300 }), ease: "outQuad" });
      }, 0.35));
    }

    // 2 · a lantern of light follows the pointer, and wanders on its own when idle
    const L = { x: vx + vw * 0.3, y: vy + vh * 0.5, tx: vx + vw * 0.3, ty: vy + vh * 0.5, lastMove: -1e9 };
    let raf = 0, visible = false;
    const pt = svgEl.createSVGPoint();
    const footer = svgEl.closest("footer");
    const move = (e) => {
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return;
      pt.x = e.clientX;
      pt.y = e.clientY;
      const p = pt.matrixTransform(ctm.inverse());
      L.tx = p.x;
      L.ty = Math.max(vy, Math.min(vy + vh, p.y));
      L.lastMove = performance.now();
    };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      if (now - L.lastMove > 1600) {
        const t = now / 1000;
        L.tx = vx + vw * (0.5 + 0.46 * Math.sin(t * 0.32));
        L.ty = vy + vh * (0.5 + 0.22 * Math.sin(t * 0.71));
      }
      L.x += (L.tx - L.x) * 0.08;
      L.y += (L.ty - L.y) * 0.08;
      lantern.setAttribute("cx", L.x.toFixed(1));
      lantern.setAttribute("cy", L.y.toFixed(1));
    };
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting));
    io.observe(svgEl);
    if (!reduceMotion) {
      footer?.addEventListener("pointermove", move, { passive: true });
      raf = requestAnimationFrame(loop);
    }
    return () => {
      disposers.forEach((d) => d());
      io.disconnect();
      cancelAnimationFrame(raf);
      footer?.removeEventListener("pointermove", move);
    };
  }, [m]);

  // 3 · letters hop when you touch them, shedding sparkles
  const hop = (e) => {
    const g = e.currentTarget;
    if (reduceMotion || g.dataset.busy) return;
    g.dataset.busy = "1";
    const r = g.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.35, 12, 0.9);
    animate(g, {
      y: [{ to: -22, duration: 240, ease: "outQuad" }, { to: 0, duration: 760, ease: "outBounce" }],
      rotate: [{ to: -7, duration: 240, ease: "outQuad" }, { to: 0, duration: 760, ease: "outElastic(1, .5)" }],
      onComplete: () => delete g.dataset.busy,
    });
  };

  const vb = m ? m.vb : [0, -175, 960, 230];
  return (
    <svg className="wm" ref={svgRef} viewBox={vb.join(" ")} role="img" aria-label="Leezova">
      <defs>
        <linearGradient id="wmStroke" gradientUnits="userSpaceOnUse" x1={vb[0]} y1="0" x2={vb[0] + vb[2]} y2="0">
          <stop offset="0" stopColor="#5ce1cf" />
          <stop offset="0.5" stopColor="#a99bff" />
          <stop offset="1" stopColor="#ff94cb" />
        </linearGradient>
        <linearGradient id="wmBase" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#332a72" />
          <stop offset="1" stopColor="#1c1742" />
        </linearGradient>
        <linearGradient id="wmLit" gradientUnits="userSpaceOnUse" x1={vb[0]} y1={vb[1]} x2={vb[0] + vb[2]} y2={vb[1] + vb[3]}>
          <stop offset="0" stopColor="#7ff0df" />
          <stop offset="0.35" stopColor="#9fd8ff" />
          <stop offset="0.65" stopColor="#c4b8ff" />
          <stop offset="1" stopColor="#ffb0d9" />
        </linearGradient>
        <radialGradient id="wmLanternGrad">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="wmLantern" maskUnits="userSpaceOnUse" x={vb[0] - 200} y={vb[1] - 200} width={vb[2] + 400} height={vb[3] + 400}>
          <circle className="wm-lantern" cx={vb[0] + vb[2] * 0.3} cy={vb[1] + vb[3] / 2} r={vb[3] * 0.95} fill="url(#wmLanternGrad)" />
        </mask>
        <filter id="wmGlow" x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="7" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <text className="wm-measure" x="0" y="0" aria-hidden="true" style={{ visibility: m ? "hidden" : "visible" }}>{WORD}</text>
      {m && [...WORD].map((ch, i) => (
        <g className="wm-l" key={i} onPointerEnter={hop}>
          <text className="wm-base" x={m.xs[i]} y="0">{ch}</text>
          <text className="wm-lit" x={m.xs[i]} y="0" mask="url(#wmLantern)">{ch}</text>
          <text className="wm-stroke" x={m.xs[i]} y="0">{ch}</text>
        </g>
      ))}
      {m && (
        <path
          className="wm-spark"
          transform={`translate(${m.end + 26} ${m.top + 22})`}
          d="M0 -24 C3 -7 7 -3 24 0 C7 3 3 7 0 24 C-3 7 -7 3 -24 0 C-7 -3 -3 -7 0 -24Z"
        />
      )}
    </svg>
  );
}

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export default function Footer() {
  const ref = useRef(null);
  const moon = useRef(null);
  const cols = useRef(null);
  const { pathname } = useLocation();
  const stars = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 42 }, () => ({ left: `${r() * 100}%`, top: `${r() * 62}%`, s: 1 + r() * 2, d: `${2 + r() * 4}s`, dl: `${-r() * 6}s` }));
  }, []);

  // the moon rises as the footer scrolls into view
  useEffect(() => {
    if (reduceMotion) return;
    const a = animate(moon.current, {
      y: [150, 0],
      rotate: [-24, 0],
      opacity: [0.2, 1],
      ease: "linear",
      autoplay: onScroll({ target: ref.current, enter: "bottom top", leave: "bottom bottom", sync: 0.3 }),
    });
    return () => a.revert();
  }, [pathname]);

  // link columns arrive one after another
  useEffect(() => {
    if (reduceMotion) return;
    const items = [...cols.current.querySelectorAll("h4, li")];
    utils.set(items, { opacity: 0, y: 18 });
    const off = onEnter(cols.current, () =>
      animate(items, { opacity: 1, y: 0, duration: 900, delay: stagger(45), ease: "outExpo" })
    , 0.2);
    return () => {
      off();
      utils.set(items, { opacity: 1, y: 0 });
    };
  }, []);

  const toTop = () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="night" ref={ref}>
      <div className="night-stars" aria-hidden="true">
        {stars.map((s, i) => (
          <i key={i} style={{ left: s.left, top: s.top, width: s.s, height: s.s, "--d": s.d, "--dl": s.dl }} />
        ))}
      </div>
      <svg className="night-moon" ref={moon} viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <radialGradient id="moonHalo">
            <stop offset="0.3" stopColor="#ffe3a6" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffe3a6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="moonFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="1" stopColor="#ffd27d" />
          </linearGradient>
          <mask id="moonCut">
            <rect width="200" height="200" fill="#fff" />
            <circle cx="126" cy="82" r="52" fill="#000" />
          </mask>
        </defs>
        <circle cx="100" cy="100" r="98" fill="url(#moonHalo)" />
        <circle cx="100" cy="100" r="54" fill="url(#moonFill)" mask="url(#moonCut)" />
      </svg>

      <div className="wrap">
        <div className="night-top">
          <Call key={pathname} />
          <nav className="night-cols" ref={cols} aria-label="Footer">
            <div>
              <h4 className="mono">Explore</h4>
              <ul>
                <li><Link to="/">Home</Link></li>
                {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
              </ul>
            </div>
            <div>
              <h4 className="mono">Talk to us</h4>
              <ul>
                <li><a href={`mailto:${CONTACT.email}`}>Email</a></li>
                <li><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
                <li><a href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
                <li><a href={CONTACT.map} target="_blank" rel="noopener">Indore, India</a></li>
              </ul>
            </div>
            <div>
              <h4 className="mono">Follow</h4>
              <ul>{CONTACT.social.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}</ul>
            </div>
          </nav>
        </div>

        <div className="night-base">
          <span>© {new Date().getFullYear()} Leezova Technologies Pvt. Ltd.</span>
          <span>Crafted in Indore with Python, Java &amp; a little magic.</span>
          <button className="to-top" onClick={toTop}>Back to the stars <span aria-hidden="true">↑</span></button>
        </div>
      </div>
    </footer>
  );
}
