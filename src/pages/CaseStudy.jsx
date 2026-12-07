import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import Seo from "../components/Seo";
import NotFound from "./NotFound";
import { CASE_STUDIES, caseBySlug, isPlaceholder } from "../data/work";
import { Fig, Placeholder } from "../workbench/Annotations";
import { ExplodedStatic } from "../workbench/WorkBits";
import { useWbReveal } from "../workbench/hooks";
import "./work.css";

const host = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** /work/:slug — Challenge → What we built → Stack → Results → Screenshots → Client quote. Data: src/data/work.js */
export default function CaseStudy() {
  const { slug } = useParams();
  const cs = caseBySlug(slug);
  const ref = useRef(null);
  useWbReveal(ref, [slug]);
  if (!cs) return <NotFound />;

  const i = CASE_STUDIES.indexOf(cs);
  const next = CASE_STUDIES[(i + 1) % CASE_STUDIES.length];
  const ph = (field) => isPlaceholder(cs, field) && <Placeholder />;
  const sections = [
    ["challenge", "The challenge"],
    ["built", "What we built"],
    ["stack", "Stack"],
    ["results", "Results"],
    ...(cs.type === "built" ? [["screens", "Screenshots"]] : []),
    ...(cs.quote ? [["quote", "In their words"]] : []),
  ];

  return (
    <div className="wb work case-study" ref={ref} key={slug}>
      <Seo title={`${cs.client.name} — case study`} path={`/work/${cs.slug}`} description={`${cs.client.name}: ${cs.client.text}`} />

      <header className="wb-hero cs-hero">
        <div className="wrap">
          <Fig>fig. 2 — case study · {cs.industry.toLowerCase()}</Fig>
          <h1>{cs.client.name}</h1>
          <p className="wb-lede">{cs.outcome}{ph("outcome")}</p>
          <dl className="cs-facts">
            <div><dt>Industry</dt><dd>{cs.client.kind}</dd></div>
            <div><dt>What we did</dt><dd>{cs.services.join(" · ")}</dd></div>
            <div><dt>Engagement</dt><dd>{cs.type === "augment" ? "We joined their team" : "We built it"}</dd></div>
            {cs.client.href && <div><dt>Live</dt><dd><a href={cs.client.href} target="_blank" rel="noopener">{host(cs.client.href)} ↗</a></dd></div>}
          </dl>
        </div>
      </header>

      {cs.featured && (
        <section className="wb-sec cs-scene" aria-label={`${cs.client.name}, layer by layer`} style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Fig>fig. 2a — the screen, exploded{ph("screenshots")}</Fig>
            <ExplodedStatic cs={cs} showLink={false} />
          </div>
        </section>
      )}

      <section className="wb-sec" style={{ paddingTop: cs.featured ? 0 : undefined }}>
        <div className="wrap cs-body">
          <nav aria-label="On this page">
            <ol className="cs-toc">
              {sections.map(([id, label], k) => <li key={id}><a href={`#${id}`}>{String(k + 1).padStart(2, "0")} {label}</a></li>)}
            </ol>
          </nav>
          <div>
            <div className="cs-block" id="challenge" data-wb="up">
              <Fig>01</Fig>
              <h2>The challenge{ph("challenge")}</h2>
              <p>{cs.challenge}</p>
            </div>
            <div className="cs-block" id="built" data-wb="up">
              <Fig>02</Fig>
              <h2>What we built</h2>
              <p>{cs.built}</p>
            </div>
            <div className="cs-block" id="stack" data-wb="up">
              <Fig>03</Fig>
              <h2>Stack{ph("stack")}</h2>
              {cs.stack.length ? (
                <div className="wb-chips">{cs.stack.map((s) => <span className="wb-chip" key={s}>{s}</span>)}</div>
              ) : (
                <p>The team will add the technologies used on this project.</p>
              )}
            </div>
            <div className="cs-block" id="results" data-wb="up">
              <Fig>04</Fig>
              <h2>Results{ph("results")}</h2>
              {cs.results.length ? (
                <ul>{cs.results.map((r) => <li key={r}>{r}</li>)}</ul>
              ) : (
                <p>Results for this project are being confirmed with the client.</p>
              )}
              {cs.before && (
                <p style={{ marginTop: 12 }}><b>Before:</b> {cs.before} <b>After:</b> {cs.after}{ph("before")}</p>
              )}
            </div>
            {cs.type === "built" && (
              <div className="cs-block" id="screens" data-wb="up">
                <Fig>05</Fig>
                <h2>Screenshots{ph("screenshots")}</h2>
                <div className="cs-shots">
                  {["Home", "Main flow", "Detail"].map((s) => <div className="cs-shot" key={s}>{s} screen<br />screenshot to come</div>)}
                </div>
              </div>
            )}
            {cs.quote && (
              <div className="cs-block" id="quote" data-wb="up">
                <Fig>06</Fig>
                <h2>In their words</h2>
                <blockquote className="cs-quote">“{cs.quote.text}”<footer className="wb-mono">— {cs.quote.who}</footer></blockquote>
              </div>
            )}
            <div className="cs-next">
              <Link to="/trustedBy#all-projects">← All projects</Link>
              <Link to={`/work/${next.slug}`}>Next: {next.client.name} →</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
