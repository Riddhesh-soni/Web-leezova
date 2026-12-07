/* Line-drawing helpers for the Workbench scenes: thin ink lines, flat paper fills, no lighting. */
import * as THREE from "three";

export { THREE };
export const INK = 0x17152b;
export const ACCENT = 0x5442d6;
export const TEAL = 0x0b7a6d;
export const MUTED = 0x9a97a8;
export const PAPER = 0xffffff;

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b) => clamp01((v - a) / (b - a));
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t, s = 1.4) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);

const lowEnd = () => (navigator.deviceMemory && navigator.deviceMemory <= 4) || (navigator.hardwareConcurrency || 8) <= 4;

/** Transparent renderer (the graph paper shows through), DPR capped at 1.5. Null without WebGL. */
export function makeRenderer(canvas, width, height) {
  try {
    const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !lowEnd(), powerPreference: "default" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    r.setClearColor(0x000000, 0);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.setSize(width, height, false);
    return r;
  } catch {
    return null;
  }
}

export const lineMat = (color = INK, opacity = 1) =>
  new THREE.LineBasicMaterial({ color, transparent: true, opacity });

export const dashMat = (color = MUTED, opacity = 1, dashSize = 0.08, gapSize = 0.07) =>
  new THREE.LineDashedMaterial({ color, transparent: true, opacity, dashSize, gapSize });

/** A flat paper fill that hides the lines behind it, like a hidden-line drawing. */
export const fillMat = (color = PAPER, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  });

/** Outlined solid: paper fill + edge lines. */
export function wire(geometry, { color = INK, fill = PAPER, fillOpacity = 1, threshold = 20 } = {}) {
  const g = new THREE.Group();
  if (fill !== null) g.add(new THREE.Mesh(geometry, fillMat(fill, fillOpacity)));
  g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, threshold), lineMat(color)));
  return g;
}

export const wireBox = (w, h, d, o) => wire(new THREE.BoxGeometry(w, h, d), o);

/** Cylinder drawn as two rims plus four silhouette lines. */
export function wireCylinder(r, h, o = {}) {
  const g = wire(new THREE.CylinderGeometry(r, r, h, 40, 1), { ...o, threshold: 30 });
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    pts.push(Math.cos(a) * r, -h / 2, Math.sin(a) * r, Math.cos(a) * r, h / 2, Math.sin(a) * r);
  }
  g.add(segments(pts, o.color ?? INK));
  return g;
}

/** LineSegments from a flat [x,y,z, x,y,z, …] array. */
export function segments(points, color = INK, opacity = 1) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return new THREE.LineSegments(geo, lineMat(color, opacity));
}

/** Closed outline of a rounded rectangle in the XY plane. */
export function roundRectLine(w, h, r, color = INK, z = 0) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  const pts = s.getPoints(10).map((p) => new THREE.Vector3(p.x, p.y, z));
  return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat(color));
}

export function roundRectFill(w, h, r, color = PAPER, opacity = 1) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return new THREE.Mesh(new THREE.ShapeGeometry(s, 10), fillMat(color, opacity));
}

/** Set opacity on every material under `obj` (materials keep their own base opacity in userData). */
export function setOpacity(obj, k) {
  obj.traverse((o) => {
    if (!o.material) return;
    const m = o.material;
    if (m.userData.base === undefined) m.userData.base = m.opacity;
    m.opacity = m.userData.base * k;
    m.visible = k > 0.002;
  });
}

/** Dispose every geometry, material and texture under `root`. */
export function disposeTree(root) {
  root.traverse((o) => {
    o.geometry?.dispose();
    const mats = o.material ? [].concat(o.material) : [];
    for (const m of mats) {
      for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose();
      m.dispose();
    }
  });
}

/** Project a world point to CSS pixels inside a canvas of size w×h. */
const v = new THREE.Vector3();
export function toScreen(point, camera, w, h) {
  v.copy(point).project(camera);
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, behind: v.z > 1 };
}
