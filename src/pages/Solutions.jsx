import { useRef } from "react";
import Seo from "../components/Seo";
import GrimoireStory from "../stories/GrimoireStory";
import { Marquee, RuneBadge } from "../components/Blocks";
import { INDUSTRIES, STACK } from "../content";
import { useReveal } from "../lib/anim";
import "./pages.css";

const TINTS = ["teal", "violet", "coral", "sun", "sky", "mint", "rose"];

export default function Solutions() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <Seo title="Solutions" path="/solutions" description="SaaS, HR and workforce systems, AI, marketplaces, enterprise web apps, MVPs and cloud — built by Leezova for healthcare, finance, retail, manufacturing, education and more." />
      <GrimoireStory />

      <div ref={ref}>
        <section className="sec">
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">Industries</p>
              <h2 className="sec-title" data-reveal="words">Nine places we've cast them <span className="magic">well</span>.</h2>
              <p className="sec-lede" data-reveal="up">Hover or tap a card to turn it over.</p>
            </header>
            <div className="grid grid-3 flip-grid" data-reveal="stagger">
              {INDUSTRIES.map((ind, i) => (
                <article
                  className={`flip tint-${TINTS[i % TINTS.length]}`}
                  key={ind.name}
                  tabIndex={0}
                  onClick={(e) => e.currentTarget.classList.toggle("on")}
                >
                  <div className="flip-inner">
                    <div className="flip-side front">
                      <RuneBadge><span className="initial">{ind.name[0]}</span></RuneBadge>
                      <span className="mono hint" aria-hidden="true">turn ↻</span>
                      <h3>{ind.name}</h3>
                    </div>
                    <div className="flip-side back">
                      <h3>{ind.name}</h3>
                      <p>{ind.text}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">The stack</p>
              <h2 className="sec-title" data-reveal="words">The ingredients we <span className="magic">reach</span> for.</h2>
              <p className="sec-lede" data-reveal="up">Python and Java on the server, React and React Native on every screen, and the data and cloud services that keep them running.</p>
            </header>
          </div>
          <Marquee items={STACK.slice(0, 10)} />
          <div style={{ height: 14 }} />
          <Marquee items={STACK.slice(10)} reverse speed={50} />
        </section>
      </div>
    </>
  );
}
