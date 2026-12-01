import { useLayoutEffect, useRef } from "react";
import { createTimeline, onScroll, splitText, stagger, utils, createScope } from "animejs";
import { CLIENTS } from "../content";
import { reduceMotion, paintMagic, drawables, burst } from "../lib/anim";
import { useBookCall } from "../components/BookCall";
import { captionIn, captionOut } from "./captions";
import { ArcanaFace, CardBack, STAR } from "./arcana";
import "./story.css";
import "./tarot.css";

/* ======================================================
   THE READING — our clients as a tarot spread. The deck is
   shuffled and fanned as you scroll; each client's card is
   drawn, turned over and read, then laid back face up.
   The seventh card, in the middle, is the reader's own.
   ====================================================== */

const N = 7;
const CENTER = 3; // the Star waits in the middle of the fan
const SLOTS = [0, 1, 2, 4, 5, 6]; // where each client's card sits in the fan, left to right
const READ_AT = (k) => 2300 + k * 1150;
const FINALE = READ_AT(SLOTS.length);
const TINT = { sky: "#7fcbff", violet: "#a99bff", teal: "#5ce1cf", sun: "#ffd27d", coral: "#ff9e8a", mint: "#74e4ae", rose: "#ff94cb" };
const DEG = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const host = (url) => new URL(url).hostname.replace(/^www\./, "");

// cards in fan order (which is also DOM and stacking order)
const CARDS = Array.from({ length: N }, (_, slot) => {
  if (slot === CENTER) return { ...STAR };
  const c = CLIENTS[SLOTS.indexOf(slot)];
  return { num: c.arcana.num, name: c.arcana.name, art: c.arcana.art, who: c.short, tint: c.tint };
});

const MOTES = Array.from({ length: 14 }, (_, i) => {
  const r = (k) => ((Math.sin(i * 91.7 + k * 47.3) * 43758.5453) % 1 + 1) % 1;
  return { left: `${8 + r(1) * 84}%`, dur: `${9 + r(2) * 8}s`, delay: `${-r(3) * 14}s`, s: (0.5 + r(4) * 0.8).toFixed(2) };
});

// 0 · I · II … XXI around the reading circle
const NUMERALS = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

export default function TarotStory() {
  const sectionRef = useRef(null);
  const openBookCall = useBookCall();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = section.querySelector(".stage");
    const cards = [...section.querySelectorAll(".tcard")];
    const flips = cards.map((c) => c.querySelector(".tflip"));
    const caps = [...section.querySelectorAll(".caption")];
    const glow = section.querySelector(".tarot-glow");
    const tall = matchMedia("(max-width: 860px), (max-aspect-ratio: 11/10)");
    const splitters = [];

    // Everything the timelines animate is plain numbers; render() turns them into transforms.
    const st = cards.map(() => ({ in: reduceMotion ? 1 : 0, sx: 0, fan: 0, lift: 0, flip: 0, pop: 0 }));
    const G = { enter: 0, dim: 0, recede: 0 };
    const lastFlip = st.map(() => 0);
    let L = null;
    let tl = null;
    let glowTint = "";

    const measure = () => {
      const W = stage.clientWidth, H = stage.clientHeight;
      const narrow = tall.matches;
      const cw = narrow ? Math.min(W * 0.3, H * 0.2) : Math.min(W * 0.15, H * 0.25);
      const ch = cw * 1.62;
      const ax = narrow ? W / 2 : W * 0.67;
      L = {
        W, H, cw, ch, ax,
        // before you scroll: a loose pile beside (or under) the headline
        hx: narrow ? W * 0.5 : W * 0.73, hy: narrow ? H * 0.66 : H * 0.56, hk: narrow ? 0.9 : 1.06,
        // the deck on the table, the fan, and where a drawn card is held up to read
        dy: narrow ? H * 0.5 : H * 0.53,
        fy: narrow ? H * 0.53 : H * 0.6, fk: narrow ? 0.86 : 1, step: narrow ? 8 : 8.5,
        rho: ch * (narrow ? 0.86 : 1) * 1.65, recY: narrow ? H * 0.03 : H * 0.09,
        ux: ax, uy: narrow ? H * 0.28 : H * 0.47, uk: narrow ? 1.2 : 1.42,
      };
      const s = stage.style;
      s.setProperty("--cw", `${cw.toFixed(1)}px`);
      s.setProperty("--ch", `${ch.toFixed(1)}px`);
      s.setProperty("--ux", `${L.ux.toFixed(1)}px`);
      s.setProperty("--uy", `${L.uy.toFixed(1)}px`);
      s.setProperty("--rr", `${(narrow ? Math.min(W * 0.47, H * 0.3) : Math.min(H * 0.43, W * 0.3)).toFixed(1)}px`);
    };

    const render = () => {
      if (!L) return;
      const t = tl ? tl.currentTime : 0;
      let top = -1, topLift = 0;
      for (let i = 0; i < N; i++) {
        const s = st[i], o = i - CENTER;
        // 1 · the deck: a loose pile at first, a neat stack in the middle of the table once you scroll
        let x = mix(L.hx + o * L.cw * 0.07, L.ax + o * 0.5, G.enter);
        let y = mix(L.hy - o * 2, L.dy - i * 1.3, G.enter);
        let r = mix(-9 + o * 3.4, i % 2 ? -1.2 : 1.4, G.enter);
        let k = mix(L.hk, 1, G.enter);
        // the shuffle pulls the halves out to either side and riffles them back
        x += s.sx * L.cw * 0.62;
        y -= Math.abs(s.sx) * L.ch * 0.05;
        r += s.sx * 9;
        // dealt in on load
        y += (1 - s.in) * L.H * 0.6;
        r += (1 - s.in) * (o * 6 - 14);
        // 2 · the fan
        if (s.fan > 0) {
          const th = o * L.step;
          const shrink = 1 - G.recede * 0.08;
          const rho = L.rho * shrink;
          x = mix(x, L.ax + Math.sin(th * DEG) * rho, s.fan);
          y = mix(y, L.fy + G.recede * L.recY + rho * (1 - Math.cos(th * DEG)), s.fan);
          r = mix(r, th, s.fan);
          k = mix(k, L.fk * shrink, s.fan);
        }
        // 3 · drawn from the fan and held up to be read
        if (s.lift > 0) {
          x = mix(x, L.ux, s.lift);
          y = mix(y, L.uy, s.lift) - Math.sin(Math.PI * s.lift) * L.ch * 0.22;
          r = mix(r, 0, s.lift);
          k = mix(k, L.uk, s.lift);
          if (s.lift > topLift) (topLift = s.lift), (top = i);
        }
        k *= 1 + s.pop * 0.07;

        const el = cards[i];
        el.style.transform = `translate3d(${(x - L.cw / 2).toFixed(2)}px, ${(y - L.ch / 2).toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg) scale(${k.toFixed(4)})`;
        el.style.opacity = s.in < 1 ? Math.min(1, s.in * 2.5).toFixed(3) : "";
        el.style.zIndex = s.lift > 0.1 ? 40 : 10 + i;
        el.style.setProperty("--dim", (G.dim * Math.max(0, 1 - s.lift * 1.6)).toFixed(3));
        el.classList.toggle("up", s.lift > 0.6);
        flips[i].style.transform = `rotateY(${s.flip.toFixed(2)}deg)`;

        // a little shower of sparks as each card turns face up
        if (!reduceMotion && lastFlip[i] < 90 && s.flip >= 90 && s.lift > 0.5) {
          const sr = stage.getBoundingClientRect();
          if (sr.top <= 1 && sr.bottom > innerHeight * 0.8) burst(sr.left + x, sr.top + y, 18, 1.2);
        }
        lastFlip[i] = s.flip;
      }

      // the glow behind the drawn card takes its colour
      glow.style.opacity = (topLift * 0.55).toFixed(3);
      const tint = top >= 0 ? TINT[CARDS[top].tint] : glowTint;
      if (tint && tint !== glowTint) glow.style.backgroundColor = glowTint = tint;

      // only the caption on screen may take clicks
      caps.forEach((c, k) => {
        const on = k < SLOTS.length ? t >= READ_AT(k) + 380 && t < READ_AT(k) + 1150 : t >= FINALE + 450;
        c.classList.toggle("on", on);
      });
    };

    const scope = createScope({ root: section }).add(() => {
      const h1 = splitText(".tarot-hero h1", { words: { wrap: "clip" } });
      splitters.push(h1);
      paintMagic(h1);
      const arts = cards.map((c) => drawables(c.querySelector(".t-art")));
      arts.forEach((a) => utils.set(a, { draw: "0 0" }));

      tl = createTimeline({
        defaults: { ease: "inOutSine", duration: 500 },
        autoplay: onScroll({ target: section, enter: "top top", leave: "bottom bottom", sync: 0.15 }),
        onRender: render,
      });

      // 0 · the headline steps aside and the pile slides to the middle of the table
      tl.add(".tarot-hero", { opacity: [1, 0], y: [0, -60], filter: ["blur(0px)", "blur(8px)"], duration: 650, ease: "inQuad" }, 0)
        .add(".scroll-cue", { opacity: [1, 0], duration: 300 }, 0)
        .add(G, { enter: [0, 1], duration: 800, ease: "inOutQuad" }, 0)
        .add(".tarot-ring", { opacity: [0.18, 0.85], scale: [0.82, 1], rotate: [-40, 0], duration: 1700, ease: "outQuad" }, 300);

      // 1 · the shuffle: halves pull apart, then riffle back together
      st.forEach((s, i) => {
        const side = i % 2 ? -1 : 1;
        tl.add(s, {
          sx: [
            { from: 0, to: side * (0.75 + (i % 3) * 0.14), duration: 340, ease: "outQuad" },
            { to: 0, duration: 380, ease: "inOutQuad" },
          ],
        }, 760 + i * 24);
      });

      // 2 · the fan opens from the middle
      st.forEach((s, i) => tl.add(s, { fan: [0, 1], duration: 650, ease: "inOutCubic" }, 1560 + Math.abs(i - CENTER) * 45));

      // 3 · each client's card: drawn, turned, read, laid back face up
      SLOTS.forEach((slot, k) => {
        const b = READ_AT(k), s = st[slot];
        if (k === 0) tl.add(G, { dim: [0, 1], recede: [0, 1], duration: 450 }, b);
        tl.add(s, {
          lift: [
            { from: 0, to: 1, duration: 450, ease: "inOutCubic" },
            { to: 1, duration: 470 },
            { to: 0, duration: 330, ease: "inOutCubic" },
          ],
        }, b)
          .add(s, { flip: [0, 180], duration: 520, ease: "inOutQuad" }, b + 180)
          .add(s, { pop: [{ from: 0, to: 1, duration: 260, ease: "outQuad" }, { to: 0, duration: 260, ease: "inQuad" }] }, b + 180)
          .add(arts[slot], { draw: ["0 0", "0 1"], duration: 480, delay: stagger(12), ease: "inOutQuad" }, b + 500);
        captionIn(caps[k], b + 380, tl, splitters, 0.85);
        captionOut(caps[k], b + 980, tl, 0.85);
      });

      // 4 · the finale: the card in the middle was never read. It's the Star, and it's yours.
      const f = FINALE, s = st[CENTER];
      tl.add(G, { dim: [1, 0.5], recede: [1, 0.45], duration: 500 }, f)
        .add(s, { lift: [0, 1], duration: 520, ease: "inOutCubic" }, f + 100)
        .add(s, { flip: [0, 180], duration: 600, ease: "inOutQuad" }, f + 320)
        .add(s, { pop: [{ from: 0, to: 1, duration: 300, ease: "outQuad" }, { to: 0, duration: 300, ease: "inQuad" }] }, f + 320)
        .add(arts[CENTER], { draw: ["0 0", "0 1"], duration: 600, delay: stagger(16), ease: "inOutQuad" }, f + 680)
        .add(".tarot-ring", { opacity: [0.85, 1], scale: [1, 1.08], duration: 900 }, f + 300);
      captionIn(caps[SLOTS.length], f + 520, tl, splitters, 0.85);
      tl.add(G, { dim: [0.5, 0.5], duration: 700 }, f + 1100);

      // the hero, once on load: the words rise and the deck is dealt onto the table
      if (reduceMotion) return;
      utils.set(h1.words, { y: "110%" });
      utils.set([".tarot-hero .mono", ".tarot-hero p:not(.mono)", ".scroll-cue span"], { opacity: 0 });
      createTimeline({ delay: 120, onRender: render })
        .add(".tarot-hero .mono", { opacity: [0, 1], x: [-20, 0], duration: 900, ease: "outExpo" }, 0)
        .add(h1.words, { y: ["110%", "0%"], duration: 1200, delay: stagger(70), ease: "outExpo" }, 100)
        .add(".tarot-hero p:not(.mono)", { opacity: [0, 1], y: [20, 0], duration: 1000, ease: "outExpo" }, 600)
        .add(".scroll-cue span", { opacity: [0, 1], duration: 900 }, 1200)
        .add(st, { in: [0, 1], duration: 1100, delay: stagger(90, { from: "last" }), ease: "outExpo" }, 250);
    });

    measure();
    render();
    const ro = new ResizeObserver(() => {
      measure();
      render();
    });
    ro.observe(stage);

    // the drawn card tilts toward the pointer
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const onMove = (e) => {
      const r = stage.getBoundingClientRect();
      stage.style.setProperty("--tx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      stage.style.setProperty("--ty", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    if (fine && !reduceMotion) stage.addEventListener("pointermove", onMove);

    return () => {
      ro.disconnect();
      stage.removeEventListener("pointermove", onMove);
      scope.revert();
      splitters.forEach((sp) => sp.revert());
    };
  }, []);

  return (
    <section className="story tarot" ref={sectionRef} aria-label="Our clients, read as a tarot spread">
      <div className="stage">
        <svg className="tarot-ring" viewBox="0 0 400 400" aria-hidden="true">
          <defs>
            <path id="tarot-ring-path" d="M200 16 a184 184 0 1 1 -0.01 0" />
          </defs>
          <g className="spin">
            <circle cx="200" cy="200" r="198" />
            <circle cx="200" cy="200" r="170" />
            <text>
              <textPath href="#tarot-ring-path" textLength={Math.round(2 * Math.PI * 184 - 12)} lengthAdjust="spacing">
                {NUMERALS.join("  ✦  ")}  ✦
              </textPath>
            </text>
            {Array.from({ length: 72 }, (_, i) => {
              const a = (i * 5 * Math.PI) / 180, r1 = i % 6 ? 164 : 156;
              return <line key={i} x1={200 + Math.cos(a) * r1} y1={200 + Math.sin(a) * r1} x2={200 + Math.cos(a) * 170} y2={200 + Math.sin(a) * 170} />;
            })}
          </g>
        </svg>
        <div className="tarot-glow" aria-hidden="true" />
        <div className="motes" aria-hidden="true">
          {MOTES.map((m, i) => <i key={i} style={{ left: m.left, animationDuration: m.dur, animationDelay: m.delay, "--s": m.s }} />)}
        </div>

        <div className="tarot-table" aria-hidden="true">
          {CARDS.map((c, i) => (
            <div className={`tcard tint-${c.tint}`} key={i}>
              <div className="ttilt">
                <div className="tflip">
                  <div className="tface back"><CardBack /><i className="shade" /></div>
                  <div className="tface front">
                    <ArcanaFace {...c} />
                    <i className="glare" />
                    <i className="shade" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <header className="tarot-hero">
          <p className="mono">Our work</p>
          <h1>Your future, read in our <span className="magic">past</span>.</h1>
          <p>
            Real teams, real products — from a luxury resort to a B2B incense marketplace. Each one drew a card. Scroll,
            and we'll turn them over.
          </p>
        </header>
        <div className="scroll-cue mono"><span>Scroll to draw the cards <i /></span></div>

        {CLIENTS.map((c) => (
          <div className={`caption cap-left tarot-cap tint-${c.tint}`} key={c.name}>
            <span className="mono cap-idx">{c.arcana.num} · {c.arcana.name}</span>
            <h2 className="cap-title">{c.name}</h2>
            <p className="cap-extra meaning">“{c.arcana.meaning}”</p>
            <p className="cap-text">{c.text}</p>
            <div className="chips">
              {[c.kind, ...c.work.split(" · ")].map((w) => <span className="chip" key={w}>{w}</span>)}
              {c.href && (
                <a className="chip visit" href={c.href} target="_blank" rel="noopener">
                  {host(c.href)} <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
        ))}
        <div className="caption cap-left tarot-cap tint-sun">
          <span className="mono cap-idx">{STAR.num} · {STAR.name}</span>
          <h2 className="cap-title">The next card is <span className="magic">yours</span>.</h2>
          <p className="cap-extra meaning">“Hope, a bright idea, and the nerve to build it.”</p>
          <p className="cap-text">
            Tell us what you're dreaming up. We'll read it honestly — scope, stack and timeline — before anyone writes a
            line of code.
          </p>
          <div className="cap-extra">
            <button className="btn" onClick={openBookCall}>Book a call <span className="arrow">→</span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
