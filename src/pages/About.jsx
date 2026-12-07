import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, svg, utils } from "animejs";
import Seo from "../components/Seo";
import { STATS, VALUES } from "../content";
import { ARTICLE, RIGHT_NOW, COMPARE, TEAM } from "../data/about";
import { reduceMotion } from "../lib/anim";
import { Fig, Num, Pin, Placeholder } from "../workbench/Annotations";
import Scene3D, { canUse3D } from "../workbench/Scene3D";
import { TableBlueprint } from "../workbench/Blueprints";
import { useTicker, useWbReveal, whenSeen } from "../workbench/hooks";
import "./about.css";

const loadTableScene = () => import("../workbench/three/tableScene.js");
const MILESTONES = ARTICLE.map((c) => c.milestone);

const VALUE_ICONS = {
  Integrity: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4",
  Innovation: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z",
  Excellence: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z",
  Collaboration: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0",
  "Customer focus": "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  Sustainability: "M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7",
};

/** Splits "text{1} more" into text and superscript note references. */
function Para({ text, open, onRef }) {
  const parts = text.split(/\{(\d+)\}/);
  return (
    <p>
      {parts.map((part, i) =>
        i % 2 === 0 ? part : (
          <sup key={i}>
            <button
              type="button"
              className="sn-ref"
              data-n={part}
              aria-controls={`sn-${part}`}
              aria-expanded={open.includes(+part)}
              aria-label={`Note ${part}`}
              onClick={() => onRef(+part)}
            >
              {part}
            </button>
          </sup>
        )
      )}
    </p>
  );
}

function Note({ note, open }) {
  const body = (() => {
    switch (note.kind) {
      case "photo":
        return (
          <>
            <div className="sn-photo" role="img" aria-label={note.caption}>{note.src ? <img src={note.src} alt="" width="220" height="150" loading="lazy" /> : <span>photo to come</span>}</div>
            <p>{note.caption}{note.placeholder && <Placeholder />}</p>
          </>
        );
      case "stat":
        return <p><b className="sn-stat">{note.value}</b>{note.label}</p>;
      case "list":
        return (
          <>
            <p className="wb-mono">{note.label}</p>
            <ul>{note.items.map((x) => <li key={x}>{x}</li>)}</ul>
          </>
        );
      case "link":
        return <p><Link to={note.href}>{note.label} →</Link><br />{note.text}</p>;
      default:
        return <p>{note.text}</p>;
    }
  })();
  return (
    <aside className={`sidenote ${open ? "open" : ""}`} id={`sn-${note.n}`} data-n={note.n}>
      <span className="sn-n wb-mono">{note.n}</span>
      <div>{body}</div>
    </aside>
  );
}

/** One chapter: text, margin notes, and the thin connector that draws from each superscript to its note. */
function Chapter({ ch, i, open, onRef }) {
  const ref = useRef(null);
  const svgRef = useRef(null);
  const [paths, setPaths] = useState([]);

  // measure superscript → note, in the chapter's coordinates
  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const next = [];
      // sidenotes sit in the margin only on wide screens; below that they're inline, no connector
      if (!matchMedia("(min-width: 1000px)").matches) return setPaths(next);
      for (const sup of el.querySelectorAll(".sn-ref")) {
        const note = el.querySelector(`.sidenote[data-n="${sup.dataset.n}"]`);
        if (!note) continue;
        const a = sup.getBoundingClientRect(), b = note.getBoundingClientRect();
        const sx = a.right - box.left + 2, sy = a.top - box.top + a.height / 2;
        const nx = b.left - box.left - 8, ny = b.top - box.top + 11;
        const mx = nx - 18;
        next.push(`M${sx.toFixed(1)} ${sy.toFixed(1)} H${mx.toFixed(1)} V${ny.toFixed(1)} H${nx.toFixed(1)}`);
      }
      setPaths(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, []);

  // as the paragraph enters view: the connector draws, the note fades in
  useLayoutEffect(() => {
    if (reduceMotion || !paths.length) return;
    const el = ref.current;
    const notes = el.querySelectorAll(".sidenote");
    const lines = svg.createDrawable(svgRef.current.querySelectorAll("path"));
    utils.set(lines, { draw: "0 0" });
    utils.set(notes, { opacity: 0, x: -6 });
    const anims = [];
    const off = whenSeen(el, () => {
      anims.push(animate(lines, { draw: ["0 0", "0 1"], duration: 700, ease: "outCubic" }));
      anims.push(animate(notes, { opacity: 1, x: 0, duration: 500, delay: 450, ease: "outCubic" }));
    }, 0.35);
    return () => {
      off();
      anims.forEach((a) => a.pause());
      utils.set(notes, { opacity: 1, x: 0 });
      utils.set(lines, { draw: "0 1" });
    };
  }, [paths.join("|")]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="chapter" ref={ref} data-ch={i} aria-labelledby={`ch-${i}`}>
      <div className="ch-text">
        <p className="wb-mono ch-k"><Pin n={i + 1} /> {ch.milestone}</p>
        <h3 id={`ch-${i}`}>{ch.title}</h3>
        {ch.text.map((t, k) => <Para key={k} text={t} open={open} onRef={onRef} />)}
      </div>
      <div className="ch-notes">
        {ch.notes.map((n) => <Note key={n.n} note={n} open={open.includes(n.n)} />)}
      </div>
      <svg className="ch-connector" ref={svgRef} aria-hidden="true">
        {paths.map((d, k) => <path key={k} d={d} />)}
      </svg>
    </section>
  );
}

/** The story: the drawing table behind, the article in front. */
function Story() {
  const section = useRef(null);
  const labels = useRef([]);
  const [use3d] = useState(() => canUse3D());
  const [reached, setReached] = useState(0);
  const [open, setOpen] = useState([]);
  const reachedRef = useRef(0);

  // which chapters the reader has reached (raises their pins on the table)
  useTicker(() => {
    if (!use3d || !section.current) return;
    const vh = window.innerHeight;
    let n = 0;
    for (const ch of section.current.querySelectorAll(".chapter")) if (ch.getBoundingClientRect().top < vh * 0.62) n++;
    if (n !== reachedRef.current) {
      reachedRef.current = n;
      setReached(n);
    }
  });

  const onLabels = useCallback((pts) => {
    pts.forEach((p, i) => {
      const el = labels.current[i];
      if (!el) return;
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      el.style.opacity = p.behind ? 0 : p.rise.toFixed(3);
    });
  }, []);
  const props = useMemo(() => ({ count: MILESTONES.length, reached, onLabels }), [reached, onLabels]);
  const toggle = (n) => setOpen((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n]));

  return (
    <section className="story" ref={section} aria-labelledby="story-title">
      {use3d && (
        <div className="table-stage" aria-hidden="true">
          <Scene3D className="table-scene" load={loadTableScene} props={props} progressRef={section} progressMode="pin" fallback={null} />
          <div className="table-labels">
            {MILESTONES.map((m, i) => (
              <span key={m} ref={(el) => (labels.current[i] = el)}><b>{String(i + 1).padStart(2, "0")}</b> {m}</span>
            ))}
          </div>
        </div>
      )}
      <div className="wrap story-wrap">
        <article className="article">
          <header className="article-head">
            <Fig>fig. 3 — the story so far</Fig>
            <h2 id="story-title">How we got here.</h2>
          </header>
          {!use3d && (
            <figure className="table-bp">
              <TableBlueprint milestones={MILESTONES} />
            </figure>
          )}
          {ARTICLE.map((ch, i) => <Chapter key={ch.title} ch={ch} i={i} open={open} onRef={toggle} />)}
        </article>
      </div>
    </section>
  );
}

/** Team card: photo, name and role; hover or tap flips it to what they're building now. */
function TeamCard({ m }) {
  const inner = useRef(null);
  const [flipped, setFlipped] = useState(false);
  const flip = (to) => {
    setFlipped(to);
    if (reduceMotion) return utils.set(inner.current, { rotateY: to ? 180 : 0 });
    animate(inner.current, { rotateY: to ? 180 : 0, duration: 600, ease: "outCubic" });
  };
  const fine = typeof window !== "undefined" && matchMedia("(hover: hover)").matches;
  return (
    <li className="team-card">
      <button
        type="button"
        className="team-flip"
        aria-pressed={flipped}
        onClick={() => flip(!flipped)}
        onPointerEnter={(e) => fine && e.pointerType === "mouse" && flip(true)}
        onPointerLeave={(e) => fine && e.pointerType === "mouse" && flip(false)}
      >
        <span className="team-inner" ref={inner}>
          <span className="team-face team-front">
            <span className="team-photo" aria-hidden="true">
              <svg viewBox="0 0 64 64"><circle cx="32" cy="24" r="11" /><path d="M12 58c2-12 10-18 20-18s18 6 20 18" /></svg>
            </span>
            <b>{m.name}</b>
            <span>{m.role}</span>
          </span>
          <span className="team-face team-back">
            <span className="wb-mono">Building right now</span>
            <b>{m.now}</b>
            <span className="wb-chips">{m.stack.map((s) => <span className="wb-chip" key={s}>{s}</span>)}</span>
          </span>
        </span>
      </button>
    </li>
  );
}

export default function About() {
  const ref = useRef(null);
  useWbReveal(ref);
  return (
    <div className="wb about" ref={ref}>
      <Seo title="About us" path="/aboutUs" description="Leezova Technologies is an IT services company in Indore delivering staff augmentation, custom software and our own ERP platform to startups and growing businesses." />

      <header className="wb-hero">
        <div className="wrap">
          <Fig>about leezova</Fig>
          <h1>Engineers who stay for the <span className="magic">long run</span>.</h1>
          <p className="wb-lede">
            We're a team of developers, designers and problem-solvers in Indore. We help businesses grow with software
            that's reliable, scalable and built around how they really work.
          </p>
        </div>
      </header>

      <Story />

      <section className="wb-sec" aria-labelledby="now-title">
        <div className="wrap">
          <div className="sheet now">
            <span className="sheet-tag">as of {RIGHT_NOW.asOf}</span>
            <header className="now-head">
              <Fig>fig. 4 — right now</Fig>
              <h2 id="now-title">Right now at Leezova{RIGHT_NOW.placeholder && <Placeholder>numbers to confirm</Placeholder>}</h2>
            </header>
            <ul className="now-tiles">
              {RIGHT_NOW.tiles.map((t) => (
                <li key={t.label}>
                  <b>{t.text ?? <Num value={t.value} suffix={t.suffix} />}</b>
                  <span>{t.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="nums-title">
        <div className="wrap">
          <h2 id="nums-title" className="sr-only">Leezova in numbers</h2>
          <ul className="numbers">
            {STATS.map((s, i) => (
              <li key={s.label}>
                <b><Num value={s.value} suffix={s.suffix} delay={i * 60} /></b>
                <span>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="values-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 5 — values</Fig>
            <h2 id="values-title">Six things we won't compromise on.</h2>
          </header>
          <ul className="values" data-wb="stagger">
            {VALUES.map((v) => (
              <li className="wb-card value" key={v.name}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={VALUE_ICONS[v.name]} /></svg>
                <h3>{v.name}</h3>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="diff-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 6 — the difference</Fig>
            <h2 id="diff-title">How working with us feels.</h2>
          </header>
          <div className="versus" data-wb="stagger">
            <div className="versus-col old">
              <h3>The usual agency</h3>
              <ul>{COMPARE.usual.map((x) => <li key={x}><span aria-hidden="true">✕</span>{x}</li>)}</ul>
            </div>
            <div className="versus-col new">
              <h3>The Leezova way</h3>
              <ul>{COMPARE.leezova.map((x) => <li key={x}><span aria-hidden="true">✓</span>{x}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="team-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 7 — the team</Fig>
            <h2 id="team-title">The people you'll work with.{TEAM.some((m) => m.placeholder) && <Placeholder>photos and names to come</Placeholder>}</h2>
            <p>Hover or tap a card to see what they're building right now.</p>
          </header>
          <ul className="team" data-wb="stagger">
            {TEAM.map((m, i) => <TeamCard key={i} m={m} />)}
          </ul>
        </div>
      </section>
    </div>
  );
}
