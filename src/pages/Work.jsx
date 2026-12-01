import { useRef } from "react";
import Seo from "../components/Seo";
import Icon from "../components/Icon";
import { RuneBadge } from "../components/Blocks";
import TarotStory from "../stories/TarotStory";
import { ArcanaFace } from "../stories/arcana";
import { CLIENTS } from "../content";
import { useReveal } from "../lib/anim";
import "./pages.css";

const augment = CLIENTS.filter((c) => c.work === "Staff augmentation");
const built = CLIENTS.filter((c) => c.work !== "Staff augmentation");

export default function Work() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <Seo title="Our work" path="/trustedBy" description="Case studies from Leezova Technologies: websites, mobile apps, school management and B2B platforms, plus dedicated developer teams for IT services companies." />
      <TarotStory />

      <div ref={ref}>
        <section className="sec">
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">The full spread</p>
              <h2 className="sec-title" data-reveal="words">Every card, face <span className="magic">up</span>.</h2>
              <p className="sec-lede" data-reveal="up">The short version, if you'd rather skim than scroll.</p>
            </header>
            <div className="spread" data-reveal="stagger">
              {CLIENTS.map((c) => (
                <article className={`card spread-card tint-${c.tint}`} key={c.name}>
                  <div className="mini-tarot" aria-hidden="true">
                    <div className="tface front">
                      <ArcanaFace num={c.arcana.num} name={c.arcana.name} art={c.arcana.art} who={c.short} draw />
                    </div>
                  </div>
                  <div className="spread-body">
                    <span className="mono">{c.arcana.num} · {c.arcana.name}</span>
                    <h3>{c.name}</h3>
                    <p className="meaning">“{c.arcana.meaning}”</p>
                    <p>{c.text}</p>
                    <div className="chips">
                      {[c.kind, ...c.work.split(" · ")].map((w) => <span className="chip" key={w}>{w}</span>)}
                    </div>
                    {c.href && (
                      <a className="btn btn-ghost btn-sm" href={c.href} target="_blank" rel="noopener">
                        Visit site <span className="arrow">↗</span>
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <p className="mono more-cards" data-reveal="up">…and more cards still face down.</p>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">Two ways in</p>
              <h2 className="sec-title" data-reveal="words">We build it for you, or <span className="magic">with</span> you.</h2>
            </header>
            <div className="grid grid-2 ways" data-reveal="stagger">
              <article className="card tint-teal">
                <RuneBadge><Icon name="apps" /></RuneBadge>
                <h3>We build it</h3>
                <p>Websites, mobile apps and platforms — designed, built, launched and looked after by one team.</p>
                <ul>
                  {built.map((c) => <li key={c.name}><b>{c.name}</b>{c.work}</li>)}
                </ul>
              </article>
              <article className="card tint-violet">
                <RuneBadge><Icon name="staff" /></RuneBadge>
                <h3>We join your team</h3>
                <p>Experienced developers who slot into your process, your tools and your stand-ups, and ship alongside your people.</p>
                <ul>
                  {augment.map((c) => <li key={c.name}><b>{c.name}</b>{c.kind}</li>)}
                </ul>
              </article>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
