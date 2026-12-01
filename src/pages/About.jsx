import { useEffect, useId, useRef } from "react";
import { animate } from "animejs";
import Seo from "../components/Seo";
import ConstellationStory from "../stories/ConstellationStory";
import { VALUES, STATS } from "../content";
import { onEnter, reduceMotion, useReveal } from "../lib/anim";
import "./pages.css";

// Each value is a phase of the moon, waxing toward full
const PHASES = [
  ["Waxing crescent", 0.16],
  ["Waxing crescent", 0.32],
  ["First quarter", 0.5],
  ["Waxing gibbous", 0.68],
  ["Waxing gibbous", 0.84],
  ["Full moon", 1],
];
const TINTS = ["teal", "violet", "coral", "sun", "sky", "mint"];

function moonPath(f, r = 30) {
  const rx = Math.abs(1 - 2 * f) * r;
  return `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${f > 0.5 ? 1 : 0} 0 ${-r}Z`;
}

function Moon({ phase }) {
  const ref = useRef(null);
  const id = useId().replace(/:/g, "");
  useEffect(() => {
    const lit = ref.current.querySelector(".lit");
    const draw = (f) => lit.setAttribute("d", moonPath(f));
    if (reduceMotion) {
      draw(phase);
      return;
    }
    const o = { f: 0.01 };
    draw(o.f);
    return onEnter(ref.current, () =>
      animate(o, { f: phase, duration: 2000, delay: 200, ease: "inOutSine", onUpdate: () => draw(o.f) })
    , 0.6);
  }, [phase]);
  return (
    <svg className="moon" ref={ref} viewBox="-34 -34 68 68" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}m`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor="#ffd27d" />
        </linearGradient>
      </defs>
      <circle r="30" fill="#1f1945" stroke="rgba(255,255,255,.14)" />
      <path className="lit" fill={`url(#${id}m)`} />
    </svg>
  );
}

export default function About() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <Seo title="About us" path="/aboutUs" description="Leezova Technologies is an IT services company in Indore delivering staff augmentation, custom software and our own ERP platform to startups and growing businesses." />
      <ConstellationStory />

      <div ref={ref}>
        <section className="sec">
          <div className="wrap mission">
            <div>
              <p className="mono sec-label" data-reveal="up">Our mission</p>
              <h2 className="sec-title" data-reveal="words">Grow with <span className="magic">confidence</span>.</h2>
            </div>
            <div>
              <p className="big" data-reveal="light">
                We deliver reliable, scalable IT services — staff augmentation, custom software and digital transformation —
                while investing in products shaped by real business problems.
              </p>
              <div className="stats" style={{ marginTop: 40, gridTemplateColumns: "repeat(2, 1fr)" }} data-reveal="stagger">
                {STATS.map((s) => (
                  <div className="stat spot" key={s.label}>
                    <b><span data-reveal="count" data-count={s.value} data-suffix={s.suffix}>{s.value + s.suffix}</span></b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">What we value</p>
              <h2 className="sec-title" data-reveal="words">Six things we won't <span className="magic">compromise</span> on.</h2>
              <p className="sec-lede" data-reveal="up">Like the moon, they only grow fuller the longer you work with us.</p>
            </header>
            <div className="grid grid-3" data-reveal="stagger">
              {VALUES.map((v, i) => (
                <article className={`card moon-card tint-${TINTS[i]}`} key={v.name}>
                  <Moon phase={PHASES[i][1]} />
                  <span className="mono phase">{PHASES[i][0]}</span>
                  <h3>{v.name}</h3>
                  <p>{v.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">The difference</p>
              <h2 className="sec-title" data-reveal="words">How working with us <span className="magic">feels</span>.</h2>
            </header>
            <div className="compare" data-reveal="stagger">
              <div className="card old">
                <h3>The usual agency</h3>
                <ul>
                  {["Fixed scope, change requests for everything", "You hear about progress at the end", "Hand-off, then you're on your own", "Junior team after the sales call"].map((x) => (
                    <li key={x}><b>✕</b>{x}</li>
                  ))}
                </ul>
              </div>
              <div className="card new tint-teal">
                <h3>The Leezova way</h3>
                <ul>
                  {["Flexible engagement that grows with you", "Demos every sprint, in your tools", "Maintenance and upgrades built in", "The developers you meet are the ones who build"].map((x) => (
                    <li key={x}><b>✦</b>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
