import * as THREE from "three";

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const smooth = (v) => v * v * (3 - 2 * v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = (v, a, b) => clamp01((v - a) / (b - a));
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const easeInQuad = (t) => t * t;

// Light theme: saturated mid-tones that read as ink and accents on paper
export const PALETTE = {
  ink: "#17152b",
  night: "#efebe1",
  teal: "#0b8a7a",
  violet: "#5442d6",
  coral: "#d9573f",
  sun: "#c98a12",
  sky: "#2a7bbf",
  mint: "#1f9a62",
  rose: "#c2417f",
  cream: "#17152b",
};

export const col = (hex) => new THREE.Color(hex);

/** WebGL can be missing (old devices, blocked GPUs). Callers fall back to plain content. */
export function createRenderer(canvas) {
  try {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NeutralToneMapping; // keeps whites white on paper
    r.toneMappingExposure = 1.0;
    r.setClearColor(0x000000, 0);
    return r;
  } catch {
    return null;
  }
}

export function roundRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A rounded, bevelled tile in the XY plane, `depth` thick, centred on z = 0. */
export function roundedTile(w, h, depth, r, bevel = Math.min(0.03, depth * 0.3)) {
  const g = new THREE.ExtrudeGeometry(roundRectShape(w - bevel * 2, h - bevel * 2, Math.max(0.002, r - bevel)), {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  g.computeVertexNormals();
  return g;
}

/** Hexagonal prism, pointy sides left/right, in the XY plane. */
export function hexPrism(radius, depth, round = 0.06) {
  const s = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i;
    const x = Math.cos(a) * (radius - round * 2), y = Math.sin(a) * (radius - round * 2);
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth: depth - round * 2, bevelEnabled: true, bevelThickness: round, bevelSize: round * 1.6, bevelSegments: 4,
  });
  g.translate(0, 0, -(depth - round * 2) / 2);
  g.computeVertexNormals();
  return g;
}

export function canvasTexture(renderer, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return { canvas, ctx: canvas.getContext("2d"), tex };
}

/** Rounded rect path that works on browsers without ctx.roundRect. */
export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Draws a 24×24 simple-icons path at (x, y) with the given size. */
export function drawIconPath(c, path, x, y, size, color) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.fillStyle = color;
  c.fill(new Path2D(path));
  c.restore();
}

export function radialSprite(stops, size = 256) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d");
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, color]) => g.addColorStop(o, color));
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Resolves when the display fonts are usable in canvas, or after `timeout` ms. */
export function fontsReady(timeout = 3000) {
  const loads = [
    '700 80px "Bricolage Grotesque"',
    '800 80px "Bricolage Grotesque"',
    '600 40px "Plus Jakarta Sans"',
    '500 30px "JetBrains Mono"',
    '600 40px "JetBrains Mono"',
  ].map((f) => document.fonts.load(f).catch(() => {}));
  return Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, timeout))]);
}

export function disposeScene(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value?.isTexture) u.value.dispose();
      m.dispose();
    }
  });
}
