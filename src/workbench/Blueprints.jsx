/* Static SVG blueprints: the same scenes as the three.js moments, for reduced motion,
   no WebGL, and small or low-power devices. All decorative (aria-hidden); the text lives nearby. */
import { MODEL_PARTS } from "../data/configurator";

/* ---------- Solutions: the build, in isometric ---------- */
const C30 = Math.cos(Math.PI / 6), S30 = 0.5, K = 46;
const iso = (x, y, z) => [(x - z) * C30 * K, -y * K + (x + z) * S30 * K];
const pt = (p) => p.map((v) => v.toFixed(1)).join(",");

function IsoBox({ at, size, accent }) {
  const [cx, cy, cz] = at, [w, h, d] = size;
  const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const top = [iso(x0, y1, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x0, y1, z1)];
  const right = [iso(x1, y0, z0), iso(x1, y1, z0), iso(x1, y1, z1), iso(x1, y0, z1)];
  const front = [iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)];
  return (
    <g>
      {[top, right, front].map((f, i) => <polygon key={i} className="bp bp-fill" points={f.map(pt).join(" ")} />)}
      {accent && <line className="bp bp-accent" x1={iso(x0 + w * 0.25, cy + h * 0.1, z1)[0]} y1={iso(x0 + w * 0.25, cy + h * 0.1, z1)[1]} x2={iso(x1 - w * 0.25, cy + h * 0.1, z1)[0]} y2={iso(x1 - w * 0.25, cy + h * 0.1, z1)[1]} />}
    </g>
  );
}

function IsoCyl({ at, r, h }) {
  const [cx, cy, cz] = at;
  const [tx, ty] = iso(cx, cy + h / 2, cz), [bx, by] = iso(cx, cy - h / 2, cz);
  const rx = r * Math.SQRT2 * C30 * K, ry = r * Math.SQRT2 * S30 * K;
  return (
    <g>
      <path className="bp bp-fill" d={`M${tx - rx} ${ty} L${bx - rx} ${by} A${rx} ${ry} 0 0 0 ${bx + rx} ${by} L${tx + rx} ${ty} Z`} />
      <ellipse className="bp bp-fill" cx={tx} cy={ty} rx={rx} ry={ry} />
      <path className="bp" d={`M${bx - rx} ${(by + ty) / 2 + 2} A${rx} ${ry} 0 0 0 ${bx + rx} ${(by + ty) / 2 + 2}`} />
    </g>
  );
}

const BUILD = {
  mobile: [
    { kind: "box", at: [2.0, -0.15, -1.0], cyl: [0.5, 0.9] },
    { kind: "box", at: [0.4, 0, 0], size: [0.9, 1.2, 0.8] },
    { kind: "box", at: [-1.7, 0.2, 0.9], size: [0.95, 1.85, 0.12], accent: true },
  ],
  web: [
    { kind: "box", at: [2.1, -0.15, -1.1], cyl: [0.5, 0.9] },
    { kind: "box", at: [0.6, 0, -0.1], size: [0.9, 1.2, 0.8] },
    { kind: "box", at: [-1.6, 0.35, 0.9], size: [2.0, 1.3, 0.1], accent: true },
  ],
  erp: [
    { at: [0, 1.55, -0.9], size: [1.9, 1.15, 0.08], accent: true },
    ...[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return { at: [Math.cos(a) * 2.0, -0.35, Math.sin(a) * 1.6], size: [0.62, 0.32, 0.62], accent: true };
    }),
    { at: [0, -0.2, 0], cyl: [0.55, 0.8] },
  ],
  ai: [
    { at: [0.3, -0.3, -2.0], size: [0.7, 0.9, 0.05] },
    { at: [1.9, -0.1, -0.6], cyl: [0.5, 0.7] },
    { at: [0, 0.5, 0], brain: 0.55 },
    { at: [-1.9, 0.4, 0.9], size: [1.4, 0.9, 0.07], accent: true },
  ],
};
const LINKS = { mobile: [[2, 1], [1, 0]], web: [[2, 1], [1, 0]], erp: [[0, 7], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7]], ai: [[3, 2], [2, 1], [0, 1]] };

export function BuildBlueprint({ type }) {
  const parts = BUILD[type];
  const order = parts.map((p, i) => ({ p, i })).sort((a, b) => a.p.at[0] + a.p.at[2] - (b.p.at[0] + b.p.at[2]));
  const labels = MODEL_PARTS[type];
  return (
    <svg viewBox="-190 -150 380 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {LINKS[type].map(([a, b], i) => {
        const [x1, y1] = iso(...parts[a].at), [x2, y2] = iso(...parts[b].at);
        return <line key={i} className="bp bp-accent" x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      {order.map(({ p, i }) =>
        p.cyl ? <IsoCyl key={i} at={p.at} r={p.cyl[0]} h={p.cyl[1]} /> :
        p.brain ? (
          <g key={i}>
            <circle className="bp bp-fill bp-accent" cx={iso(...p.at)[0]} cy={iso(...p.at)[1]} r={p.brain * K * 0.9} />
            <path className="bp bp-accent" d={`M${iso(...p.at)[0] - 18} ${iso(...p.at)[1]} l12 -12 l12 24 l12 -12`} />
          </g>
        ) : <IsoBox key={i} at={p.at} size={p.size} accent={p.accent} />
      )}
      <text className="bp-text" x="-180" y="140">{labels.join(" · ")}</text>
    </svg>
  );
}

/* ---------- Work: the exploded screen, drawn flat ---------- */
const SCREEN = {
  phone: { x0: 150, y0: 205, W: 176, H: 366, view: "0 0 560 640" },
  laptop: { x0: 70, y0: 250, W: 330, H: 206, view: "0 0 560 560" },
};
const DX = 40, DY = -28, SKEW = 0.16;
/** Where (u, v) on layer `depth` lands in the blueprint, in viewBox units. */
function screenPoint(dev, depth, u, v) {
  const s = SCREEN[dev];
  return [s.x0 + u * s.W + depth * DX, s.y0 + v * s.H + u * s.W * SKEW + depth * DY];
}
/** Pin position as a percentage of the blueprint box, so the page can place real buttons over it. */
export function blueprintPinPos(project, pin) {
  const dev = project.device, s = SCREEN[dev];
  const [, , vw, vh] = s.view.split(" ").map(Number);
  const [x, y] = screenPoint(dev, project.layers[pin.layerIndex].depth, pin.x, pin.y);
  return { left: (x / vw) * 100, top: (y / vh) * 100 };
}
export const blueprintAspect = (device) => {
  const [, , vw, vh] = SCREEN[device].view.split(" ").map(Number);
  return `${vw} / ${vh}`;
};

export function ScreenBlueprint({ project, activeLayer }) {
  const dev = project.device;
  const quad = (depth, [x, y, w, h]) =>
    [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([u, v]) => screenPoint(dev, depth, u, v));
  return (
    <svg viewBox={SCREEN[dev].view} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {dev === "phone" ? (
        <polygon className="bp bp-fill" points={quad(0, [-0.06, -0.05, 1.12, 1.1]).map(pt).join(" ")} />
      ) : (
        <>
          <polygon className="bp bp-fill" points={quad(0, [-0.04, -0.05, 1.08, 1.1]).map(pt).join(" ")} />
          <polygon className="bp bp-fill" points={[screenPoint(dev, 0, -0.08, 1.05), screenPoint(dev, 0, 1.08, 1.05), screenPoint(dev, -1.4, 1.2, 1.05), screenPoint(dev, -1.4, -0.2, 1.05)].map(pt).join(" ")} />
        </>
      )}
      {project.layers.map((L, i) => {
        if (!L.depth) return <polygon key={i} className="bp bp-fill" points={quad(0, [0, 0, 1, 1]).map(pt).join(" ")} />;
        const base = quad(0, L.rect), top = quad(L.depth, L.rect);
        return (
          <g key={i}>
            {base.map((b, j) => <line key={j} className="bp bp-dash" x1={b[0]} y1={b[1]} x2={top[j][0]} y2={top[j][1]} />)}
            <polygon className={`bp bp-fill ${activeLayer === i ? "bp-accent" : ""}`} points={top.map(pt).join(" ")} />
            <text className="bp-text" x={top[0][0] + 6} y={top[0][1] + 15} transform={`rotate(${Math.atan(SKEW) * 57.3} ${top[0][0]} ${top[0][1]})`}>{L.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- About: the drawing table ---------- */
export function TableBlueprint({ milestones }) {
  const n = milestones.length;
  const pts = milestones.map((_, i) => [70 + i * ((560 - 140) / (n - 1)), i % 2 ? 150 : 110]);
  return (
    <svg viewBox="0 0 560 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {/* the sheet, in perspective */}
      <polygon className="bp" points="30,200 530,200 470,60 90,60" style={{ stroke: "var(--line-strong)" }} />
      {Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return <line key={`v${i}`} className="bp" style={{ stroke: "var(--line)" }} x1={30 + t * 500} y1="200" x2={90 + t * 380} y2="60" />;
      })}
      {Array.from({ length: 5 }, (_, i) => {
        const t = (i + 1) / 6, y = 200 - t * 140, x0 = 30 + t * 60, x1 = 530 - t * 60;
        return <line key={`h${i}`} className="bp" style={{ stroke: "var(--line)" }} x1={x0} y1={y} x2={x1} y2={y} />;
      })}
      <polyline className="bp bp-accent" strokeDasharray="5 5" points={pts.map((p) => p.join(",")).join(" ")} />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <line className="bp" x1={x} y1={y} x2={x} y2={y - 46} />
          <circle cx={x} cy={y - 52} r="10" fill="var(--accent)" />
          <text x={x} y={y - 48.5} textAnchor="middle" fill="#fff" style={{ font: "600 10px var(--mono)" }}>{i + 1}</text>
          <text className="bp-text" x={x} y={y + 18} textAnchor="middle">{milestones[i]}</text>
        </g>
      ))}
    </svg>
  );
}
