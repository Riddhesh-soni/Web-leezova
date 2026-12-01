import { useEffect, useRef } from "react";
import { animate, stagger, utils } from "animejs";
import { onEnter, reduceMotion } from "../lib/anim";
import { ERP_MODULES } from "../content";

/** Endless row of pills. Items are strings, or stack entries with an icon. `reverse` runs it the other way. */
export function Marquee({ items, reverse = false, speed = 40 }) {
  const track = useRef(null);
  useEffect(() => {
    if (reduceMotion) return;
    const a = animate(track.current, {
      x: reverse ? ["-50%", "0%"] : ["0%", "-50%"],
      duration: items.length * speed * 100,
      ease: "linear",
      loop: true,
    });
    const el = track.current;
    const slow = () => (a.speed = 0.25);
    const fast = () => (a.speed = 1);
    el.addEventListener("pointerenter", slow);
    el.addEventListener("pointerleave", fast);
    return () => {
      a.revert();
      el.removeEventListener("pointerenter", slow);
      el.removeEventListener("pointerleave", fast);
    };
  }, [items.length, reverse, speed]);
  const tints = ["teal", "violet", "coral", "sun", "sky", "mint", "rose"];
  const row = [...items, ...items];
  return (
    <div className="marquee">
      <div className="marquee-track" ref={track}>
        {row.map((it, i) => {
          const item = typeof it === "string" ? { name: it } : it;
          return (
            <span
              className={`pill tint-${tints[i % tints.length]}`}
              key={i}
              aria-hidden={i >= items.length}
              style={item.color ? { "--t": item.color } : undefined}
            >
              {item.icon ? (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d={item.icon.path} fill={item.color} /></svg>
              ) : (
                <i />
              )}
              {item.name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** A glyph inside a slowly turning ring of runes. Colour comes from the card's tint. */
export function RuneBadge({ children }) {
  return (
    <div className="rune-badge">
      <svg className="ring" viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="30.5" fill="none" stroke="currentColor" strokeOpacity=".55" strokeWidth="1" strokeDasharray="1.5 4.2" />
        <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeOpacity=".3" strokeWidth="1" />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d="M32 0.5l2 3.5-2 3.5-2-3.5z" fill="currentColor" transform={`rotate(${i * 90 + 45} 32 32)`} />
        ))}
      </svg>
      {children}
    </div>
  );
}

/** A small honeycomb of the ERP modules that assembles itself when it scrolls into view. */
export function HexCluster() {
  const ref = useRef(null);
  const R = 46;
  const hex = (cx, cy) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${(cx + Math.cos(a) * R).toFixed(1)},${(cy + Math.sin(a) * R).toFixed(1)}`;
    }).join(" ");
  const cells = ERP_MODULES.map((m, i) => {
    if (i === 0) return { m, x: 0, y: 0 };
    const a = Math.PI / 6 + ((i - 1) * Math.PI) / 3;
    const d = Math.sqrt(3) * R * 1.08;
    return { m, x: Math.cos(a) * d, y: Math.sin(a) * d };
  });
  useEffect(() => {
    const g = [...ref.current.querySelectorAll("g.cell")];
    if (reduceMotion) return;
    utils.set(g, { opacity: 0, scale: 0.4, rotate: -40 });
    return onEnter(ref.current, () =>
      animate(g, {
        opacity: 1, scale: 1, rotate: 0,
        delay: stagger(90, { from: "center" }),
        duration: 1100,
        ease: "outBack(1.4)",
      })
    , 0.3);
  }, []);
  return (
    <svg ref={ref} viewBox="-170 -170 340 340" style={{ width: "100%", maxWidth: 420, margin: "0 auto", overflow: "visible" }} aria-hidden="true">
      <defs>
        <linearGradient id="hexCore" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7a5cff" />
          <stop offset="1" stopColor="#2ec4b6" />
        </linearGradient>
      </defs>
      <circle r="160" fill="none" stroke="rgba(169,155,255,.18)" strokeDasharray="2 6" />
      {cells.map(({ m, x, y }, i) => (
        <g className="cell" key={m.name} style={{ transformOrigin: `${x}px ${y}px`, transformBox: "view-box" }}>
          <polygon
            points={hex(x, y)}
            fill={i === 0 ? "url(#hexCore)" : "rgba(33,27,72,.92)"}
            stroke={i === 0 ? "rgba(255,255,255,.35)" : m.tint}
            strokeOpacity={i === 0 ? 1 : 0.65}
            strokeWidth="1.5"
            style={{ filter: `drop-shadow(0 0 10px ${i === 0 ? "rgba(169,155,255,.6)" : m.tint + "55"})` }}
          />
          <text x={x} y={y + 5} textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="700" fontSize={i === 0 ? 18 : 12.5} fill="#f4f1ff">
            {i === 0 ? "ERP" : m.name}
          </text>
          {i > 0 && <circle cx={x} cy={y - 20} r="4" fill={m.tint} style={{ filter: `drop-shadow(0 0 4px ${m.tint})` }} />}
        </g>
      ))}
    </svg>
  );
}
