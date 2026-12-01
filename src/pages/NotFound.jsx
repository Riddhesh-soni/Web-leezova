import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import "./pages.css";

// a summoning circle with a break in it, smoking where the spell escaped
const arc = (r, a, b) => {
  const p = (d) => [150 + Math.cos((d * Math.PI) / 180) * r, 150 + Math.sin((d * Math.PI) / 180) * r].map((v) => v.toFixed(1)).join(" ");
  return `M${p(a)} A${r} ${r} 0 1 1 ${p(b)}`;
};

export default function NotFound() {
  return (
    <section className="lost">
      <Seo title="Page not found" description="This page doesn't exist." noindex />
      <div>
        <svg className="lost-sigil" viewBox="0 0 300 300" aria-hidden="true">
          <path className="broken" d={arc(120, 22, 328)} />
          <path className="broken" d={arc(96, 40, 312)} />
          <path className="broken" d="M150 62 L226 194 L74 194Z" />
          <circle className="smoke" cx="266" cy="140" r="9" />
          <circle className="smoke" cx="262" cy="150" r="7" />
          <circle className="smoke" cx="270" cy="132" r="6" />
        </svg>
        <h1 className="magic">404</h1>
        <p>This spell fizzled. The page you're after vanished in a puff of smoke — or was never conjured at all.</p>
        <Link to="/" className="btn">Back to the circle <span className="arrow">→</span></Link>
      </div>
    </section>
  );
}
