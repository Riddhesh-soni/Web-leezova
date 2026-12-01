import { useRef } from "react";
import HiveStory from "../stories/HiveStory";
import Seo from "../components/Seo";
import { RuneBadge } from "../components/Blocks";
import { ERP_FEATURES, ERP_MODULES, ERP_NAME } from "../content";
import { useReveal } from "../lib/anim";
import "./pages.css";

const TINTS = ["teal", "sky", "mint", "coral", "sun", "violet"];

export default function Products() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <Seo title={`${ERP_NAME} — HR, attendance & payroll`} path="/products" description={`${ERP_NAME} brings employees, face-recognition attendance, leave, payroll with PF / ESI / PT compliance and live reports into one system for web and mobile.`} />
      <HiveStory />
      <div ref={ref}>
        <section className="sec">
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">The transmutation</p>
              <h2 className="sec-title" data-reveal="words">Seven headaches, turned into <span className="magic">gold</span>.</h2>
              <p className="sec-lede" data-reveal="up">What each module replaces, and what you get instead.</p>
            </header>
            <ol className="transmute" data-reveal="stagger">
              {ERP_MODULES.map((m) => (
                <li key={m.name} style={{ "--t": m.tint }}>
                  <s>{m.before}</s>
                  <span className="arrow" aria-hidden="true">✦</span>
                  <b>{m.name}</b>
                  <span className="mono stat">{m.stat}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">What's inside</p>
              <h2 className="sec-title" data-reveal="words">Everything HR, nothing <span className="magic">extra</span>.</h2>
              <p className="sec-lede" data-reveal="up">
                Built with Django and PostgreSQL on the backend and React Native on the phone — the same stack we use for
                client projects, so it gets every improvement we make.
              </p>
            </header>
            <div className="grid grid-3 feature-grid" data-reveal="stagger">
              {ERP_FEATURES.map((f, i) => (
                <article className={`card tint-${TINTS[i]}`} key={f.title}>
                  <RuneBadge><span className="initial">{f.title[0]}</span></RuneBadge>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
