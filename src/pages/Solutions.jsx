import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { animate, stagger, utils } from "animejs";
import Seo from "../components/Seo";
import { CORE_DOMAINS, INDUSTRIES, STACK } from "../content";
import {
  PRODUCT_TYPES, STAGES, MODES, MODEL_PARTS, PHASES, PHASE_LABEL, DEFAULT_SELECTION, buildSheet,
} from "../data/configurator";
import { ENGAGEMENTS, FAQ, STACK_GROUPS, INDUSTRY_ICONS } from "../data/solutions";
import { DOMAIN_WORK } from "../data/work";
import { reduceMotion } from "../lib/anim";
import { Fig, Placeholder } from "../workbench/Annotations";
import Scene3D from "../workbench/Scene3D";
import { BuildBlueprint } from "../workbench/Blueprints";
import { useWbReveal } from "../workbench/hooks";
import "./solutions.css";

const loadBuildScene = () => import("../workbench/three/buildScene.js");
const slug = (s) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/** One question as a group of large radio tiles. */
function Question({ letter, legend, name, options, value, onChange }) {
  const pick = (e, id) => {
    onChange(id);
    if (!reduceMotion) animate(e.currentTarget.closest(".tile"), { scale: [0.97, 1], duration: 380, ease: "outBack(2)" });
  };
  return (
    <fieldset className="q">
      <legend><span className="wb-mono">{letter}.</span> {legend}</legend>
      <div className={`tiles tiles-${options.length}`}>
        {options.map((o) => (
          <label className={`tile ${value === o.id ? "on" : ""}`} key={o.id}>
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={(e) => pick(e, o.id)} />
            <b>{o.label}</b>
            <span>{o.hint}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The build sheet: stack, team, phase timeline, closest case study and the hand-off to /contact. */
function BuildSheet({ sel }) {
  const sheet = buildSheet(sel);
  const chips = useRef(null);
  const team = useRef(null);
  const bar = useRef(null);
  const weeks = useRef(null);
  const dim = useRef(null);
  const prevTotal = useRef(0);
  const lastBar = useRef(null);

  // chips stagger in
  useLayoutEffect(() => {
    if (reduceMotion || !chips.current) return;
    const a = animate(chips.current.children, { opacity: [0, 1], y: [6, 0], duration: 420, delay: stagger(50), ease: "outCubic" });
    return () => a.revert();
  }, [sheet.stack.join()]);
  // team text cross-fades
  useLayoutEffect(() => {
    if (reduceMotion || !team.current) return;
    const a = animate(team.current, { opacity: [0, 1], duration: 400, ease: "outQuad" });
    return () => a.revert();
  }, [sheet.team]);
  // phase segments grow left to right, the total counts to its new value, the dimension line draws in
  useLayoutEffect(() => {
    if (sheet.joinTeam || !bar.current) return;
    const segs = [...bar.current.children];
    const widths = PHASES.map((p) => (sheet.weeks[p] / sheet.total) * 100);
    if (reduceMotion) {
      segs.forEach((el, i) => (el.style.width = `${widths[i]}%`));
      return;
    }
    // a freshly drawn bar grows from nothing; an existing one re-proportions
    if (lastBar.current !== bar.current) {
      utils.set(segs, { width: "0%" });
      lastBar.current = bar.current;
      prevTotal.current = 0;
    }
    const anims = [
      animate(segs, { width: (_, i) => `${widths[i]}%`, duration: 600, delay: stagger(70), ease: "outCubic" }),
      animate(dim.current, { scaleX: [0, 1], duration: 700, delay: 200, ease: "outCubic" }),
    ];
    const o = { v: prevTotal.current };
    anims.push(animate(o, { v: sheet.total, duration: 700, ease: "outCubic", onUpdate: () => weeks.current && (weeks.current.textContent = Math.round(o.v)) }));
    prevTotal.current = sheet.total;
    return () => anims.forEach((a) => a.pause());
  }, [sheet.total, sheet.joinTeam, sel.type, sel.stage]);

  const query = new URLSearchParams(sel).toString();
  return (
    <div className="sheet build-sheet" aria-live="polite">
      <span className="sheet-tag">build sheet · rev. {PRODUCT_TYPES.findIndex((t) => t.id === sel.type) + 1}{STAGES.findIndex((s) => s.id === sel.stage) + 1}{sel.mode === "team" ? "T" : "B"}</span>
      <div className="bs-row">
        <p className="wb-mono">Recommended stack</p>
        <div className="wb-chips bs-chips" ref={chips} key={sheet.stack.join()}>
          {sheet.stack.map((s) => <span className="wb-chip" key={s}>{s}</span>)}
        </div>
      </div>
      <div className="bs-row">
        <p className="wb-mono">Team shape <Placeholder>estimate</Placeholder></p>
        <p className="bs-team" ref={team} key={sheet.team}>{sheet.team}</p>
      </div>
      <div className="bs-row">
        <p className="wb-mono">Timeline <Placeholder>estimate</Placeholder></p>
        {sheet.joinTeam ? (
          <div className="bs-join">
            <p className="bs-team">Onboard in 1 week, then ship every sprint.</p>
            <div className="bs-sprints" aria-hidden="true">
              <span className="on">onboard</span>
              {[1, 2, 3, 4, 5].map((n) => <span key={n}>sprint {n}</span>)}
              <span>…</span>
            </div>
          </div>
        ) : (
          <>
            <div className="bs-bar" ref={bar}>
              {PHASES.map((p) => (
                <div className={`bs-seg seg-${p}`} key={p}>
                  <span>{PHASE_LABEL[p]}</span>
                  <i className="wb-mono">{sheet.weeks[p]}w</i>
                </div>
              ))}
            </div>
            <div className="dim bs-dim">
              <span className="dim-line" ref={dim} aria-hidden="true" />
              <b>↔ <span ref={weeks} aria-hidden="true">{sheet.total}</span><span className="sr-only">{sheet.total}</span> weeks</b>
            </div>
          </>
        )}
      </div>
      <div className="bs-row">
        <p className="wb-mono">Closest case study</p>
        {sheet.caseStudy.slug ? (
          <Link className="bs-case" to={`/work/${sheet.caseStudy.slug}`}>{sheet.caseStudy.label} →</Link>
        ) : (
          <Link className="bs-case" to={sheet.caseStudy.href}>{sheet.caseStudy.label} →</Link>
        )}
      </div>
      <Link className="btn" to={`/contact?${query}`}>Send this build sheet <span className="arrow">→</span></Link>
    </div>
  );
}

function Configurator() {
  const [sel, setSel] = useState(DEFAULT_SELECTION);
  const section = useRef(null);
  const set = (k) => (v) => setSel((s) => ({ ...s, [k]: v }));
  const sceneProps = useMemo(() => ({ type: sel.type }), [sel.type]);
  const typeLabel = PRODUCT_TYPES.find((t) => t.id === sel.type).label;
  return (
    <section className="wb-sec cfg-sec" ref={section} aria-labelledby="cfg-title">
      <div className="wrap">
        <h2 id="cfg-title" className="sr-only">Configure your build</h2>
        <div className="cfg">
          <div className="cfg-qs">
            <Question letter="a" legend="What are you making?" name="cfg-type" options={PRODUCT_TYPES} value={sel.type} onChange={set("type")} />
            <Question letter="b" legend="Where are you?" name="cfg-stage" options={STAGES} value={sel.stage} onChange={set("stage")} />
            <Question letter="c" legend="How do you want us?" name="cfg-mode" options={MODES} value={sel.mode} onChange={set("mode")} />
          </div>
          <figure className="cfg-model">
            <Scene3D
              className="cfg-scene"
              load={loadBuildScene}
              props={sceneProps}
              progressRef={section}
              progressMode="pass"
              fallback={<BuildBlueprint type={sel.type} />}
            />
            <figcaption className="wb-mono fig-label">fig. 1a — {typeLabel.toLowerCase()}: {MODEL_PARTS[sel.type].join(" · ")}</figcaption>
          </figure>
          <div className="cfg-sheet">
            <BuildSheet sel={sel} />
          </div>
        </div>
      </div>
    </section>
  );
}

const STACK_BY_NAME = Object.fromEntries(STACK.map((s) => [s.name, s]));

export default function Solutions() {
  const ref = useRef(null);
  useWbReveal(ref);
  return (
    <div className="wb solutions" ref={ref}>
      <Seo title="Solutions" path="/solutions" description="Configure your build: SaaS, HR and workforce systems, AI, marketplaces, enterprise web apps, MVPs and cloud — built by Leezova for healthcare, finance, retail, manufacturing, education and more." />

      <header className="wb-hero">
        <div className="wrap">
          <Fig>fig. 1 — your project</Fig>
          <h1>Tell us what you're building. <span className="magic">We'll draft it.</span></h1>
          <p className="wb-lede">
            Three questions, and you get a first build sheet: the stack we'd reach for, the team, and a rough timeline.
            Skip ahead to <a className="inline-link" href="#capabilities">everything we do</a> if you'd rather browse.
          </p>
        </div>
      </header>

      <Configurator />

      <section className="wb-sec" id="capabilities" aria-labelledby="cap-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 1b — all capabilities</Fig>
            <h2 id="cap-title">Seven domains we know deeply.</h2>
            <p>Each with patterns, pitfalls and shortcuts we've already learned the hard way.</p>
          </header>
          <div className="cap">
            <nav className="cap-nav" aria-label="Capabilities">
              <ol>
                {CORE_DOMAINS.map((d, i) => (
                  <li key={d.name}><a href={`#${slug(d.name)}`}><span className="wb-mono">{String(i + 1).padStart(2, "0")}</span> {d.name}</a></li>
                ))}
              </ol>
            </nav>
            <ol className="cap-list">
              {CORE_DOMAINS.map((d, i) => (
                <li key={d.name} id={slug(d.name)} data-wb="up">
                  <span className="wb-mono cap-n">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{d.name}</h3>
                    <p>{d.text}</p>
                    <div className="wb-chips">{d.stack.map((s) => <span className="wb-chip" key={s}>{s}</span>)}</div>
                    <Link className="cap-link" to={DOMAIN_WORK[d.name] || "/trustedBy"}>See related work →</Link>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="eng-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 1c — engagement models</Fig>
            <h2 id="eng-title">Three ways to work with us.</h2>
          </header>
          <div className="wb-grid wb-grid-3" data-wb="stagger">
            {ENGAGEMENTS.map((e, i) => (
              <article className="wb-card eng" key={e.title}>
                <span className="wb-mono">{String.fromCharCode(65 + i)}</span>
                <h3>{e.title}</h3>
                <dl>
                  <dt className="wb-mono">Who it's for</dt><dd>{e.who}</dd>
                  <dt className="wb-mono">How billing works</dt><dd>{e.billing}</dd>
                  <dt className="wb-mono">Typical duration</dt><dd>{e.duration}{e.confirm && <Placeholder>team to confirm</Placeholder>}</dd>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="ind-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 1d — industries</Fig>
            <h2 id="ind-title">Nine industries we've shipped into.</h2>
          </header>
          <ul className="ind-grid" data-wb="stagger">
            {INDUSTRIES.map((ind) => (
              <li className="wb-card ind" key={ind.name}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={INDUSTRY_ICONS[ind.name]} /></svg>
                <h3>{ind.name}</h3>
                <p>{ind.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="stack-title">
        <div className="wrap">
          <header className="wb-head">
            <Fig>fig. 1e — the stack</Fig>
            <h2 id="stack-title">The tools we reach for.</h2>
            <p>Python and Java on the server, React and React Native on every screen, and the data and cloud services that keep them running.</p>
          </header>
          <div className="stack-groups" data-wb="stagger">
            {STACK_GROUPS.map((g) => (
              <div className="stack-group" key={g.title}>
                <h3 className="wb-mono">{g.title}</h3>
                <ul>
                  {g.items.map((name) => {
                    const s = STACK_BY_NAME[name];
                    return (
                      <li key={name} style={s ? { "--brand-c": s.color } : undefined}>
                        {s?.icon ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={s.icon.path} /></svg> : <i aria-hidden="true">{name.slice(0, 2)}</i>}
                        {name}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wb-sec" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <header className="wb-head">
            <Fig>fig. 1f — questions</Fig>
            <h2 id="faq-title">The things people ask first.</h2>
          </header>
          <div className="faq">
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}{f.confirm && <Placeholder>team to confirm</Placeholder>}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
