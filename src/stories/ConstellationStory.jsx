import { useLayoutEffect, useMemo, useRef } from "react";
import { createTimeline, onScroll, splitText, stagger, utils, createScope, svg } from "animejs";
import { STORY, STATS } from "../content";
import { reduceMotion, paintMagic } from "../lib/anim";
import { captionIn, captionOut } from "./captions";
import "./story.css";
import "./constellation.css";

/* ======================================================
   WRITTEN IN THE STARS — each chapter of the company's
   story ignites a star and draws a line to the last one.
   The finished constellation is the Leezova mark: the
   ring, the wave and the gold spark above it.
   ====================================================== */

const CX = 520, CY = 548, R = 270;
const N = 10; // stars on the ring; chapters sit on the even ones
const RING = Array.from({ length: N }, (_, k) => {
  const a = ((108 + 36 * k) * Math.PI) / 180;
  return { x: CX + Math.cos(a) * R, y: CY + Math.sin(a) * R };
});
// the logo is drawn on a 64-unit grid with the ring at (32, 34) r17 — map it onto the sky
const LOGO = `translate(${CX} ${CY}) scale(${(R / 17).toFixed(4)}) translate(-32 -34)`;
const WAVE = "M15.5 37c5-4 10 3 16.5 0s11.5-4 16.5 0c-1.2 7.9-8 14-16.5 14S16.7 44.9 15.5 37z";
const WAVE_STARS = [[15.5, 37], [23.6, 35.6], [32, 37], [40.4, 33.9], [48.5, 37]].map(([x, y]) => ({
  x: CX + (x - 32) * (R / 17),
  y: CY + (y - 34) * (R / 17),
}));
const SPARK = { x: CX, y: CY - R - 42 };
const ROMAN = ["I", "II", "III", "IV", "V"];
const SPARKLE = "M0 -1 C.12 -.3 .3 -.12 1 0 C.3 .12 .12 .3 0 1 C-.12 .3 -.3 .12 -1 0 C-.3 -.12 -.12 -.3 0 -1Z";

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export default function ConstellationStory() {
  const sectionRef = useRef(null);
  const dust = useMemo(() => {
    const r = rng(23);
    return Array.from({ length: 130 }, () => ({ x: r() * 1000, y: r() * 1000, r: 0.6 + r() * 1.6, d: 2 + r() * 5, dl: -r() * 6 }));
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const splitters = [];
    const scope = createScope({ root: section }).add(() => {
      const caps = [...section.querySelectorAll(".caption")];
      const segs = svg.createDrawable(section.querySelectorAll(".cons-seg"));
      const ringLine = svg.createDrawable(section.querySelector(".cons-ring"));
      const waveLine = svg.createDrawable(section.querySelector(".cons-wave-line"));
      const stars = [...section.querySelectorAll(".cons-star")];
      const waveStars = [...section.querySelectorAll(".cons-wstar")];

      const h1 = splitText(".cons-hero h1", { words: { wrap: "clip" } });
      splitters.push(h1);
      paintMagic(h1);

      utils.set([...stars, ...waveStars, ".cons-spark", ".cons-wave-fill", ".cons-halo"], { opacity: 0 });
      utils.set(stars, { opacity: 0.22, scale: 0.45 }); // unlit: faint points waiting for their chapter

      const tl = createTimeline({
        defaults: { ease: "inOutSine", duration: 400 },
        autoplay: onScroll({ target: section, enter: "top top", leave: "bottom bottom", sync: 0.15 }),
      });
      tl.add(".cons-hero", { opacity: [1, 0], y: [0, -60], filter: ["blur(0px)", "blur(8px)"], duration: 700, ease: "inQuad" }, 0)
        .add(".scroll-cue", { opacity: [1, 0], duration: 300 }, 0)
        .add(".cons-sky", { scale: [0.9, 1], x: ["8%", "0%"], duration: 900, ease: "outQuad" }, 0)
        .add(".cons-dust", { opacity: [0.45, 1], duration: 900 }, 0);

      // five chapters: draw the path from the last star, then ignite the next
      STORY.forEach((_, k) => {
        const b = 700 + k * 1100;
        if (k > 0) {
          tl.add(segs[2 * k - 2], { draw: ["0 0", "0 1"], duration: 380 }, b - 320)
            .add(stars[2 * k - 1], { opacity: [0.22, 1], scale: [0.45, 1], duration: 260, ease: "outBack(2)" }, b + 40)
            .add(segs[2 * k - 1], { draw: ["0 0", "0 1"], duration: 380 }, b + 60);
        }
        tl.add(stars[2 * k], { opacity: [0.22, 1], scale: [0.45, 1.25], duration: 320, ease: "outBack(2.4)" }, b + 380);
        captionIn(caps[k], b + 200, tl, splitters, 0.9);
        captionOut(caps[k], b + 950, tl, 0.9);
      });

      // the finale: close the ring, let the wave rise and the spark appear
      const f = 700 + STORY.length * 1100;
      tl.add(segs[8], { draw: ["0 0", "0 1"], duration: 380 }, f - 320)
        .add(stars[9], { opacity: [0.22, 1], scale: [0.45, 1], duration: 260, ease: "outBack(2)" }, f + 40)
        .add(segs[9], { draw: ["0 0", "0 1"], duration: 380 }, f + 60)
        .add(ringLine, { draw: ["0 0", "0 1"], duration: 700, ease: "inOutQuad" }, f + 420)
        .add(".cons-seg", { opacity: [0.85, 0.22], duration: 500 }, f + 700)
        .add(waveStars, { opacity: [0, 1], scale: [0, 1], delay: stagger(60), duration: 260, ease: "outBack(2)" }, f + 650)
        .add(waveLine, { draw: ["0 0", "0 1"], duration: 650, ease: "inOutQuad" }, f + 760)
        .add(".cons-wave-fill", { opacity: [0, 0.9], duration: 600 }, f + 1250)
        .add(".cons-spark", { opacity: [0, 1], scale: [0, 1], rotate: [-120, 0], duration: 700, ease: "outBack(1.8)" }, f + 1400)
        .add(".cons-halo", { opacity: [0, 1], duration: 900 }, f + 1300);
      captionIn(caps[STORY.length], f + 900, tl, splitters, 0.9);
      tl.add(".cons-halo", { opacity: [1, 1], duration: 700 }, f + 2200);

      // the hero, once on load
      if (reduceMotion) return;
      utils.set(h1.words, { y: "110%" });
      utils.set([".cons-hero .mono", ".cons-hero p:not(.mono)", ".scroll-cue span"], { opacity: 0 });
      createTimeline({ delay: 120 })
        .add(".cons-hero .mono", { opacity: [0, 1], x: [-20, 0], duration: 900, ease: "outExpo" }, 0)
        .add(h1.words, { y: ["110%", "0%"], duration: 1200, delay: stagger(70), ease: "outExpo" }, 100)
        .add(".cons-hero p:not(.mono)", { opacity: [0, 1], y: [20, 0], duration: 1000, ease: "outExpo" }, 600)
        .add(".scroll-cue span", { opacity: [0, 1], duration: 900 }, 1200)
        .add(".cons-dust circle", { opacity: [0, 1], delay: stagger(6, { from: "random" }), duration: 600 }, 0);
    });
    return () => {
      scope.revert();
      splitters.forEach((s) => s.revert());
    };
  }, []);

  return (
    <section className="story cons" ref={sectionRef} aria-label="The Leezova story, drawn as a constellation">
      <div className="stage">
        <svg className="cons-sky" viewBox="0 0 1000 1000" aria-hidden="true">
          <defs>
            <radialGradient id="consGlow">
              <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="0.3" stopColor="#c9c0ff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#a99bff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="consGold">
              <stop offset="0" stopColor="#fff6dc" stopOpacity="1" />
              <stop offset="0.35" stopColor="#ffd27d" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ffd27d" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="consHalo">
              <stop offset="0" stopColor="#7a5cff" stopOpacity="0.35" />
              <stop offset="0.6" stopColor="#2ec4b6" stopOpacity="0.08" />
              <stop offset="1" stopColor="#2ec4b6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="consLine" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9ff3e6" />
              <stop offset="0.5" stopColor="#c9c0ff" />
              <stop offset="1" stopColor="#ffc2e2" />
            </linearGradient>
            <linearGradient id="consWave" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#5ce1cf" stopOpacity="0.85" />
              <stop offset="1" stopColor="#a99bff" stopOpacity="0.85" />
            </linearGradient>
          </defs>

          <circle className="cons-halo" cx={CX} cy={CY} r={R * 1.7} fill="url(#consHalo)" />
          <g className="cons-dust">
            {dust.map((d, i) => (
              <circle key={i} cx={d.x} cy={d.y} r={d.r} style={{ "--d": `${d.d}s`, "--dl": `${d.dl}s` }} />
            ))}
          </g>

          <g transform={LOGO}>
            <path className="cons-wave-fill" d={WAVE} fill="url(#consWave)" />
            <path className="cons-wave-line" d={WAVE} fill="none" stroke="url(#consLine)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>
          <circle className="cons-ring" cx={CX} cy={CY} r={R} fill="none" stroke="url(#consLine)" strokeWidth="2.5" />

          {RING.map((p, k) => {
            const q = RING[(k + 1) % N];
            return <line key={k} className="cons-seg" x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="url(#consLine)" strokeWidth="1.6" strokeLinecap="round" />;
          })}

          {RING.map((p, k) => {
            const major = k % 2 === 0;
            const out = { x: p.x + ((p.x - CX) / R) * 46, y: p.y + ((p.y - CY) / R) * 46 };
            return (
              <g className={`cons-star ${major ? "major" : ""}`} key={k} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
                <circle cx={p.x} cy={p.y} r={major ? 30 : 16} fill="url(#consGlow)" />
                {major && <path d={SPARKLE} transform={`translate(${p.x} ${p.y}) scale(17)`} fill="#fff" className="twinkle" />}
                <circle cx={p.x} cy={p.y} r={major ? 4.6 : 2.6} fill="#fff" />
                {major && (
                  <text x={out.x} y={out.y + 6} textAnchor="middle" className="cons-label">{ROMAN[k / 2]}</text>
                )}
              </g>
            );
          })}

          {WAVE_STARS.map((p, i) => (
            <g className="cons-wstar" key={i} style={{ transformOrigin: `${p.x}px ${p.y}px` }}>
              <circle cx={p.x} cy={p.y} r="12" fill="url(#consGlow)" />
              <circle cx={p.x} cy={p.y} r="2.4" fill="#fff" />
            </g>
          ))}

          <g className="cons-spark" style={{ transformOrigin: `${SPARK.x}px ${SPARK.y}px` }}>
            <circle cx={SPARK.x} cy={SPARK.y} r="74" fill="url(#consGold)" />
            <path d={SPARKLE} transform={`translate(${SPARK.x} ${SPARK.y}) scale(46)`} fill="#ffd27d" />
            <path d={SPARKLE} transform={`translate(${SPARK.x} ${SPARK.y}) rotate(45) scale(22)`} fill="#fff6dc" opacity="0.85" />
          </g>
        </svg>

        <header className="cons-hero">
          <p className="mono">About Leezova</p>
          <h1>Engineers who stay for the <span className="magic">long run</span>.</h1>
          <p>
            We're a team of developers, designers and problem-solvers in Indore. We help businesses grow with software
            that's reliable, scalable and built around how they really work.
          </p>
        </header>
        <div className="scroll-cue mono"><span>Scroll to trace our story <i /></span></div>

        {STORY.map((s, k) => (
          <div className="caption cap-left" key={s.title}>
            <span className="mono cap-idx">Chapter {ROMAN[k]}</span>
            <h2 className="cap-title">{s.title}</h2>
            <p className="cap-text">{s.text}</p>
          </div>
        ))}
        <div className="caption cap-left">
          <span className="mono cap-idx">And so…</span>
          <h2 className="cap-title">Connect the dots and you get our mark.</h2>
          <p className="cap-text">
            Every client, every product, every late-night fix is another star. This is the shape they've made so far.
          </p>
          <div className="chips">
            {[`${STATS[0].value}${STATS[0].suffix} projects`, `${STATS[1].value}${STATS[1].suffix.replace("yrs", "years")}`, `${STATS[2].value}${STATS[2].suffix} happy clients`].map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>
      </div>
    </section>
  );
}
