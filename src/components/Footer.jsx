import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { animate, stagger, utils } from "animejs";
import { useBookCall } from "./BookCall";
import { CONTACT } from "../content";
import { NAV } from "./nav";
import { onEnter, reduceMotion, useReveal } from "../lib/anim";
import { getLenis } from "../workbench/motion";
import Logo from "./Logo";
import "./footer.css";

/* =========================================================
   The footer: the title block of an engineering drawing.
   A closing call to action, the site's links, and a ruled
   block naming the sheet you are on, who drew it and where.
   ========================================================= */

// Every page's closing line: [before, accent word, after, sub-line]
const DEFAULT_SUB = "Tell us what you're building. We'll reply within one working day with honest next steps — even if that's \"you don't need us yet\".";
const LINES = {
  "/": ["Let's build the next", "thing", ".", DEFAULT_SUB],
  "/aboutUs": ["Let's build something that", "lasts", ".", DEFAULT_SUB],
  "/solutions": ["Don't see your industry?", "Ask us", ".", "If it runs on people, paperwork and processes, we've probably untangled something like it before."],
  "/products": ["See it running on", "your data", ".", "We'll set up a demo with your departments, shifts and payroll rules, so you can judge it on your own business — not ours."],
  "/trustedBy": ["Your project could be", "next", ".", DEFAULT_SUB],
  "/contact": ["Rather talk it", "through", "?", `Call ${CONTACT.phone} or message us on WhatsApp — a real engineer picks up.`],
};

// The sheet number and title shown in the title block, per page
const SHEETS = [
  { to: "/", title: "Home" },
  ...NAV.map((n) => ({ to: n.to, title: n.label })),
];
function sheetFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/work/")) {
    const i = SHEETS.findIndex((s) => s.to === "/trustedBy");
    const slug = path.slice(6).replace(/-/g, " ");
    return { no: `${String(i + 1).padStart(2, "0")}.1`, title: `Case study · ${slug}` };
  }
  const i = SHEETS.findIndex((s) => s.to === path);
  if (i < 0) return { no: "—", title: "Page not found" };
  return { no: String(i + 1).padStart(2, "0"), title: SHEETS[i].title };
}

function Call({ pathname }) {
  const [a, accent, b, sub] = LINES[pathname] || (pathname.startsWith("/work/") ? LINES["/trustedBy"] : LINES["/"]);
  const openBookCall = useBookCall();
  const ref = useRef(null);
  useReveal(ref);
  return (
    <div className="ft-call" ref={ref}>
      <p className="mono ft-k" data-reveal="up">Next step</p>
      <h2 data-reveal="up">{a} <span className="magic">{accent}</span>{b}</h2>
      <p className="ft-sub" data-reveal="up" data-delay="150">{sub}</p>
      <div className="ft-actions" data-reveal="up" data-delay="260">
        <button className="btn" onClick={openBookCall}>Book a call <span className="arrow">→</span></button>
        <a className="btn btn-ghost" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
      </div>
    </div>
  );
}

/* First-angle / third-angle projection symbol: the small mark every title block carries */
function ProjectionMark() {
  return (
    <svg className="ft-proj" viewBox="0 0 64 28" aria-hidden="true">
      <path d="M4 7 L26 3 L26 25 L4 21 Z" />
      <path d="M4 14 H26" className="ft-proj-c" />
      <circle cx="46" cy="14" r="11" />
      <circle cx="46" cy="14" r="5" />
      <path d="M33 14 H59 M46 1 V27" className="ft-proj-c" />
    </svg>
  );
}

export default function Footer() {
  const ref = useRef(null);
  const { pathname } = useLocation();
  const sheet = sheetFor(pathname);
  const today = new Date();
  const date = today.toLocaleDateString("en-GB", { month: "short", year: "numeric" }).toUpperCase();

  // The sheet draws itself in: frame rules extend, then the columns and title block rows arrive
  useEffect(() => {
    const root = ref.current;
    if (reduceMotion || !root) return;
    const rules = [...root.querySelectorAll(".ft-rule")];
    const items = [...root.querySelectorAll(".ft-cols h3, .ft-cols li, .ft-block > div")];
    utils.set(rules, { scaleX: 0 });
    utils.set(items, { opacity: 0, y: 12 });
    const off = onEnter(root.querySelector(".ft-sheet"), () => {
      animate(rules, { scaleX: [0, 1], duration: 900, delay: stagger(120), ease: "inOutQuad" });
      animate(items, { opacity: [0, 1], y: [12, 0], duration: 700, delay: stagger(35, { start: 200 }), ease: "outQuart" });
    }, 0.15);
    return () => {
      off();
      utils.set(rules, { scaleX: 1 });
      utils.set(items, { opacity: 1, y: 0 });
    };
  }, []);

  const toTop = () => {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="ft" ref={ref}>
      <div className="wrap">
        <div className="ft-sheet">
          {/* zone markers along the sheet edge, as on a drawing */}
          <ol className="ft-zones ft-zones-x mono" aria-hidden="true">{["A", "B", "C", "D", "E", "F"].map((z) => <li key={z}>{z}</li>)}</ol>
          <span className="ft-corner tl" aria-hidden="true" />
          <span className="ft-corner tr" aria-hidden="true" />
          <span className="ft-corner bl" aria-hidden="true" />
          <span className="ft-corner br" aria-hidden="true" />

          <Call key={pathname} pathname={pathname} />

          <span className="ft-rule" aria-hidden="true" />

          <div className="ft-grid">
            <nav className="ft-cols" aria-label="Footer">
              <div>
                <h3 className="mono">Pages</h3>
                <ul>
                  <li><Link to="/">Home</Link></li>
                  {NAV.map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
                </ul>
              </div>
              <div>
                <h3 className="mono">Talk to us</h3>
                <ul>
                  <li><a href={`mailto:${CONTACT.email}`}>Email</a></li>
                  <li><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
                  <li><a href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp</a></li>
                  <li><a href={CONTACT.map} target="_blank" rel="noopener">Find us on the map</a></li>
                </ul>
              </div>
              <div>
                <h3 className="mono">Follow</h3>
                <ul>{CONTACT.social.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener">{s.label}</a></li>)}</ul>
              </div>
            </nav>

            <dl className="ft-block" aria-label="Title block">
              <div className="ft-b-title">
                <dt className="mono">Title</dt>
                <dd>{sheet.title}</dd>
              </div>
              <div className="ft-b-co">
                <dt className="mono">Drawn by</dt>
                <dd>
                  <Link to="/" className="ft-logo" aria-label="Leezova home"><Logo /></Link>
                  <span className="ft-co">Leezova Technologies Pvt.&nbsp;Ltd.</span>
                </dd>
              </div>
              <div className="ft-b-loc">
                <dt className="mono">Location</dt>
                <dd><a href={CONTACT.map} target="_blank" rel="noopener">{CONTACT.city}</a></dd>
              </div>
              <div className="ft-b-contact">
                <dt className="mono">Contact</dt>
                <dd>
                  <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                  <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
                </dd>
              </div>
              <div className="ft-b-sheet">
                <dt className="mono">Sheet</dt>
                <dd className="mono">{sheet.no} / {String(SHEETS.length).padStart(2, "0")}</dd>
              </div>
              <div className="ft-b-date">
                <dt className="mono">Date</dt>
                <dd className="mono">{date}</dd>
              </div>
              <div className="ft-b-scale">
                <dt className="mono">Scale</dt>
                <dd className="mono">1 : 1</dd>
              </div>
              <div className="ft-b-proj">
                <dt className="sr-only">Projection</dt>
                <dd><ProjectionMark /></dd>
              </div>
            </dl>
          </div>

          <div className="ft-base">
            <span>© {today.getFullYear()} Leezova Technologies Pvt. Ltd. All rights reserved.</span>
            <span className="mono">Drawn in Indore · Python, Java &amp; React</span>
            <button className="ft-top mono" onClick={toTop}>Back to top <span aria-hidden="true">↑</span></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
