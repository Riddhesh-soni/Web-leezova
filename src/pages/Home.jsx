import { useRef } from "react";
import { Link } from "react-router-dom";
import SummonStory from "../stories/SummonStory";
import Seo from "../components/Seo";
import Icon from "../components/Icon";
import { Marquee, HexCluster, RuneBadge } from "../components/Blocks";
import { SERVICES, STATS, INDUSTRIES, PROCESS, CLIENTS, ERP_NAME } from "../content";
import { useReveal } from "../lib/anim";
import "./pages.css";

export default function Home() {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <>
      <Seo
        description="Leezova Technologies builds web platforms, mobile apps, ERP systems and dedicated developer teams for startups and growing businesses. Python, Java, React and React Native experts in Indore, India."
        path="/"
      />
      <SummonStory />

      <div ref={ref}>
        <section className="sec">
          <div className="wrap">
            <p className="mono sec-label" data-reveal="up">Who we are</p>
            <p className="statement" data-reveal="light">
              We're an engineering team in Indore that turns ideas into software — and lends our developers to teams that
              need to move faster. 135+ projects later, every one still starts the same way: <span className="magic">we listen first.</span>
            </p>
            <div className="stats" style={{ marginTop: 70 }} data-reveal="stagger">
              {STATS.map((s) => (
                <div className="stat spot" key={s.label}>
                  <b><span data-reveal="count" data-count={s.value} data-suffix={s.suffix}>{s.value + s.suffix}</span></b>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">What we make</p>
              <h2 className="sec-title" data-reveal="words">Six ways we help you <span className="magic">ship</span>.</h2>
            </header>
            <div className="grid grid-3" data-reveal="stagger">
              {SERVICES.map((s, i) => (
                <article className={`card service-card tint-${s.tint}`} key={s.key}>
                  <RuneBadge><Icon name={s.key} /></RuneBadge>
                  <span className="mono idx">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="product-band spot">
              <div>
                <p className="mono sec-label">Our own product</p>
                <h2 className="sec-title" data-reveal="words">{ERP_NAME}: the HR system we wished our clients had.</h2>
                <p className="sec-lede">
                  Employees, attendance with face recognition, leave, payroll with PF / ESI / PT compliance and live
                  reports — in one system, on the web and on every phone.
                </p>
                <Link to="/products" className="btn" style={{ marginTop: 30 }}>See it assemble <span className="arrow">→</span></Link>
              </div>
              <HexCluster />
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">How a project flows</p>
              <h2 className="sec-title" data-reveal="words">No black boxes. Just <span className="magic">steady</span> progress.</h2>
            </header>
            <div className="process-wrap">
              <i className="process-line" data-reveal="line" />
              <ol className="process">
                {PROCESS.map((p, i) => (
                  <li key={p.step} data-reveal="up" data-delay={i * 120}>
                    <span className="process-dot"><b>{i + 1}</b></span>
                    <h3>{p.step}</h3>
                    <p>{p.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head">
              <p className="mono sec-label" data-reveal="up">Industries</p>
              <h2 className="sec-title" data-reveal="words">Built for the business you're in.</h2>
            </header>
          </div>
          <Marquee items={INDUSTRIES.map((i) => i.name)} />
          <div style={{ height: 14 }} />
          <Marquee items={["ERP", "SaaS platforms", "Marketplaces", "AI assistants", "School management", "B2B ordering", "Booking engines", "Admin dashboards"]} reverse speed={46} />
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <header className="sec-head split-head">
              <div>
                <p className="mono sec-label" data-reveal="up">Trusted by</p>
                <h2 className="sec-title" data-reveal="words">Teams who let us into the <span className="magic">workshop</span>.</h2>
              </div>
              <Link to="/trustedBy" className="btn btn-ghost">Read their cards <span className="arrow">→</span></Link>
            </header>
            <div className="client-list" data-reveal="stagger">
              {CLIENTS.map((c) => (
                <Link to="/trustedBy" className={`client-row tint-${c.tint}`} key={c.name}>
                  <span className="client-dot" />
                  <strong>{c.name}</strong>
                  <span className="mono">{c.arcana.num} · {c.arcana.name}</span>
                  <span className="client-work">{c.work}</span>
                  <span className="arrow">→</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
