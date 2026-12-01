import { useEffect, useMemo, useRef } from "react";
import { animate, svg } from "animejs";
import { burst, reduceMotion } from "../lib/anim";

/* ======================================================
   THE FORM SIGIL — a summoning circle beside the contact
   form. Each field charges one arc; when the required
   three are complete the star at the centre lights, and
   sending the message casts the circle.
   ====================================================== */

const C = 200, R = 140;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ARCS = [
  { key: "name", label: "Name", from: -84, to: -6, color: "#5ce1cf", fill: (v) => Math.min(1, v.trim().length / 2) },
  { key: "email", label: "Email", from: 6, to: 84, color: "#7fcbff", fill: (v) => (EMAIL_RE.test(v.trim()) ? 1 : Math.min(0.8, v.trim().length / 16)) },
  { key: "phone", label: "Phone", from: 96, to: 174, color: "#a99bff", fill: (v) => Math.min(1, v.replace(/\D/g, "").length / 10) },
  { key: "message", label: "Message", from: 186, to: 264, color: "#ff94cb", fill: (v) => Math.min(1, v.trim().length / 30) },
];
const at = (r, deg) => [C + Math.cos((deg * Math.PI) / 180) * r, C + Math.sin((deg * Math.PI) / 180) * r];
const arcPath = (r, a, b) => {
  const [x1, y1] = at(r, a), [x2, y2] = at(r, b);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};
const STAR = (() => {
  const pts = Array.from({ length: 16 }, (_, i) => at(i % 2 ? 13 : i % 4 ? 30 : 52, -90 + i * 22.5).map((v) => v.toFixed(1)).join(" "));
  return `M${pts.join(" L")}Z`;
})();
const OCTAGRAM = [0, 45].map((o) => `M${[0, 90, 180, 270].map((a) => at(104, a + o).map((v) => v.toFixed(1)).join(" ")).join(" L")}Z`).join(" ");
const RUNES = "SPEAK YOUR IDEA ✦ WE LISTEN FIRST ✦ THEN WE BUILD ✦ ";

export function sigilState(fields) {
  const p = Object.fromEntries(ARCS.map((a) => [a.key, a.fill(fields[a.key] || "")]));
  const ready = fields.name.trim().length >= 2 && EMAIL_RE.test(fields.email.trim()) && fields.message.trim().length >= 10;
  const lit = ["name", "email", "message"].filter((k) => p[k] >= 1).length;
  return { p, ready, lit };
}

export default function FormSigil({ fields, status }) {
  const ref = useRef(null);
  const draws = useRef([]);
  const prev = useRef({});
  const { p, ready, lit } = useMemo(() => sigilState(fields), [fields]);

  useEffect(() => {
    draws.current = [...ref.current.querySelectorAll(".fs-arc")].map((el) => svg.createDrawable(el)[0]);
    draws.current.forEach((d) => d.setAttribute("draw", "0 0"));
  }, []);

  // charge each arc to its field's progress; a completed arc throws a few sparks from its tip
  useEffect(() => {
    ARCS.forEach((a, i) => {
      const d = draws.current[i];
      if (!d) return;
      const v = Math.max(0, Math.min(1, p[a.key]));
      if (reduceMotion) d.setAttribute("draw", `0 ${v}`);
      else animate(d, { draw: `0 ${v}`, duration: 700, ease: "outQuart" });
      if (v >= 1 && (prev.current[a.key] ?? 0) < 1 && !reduceMotion) {
        const ctm = ref.current.getScreenCTM();
        if (ctm) {
          const [x, y] = at(R, a.to);
          const pt = new DOMPoint(x, y).matrixTransform(ctm);
          burst(pt.x, pt.y, 10, 0.8);
        }
      }
      prev.current[a.key] = v;
    });
  }, [p]);

  // the casting: a flare from the centre when the message is sent
  useEffect(() => {
    if (status !== "ok" || reduceMotion) return;
    const ctm = ref.current.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(C, C).matrixTransform(ctm);
    burst(pt.x, pt.y, 40, 2);
  }, [status]);

  const note =
    status === "sending" ? "Casting…"
      : status === "ok" ? "Sent! We'll write back within one working day."
      : status === "err" ? "The spell fizzled. Email or call us instead."
      : ready ? "The circle is complete. Send it when you're ready."
      : lit ? `${lit} of 3 runes lit. Phone is optional.`
      : "The circle is waiting for your words.";

  return (
    <div className={`form-sigil ${ready ? "ready" : ""} ${status}`}>
      <svg ref={ref} viewBox="0 0 400 400" aria-hidden="true">
        <defs>
          <radialGradient id="fsGlow">
            <stop offset="0" stopColor="#fff6dc" stopOpacity="0.9" />
            <stop offset="0.3" stopColor="#ffd27d" stopOpacity="0.45" />
            <stop offset="1" stopColor="#a99bff" stopOpacity="0" />
          </radialGradient>
          <path id="fs-rune-path" d={`M${C} ${C - 176} a176 176 0 1 1 -0.01 0`} />
        </defs>
        <circle className="fs-glow" cx={C} cy={C} r="150" fill="url(#fsGlow)" />
        <g className="fs-turn">
          <circle className="fs-ring" cx={C} cy={C} r="194" />
          <circle className="fs-ring" cx={C} cy={C} r="160" />
          <text className="fs-runes">
            <textPath href="#fs-rune-path" textLength={Math.round(2 * Math.PI * 176 - 10)} lengthAdjust="spacing">
              {RUNES + RUNES}
            </textPath>
          </text>
        </g>
        <path className="fs-octagram" d={OCTAGRAM} />
        <circle className="fs-ring inner" cx={C} cy={C} r="68" />
        {ARCS.map((a) => (
          <g key={a.key} style={{ "--c": a.color }} className={p[a.key] >= 1 ? "fs-part done" : "fs-part"}>
            <path className="fs-track" d={arcPath(R, a.from, a.to)} />
            <path className="fs-arc" d={arcPath(R, a.from, a.to)} />
            {[a.from, a.to].map((deg) => {
              const [x, y] = at(R, deg);
              return <circle key={deg} className="fs-node" cx={x} cy={y} r="4.5" />;
            })}
            <text className="fs-label" x={at(R - 26, (a.from + a.to) / 2)[0]} y={at(R - 26, (a.from + a.to) / 2)[1] + 4} textAnchor="middle">
              {a.label}
            </text>
          </g>
        ))}
        <g className="fs-star">
          <path d={STAR} />
          <circle cx={C} cy={C} r="5" />
        </g>
      </svg>
      <p className="fs-note mono" aria-live="polite">{note}</p>
    </div>
  );
}
