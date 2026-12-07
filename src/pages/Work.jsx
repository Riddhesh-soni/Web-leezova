import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, stagger } from "animejs";
import Seo from "../components/Seo";
import { CLIENTS } from "../content";
import { CASE_STUDIES, FEATURED, WORK_FILTERS, isPlaceholder } from "../data/work";
import { reduceMotion } from "../lib/anim";
import { Fig, Pin, Placeholder } from "../workbench/Annotations";
import Scene3D, { canUse3D } from "../workbench/Scene3D";
import { ScreenBlueprint } from "../workbench/Blueprints";
import { BeforeAfter, DeviceThumb, ExplodedStatic, FeaturePanel as Panel } from "../workbench/WorkBits";
import { useScrollProgress, useWbReveal } from "../workbench/hooks";
import { workTimeline } from "../workbench/workTimeline";
import "./work.css";

const loadScreenScene = () => import("../workbench/three/screenScene.js");
const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Featured work, pinned: the screen explodes into layers as you scroll, then turns to the next project. */
function FeaturedPinned({ onFail }) {
  const section = useRef(null);
  const overlay = useRef(null);
  const pinEls = useRef([]);
  const [index, setIndex] = useState(0);
  const [active, setActive] = useState(0);
  const indexRef = useRef(0);
  const project = FEATURED[index];

  useScrollProgress(section, "pin", (p) => {
    const tl = workTimeline(p, FEATURED.length);
    if (tl.index !== indexRef.current) {
      indexRef.current = tl.index;
      setIndex(tl.index);
      setActive(0);
    }
  });

  const onPins = useCallback((i, pts, tl) => {
    if (i !== indexRef.current || !overlay.current) return;
    overlay.current.classList.toggle("live", tl.pinsLive);
    pts.forEach((pt, k) => {
      const el = pinEls.current[k];
      if (el) el.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px)`;
    });
  }, []);

  const props = useMemo(() => ({ projects: FEATURED.map((f) => ({ slug: f.slug, ...f.featured })), activePin: active, onPins }), [active, onPins]);

  return (
    <section className="fw" ref={section} style={{ height: `${FEATURED.length * 190 + 40}vh` }} aria-labelledby="fw-title">
      <div className="fw-stage">
        <div className="wrap fw-grid">
          <div className="fw-view">
            <Fig>fig. 2a — {project.client.short.toLowerCase()}, exploded</Fig>
            <div className="fw-canvas">
            <Scene3D
              className="fw-scene"
              load={loadScreenScene}
              props={props}
              progressRef={section}
              progressMode="pin"
              onFallback={onFail}
              fallback={<ScreenBlueprint project={project.featured} activeLayer={project.featured.pins[active]?.layerIndex} />}
            />
            <div className="fw-pins" ref={overlay}>
              {project.featured.pins.map((p, k) => (
                <Pin
                  key={`${project.slug}-${k}`}
                  n={k + 1}
                  label={`Annotation ${k + 1}: ${p.title}`}
                  active={k === active}
                  onClick={() => setActive(k)}
                  ref={(el) => (pinEls.current[k] = el)}
                />
              ))}
            </div>
            </div>
          </div>
          <div>
            <h2 id="fw-title" className="sr-only">Featured projects</h2>
            <Panel project={project} index={index} total={FEATURED.length} active={active} setActive={setActive} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Featured work without 3D: each project as a static exploded drawing with the same pins and panel. */
function FeaturedStatic() {
  return (
    <section className="wb-sec fw-static" aria-labelledby="fw-title-s">
      <div className="wrap">
        <header className="wb-head">
          <Fig>fig. 2a — featured, exploded</Fig>
          <h2 id="fw-title-s">How they're built, layer by layer.</h2>
        </header>
        {FEATURED.map((f, i) => <ExplodedStatic key={f.slug} cs={f} index={i} total={FEATURED.length} />)}
      </div>
    </section>
  );
}

function ProjectGrid() {
  const [filter, setFilter] = useState("all");
  const grid = useRef(null);
  const rects = useRef(new Map());
  const shown = CASE_STUDIES.filter((c) => filter === "all" || c.type === filter);

  const choose = (id) => {
    if (id === filter) return;
    // remember where every card is, then let the grid reflow and glide them from there
    rects.current = new Map([...grid.current.children].map((el) => [el.dataset.slug, el.getBoundingClientRect()]));
    setFilter(id);
  };
  useLayoutEffect(() => {
    if (reduceMotion || !rects.current.size) return;
    const kids = [...grid.current.children];
    const anims = kids.map((el) => {
      const before = rects.current.get(el.dataset.slug);
      if (!before) return animate(el, { opacity: [0, 1], y: [10, 0], duration: 320, ease: "outCubic" });
      const now = el.getBoundingClientRect();
      return animate(el, { x: [before.left - now.left, 0], y: [before.top - now.top, 0], duration: 340, ease: "outCubic" });
    });
    rects.current = new Map();
    return () => anims.forEach((a) => a.revert());
  }, [filter]);

  return (
    <section className="wb-sec" id="all-projects" aria-labelledby="all-title">
      <div className="wrap">
        <header className="wb-head">
          <Fig>fig. 2c — all projects</Fig>
          <h2 id="all-title">Everything, at a glance.</h2>
        </header>
        <div className="wb-chips work-filters" role="group" aria-label="Filter projects">
          {WORK_FILTERS.map((f) => (
            <button key={f.id} type="button" className="wb-chip" aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <ul className="work-grid" ref={grid}>
          {shown.map((cs) => (
            <li key={cs.slug} data-slug={cs.slug}>
              <Link to={`/work/${cs.slug}`} className="wb-card work-card">
                <div className="work-thumb"><DeviceThumb cs={cs} /></div>
                <div className="work-meta">
                  <span className="wb-mono">{cs.industry}</span>
                  <h3>{cs.client.name}</h3>
                  <p>{cs.outcome}{isPlaceholder(cs, "outcome") && <Placeholder />}</p>
                  <div className="wb-chips">{cs.services.map((s) => <span className="wb-chip" key={s}>{s}</span>)}</div>
                  <span className="work-open">Read the case study <span aria-hidden="true">→</span></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const built = CLIENTS.filter((c) => c.work !== "Staff augmentation");
const augment = CLIENTS.filter((c) => c.work === "Staff augmentation");

export default function Work() {
  const ref = useRef(null);
  const [pinned, setPinned] = useState(() => canUse3D());
  useWbReveal(ref);
  return (
    <div className="wb work" ref={ref}>
      <Seo title="Our work" path="/trustedBy" description="Case studies from Leezova Technologies: websites, mobile apps, school management and B2B platforms, plus dedicated developer teams for IT services companies." />

      <header className="wb-hero">
        <div className="wrap">
          <Fig>fig. 2 — selected work</Fig>
          <h1>Real products, <span className="magic">opened up</span>.</h1>
          <p className="wb-lede">
            Real teams, real products — from a luxury resort to a B2B incense marketplace. Scroll, and we'll take a few of
            them apart to show how they're built.
          </p>
          <ul className="client-strip" aria-label="Clients">
            {CLIENTS.map((c) => <li key={c.name}>{c.name}</li>)}
          </ul>
        </div>
      </header>

      {pinned ? <FeaturedPinned onFail={() => setPinned(false)} /> : <FeaturedStatic />}

      <section className="wb-sec" aria-labelledby="ba-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 2b — before → after</Fig>
            <h2 id="ba-title">What changed for them.</h2>
            <p>Drag the divider to compare how things ran before with how they run now. <Placeholder>draft lines — team to confirm</Placeholder></p>
          </header>
          <div className="ba-list" data-wb="stagger">
            {FEATURED.filter((f) => f.before).map((f) => (
              <BeforeAfter key={f.slug} name={f.client.name} before={f.before} after={f.after} />
            ))}
          </div>
        </div>
      </section>

      <ProjectGrid />

      <section className="wb-sec" aria-labelledby="ways-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>Two ways in</Fig>
            <h2 id="ways-title">We build it for you, or with you.</h2>
          </header>
          <div className="wb-grid wb-grid-2 ways" data-wb="stagger">
            <article className="wb-card">
              <span className="wb-mono">A · project</span>
              <h3>We build it</h3>
              <p>Websites, mobile apps and platforms — designed, built, launched and looked after by one team.</p>
              <ul>{built.map((c) => <li key={c.name}><b>{c.name}</b><span>{c.work}</span></li>)}</ul>
            </article>
            <article className="wb-card">
              <span className="wb-mono">B · team</span>
              <h3>We join your team</h3>
              <p>Experienced developers who slot into your process, your tools and your stand-ups, and ship alongside your people.</p>
              <ul>
                {augment.map((c) => (
                  <li key={c.name}>
                    <b>{c.name}</b>
                    <span>{c.kind}{c.href && <> · <a href={c.href} target="_blank" rel="noopener">{host(c.href)} ↗</a></>}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
