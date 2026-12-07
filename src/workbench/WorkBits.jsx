/* Pieces shared by the Work page and the case study page. */
import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate } from "animejs";
import { reduceMotion } from "../lib/anim";
import { Pin } from "./Annotations";
import { ScreenBlueprint, blueprintAspect, blueprintPinPos } from "./Blueprints";

/** A small line-drawn device with the project's screen sketched inside (until screenshots arrive). */
export function DeviceThumb({ cs }) {
  if (cs.type === "augment" || !cs.device && !cs.featured) {
    // team augmentation: our developers joining the client's team
    return (
      <svg className="thumb" viewBox="0 0 240 150" aria-hidden="true">
        <rect className="bp bp-fill" x="20" y="28" width="120" height="94" rx="10" />
        <text className="bp-text" x="32" y="48">their team</text>
        {[0, 1, 2].map((i) => <circle key={i} className="bp" cx={50 + i * 30} cy="85" r="12" />)}
        {[0, 1].map((i) => <circle key={i} className="bp bp-accent" cx={110 + i * 30 + 60} cy="85" r="12" />)}
        <text className="bp-text" x="166" y="48">+ ours</text>
        <path className="bp bp-dash" d="M190 85 H124" />
      </svg>
    );
  }
  const device = cs.featured?.device || cs.device || "phone";
  const layers = cs.featured?.layers?.slice(1) || [
    { rect: [0, 0, 1, 0.14] }, { rect: [0.06, 0.2, 0.88, 0.45] }, { rect: [0, 0.88, 1, 0.12] },
  ];
  const sx = device === "laptop" ? { x: 42, y: 18, w: 156, h: 98 } : { x: 92, y: 10, w: 56, h: 116 };
  return (
    <svg className="thumb" viewBox="0 0 240 150" aria-hidden="true">
      {device === "laptop" ? (
        <>
          <rect className="bp bp-fill" x={sx.x - 6} y={sx.y - 6} width={sx.w + 12} height={sx.h + 12} rx="6" />
          <path className="bp bp-fill" d={`M${sx.x - 22} ${sx.y + sx.h + 6} H${sx.x + sx.w + 22} l-10 12 H${sx.x - 12} Z`} />
        </>
      ) : (
        <rect className="bp bp-fill" x={sx.x - 5} y={sx.y - 2} width={sx.w + 10} height={sx.h + 10} rx="10" />
      )}
      {layers.map((L, i) => (
        <rect key={i} className={`bp ${i === 1 ? "bp-accent" : ""}`} x={sx.x + L.rect[0] * sx.w + 2} y={sx.y + L.rect[1] * sx.h + 2}
          width={Math.max(2, L.rect[2] * sx.w - 4)} height={Math.max(2, L.rect[3] * sx.h - 4)} rx="2" />
      ))}
    </svg>
  );
}

/** Draggable before → after comparison. Text first; each pane has room for an image later. */
export function BeforeAfter({ before, after, name, children }) {
  const [split, setSplit] = useState(50);
  const box = useRef(null);
  const drag = (e) => {
    const r = box.current.getBoundingClientRect();
    setSplit(Math.round(Math.min(92, Math.max(8, ((e.clientX - r.left) / r.width) * 100))));
  };
  return (
    <figure className="ba">
      <figcaption className="ba-cap">
        <span className="wb-mono">{name}</span>
        {children}
      </figcaption>
      <div
        className="ba-box"
        ref={box}
        style={{ "--split": `${split}%` }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={(e) => e.buttons && drag(e)}
      >
        <div className="ba-pane ba-before">
          <span className="wb-mono">Before</span>
          <p>{before}</p>
        </div>
        <div className="ba-pane ba-after">
          <span className="wb-mono">After</span>
          <p>{after}</p>
        </div>
        <div className="ba-handle" aria-hidden="true"><span>↔</span></div>
        <input
          className="ba-range" type="range" min="8" max="92" value={split}
          aria-label={`Compare before and after for ${name}`}
          aria-valuetext={split < 35 ? "Showing mostly after" : split > 65 ? "Showing mostly before" : "Showing both"}
          onChange={(e) => setSplit(+e.target.value)}
        />
      </div>
    </figure>
  );
}

/** The side panel: which project, which annotation, and the list of all of them (the text equivalent of the pins). */
export function FeaturePanel({ project, index, total, active, setActive, showLink = true }) {
  const body = useRef(null);
  const pin = project.featured.pins[active] ?? project.featured.pins[0];
  useLayoutEffect(() => {
    if (reduceMotion || !body.current) return;
    const a = animate(body.current, { opacity: [0, 1], y: [6, 0], duration: 320, ease: "outCubic" });
    return () => a.revert();
  }, [active, project.slug]);
  return (
    <div className="fw-panel">
      <p className="wb-mono">{total > 1 ? `Project ${index + 1} of ${total} · ` : ""}{project.industry}</p>
      <h3>{project.client.name}</h3>
      <div className="wb-chips">{project.services.map((s) => <span className="wb-chip" key={s}>{s}</span>)}</div>
      <div className="fw-note" ref={body} aria-live="polite">
        <p className="wb-mono">Annotation {active + 1} of {project.featured.pins.length}</p>
        <h4>{pin.title}</h4>
        <p>{pin.body}</p>
      </div>
      <ol className="fw-list">
        {project.featured.pins.map((p, i) => (
          <li key={p.title}>
            <button type="button" className={i === active ? "on" : ""} aria-pressed={i === active} onClick={() => setActive(i)}>
              <Pin n={i + 1} /> {p.title}
            </button>
          </li>
        ))}
      </ol>
      {showLink && <Link className="fw-link" to={`/work/${project.slug}`}>Open the case study <span aria-hidden="true">→</span></Link>}
    </div>
  );
}

/** One project's screen as a static exploded drawing, with real pin buttons over it and the panel beside it. */
export function ExplodedStatic({ cs, index = 0, total = 1, showLink = true }) {
  const [active, setActive] = useState(0);
  const f = cs.featured;
  return (
    <div className="fw-grid fw-static-item">
      <div className="fw-view">
        <div className="fw-bp" style={{ aspectRatio: blueprintAspect(f.device) }}>
          <ScreenBlueprint project={f} activeLayer={f.pins[active].layerIndex} />
          {f.pins.map((p, k) => {
            const pos = blueprintPinPos(f, p);
            return (
              <Pin key={k} n={k + 1} label={`Annotation ${k + 1}: ${p.title}`} active={k === active}
                className="fw-bp-pin" style={{ left: `${pos.left}%`, top: `${pos.top}%` }} onClick={() => setActive(k)} />
            );
          })}
        </div>
      </div>
      <FeaturePanel project={cs} index={index} total={total} active={active} setActive={setActive} showLink={showLink} />
    </div>
  );
}
