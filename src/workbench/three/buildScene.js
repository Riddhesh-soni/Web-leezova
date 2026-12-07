/**
 * Solutions page — "the build assembles itself".
 * A line-drawn isometric model of the chosen product type. On a new selection the current
 * pieces break apart and fade, the new set snaps together (~700ms), then the connection
 * lines draw in. Scrolling through the section turns the model a few degrees and widens the
 * exploded-view spacing a little. Gentle idle float only.
 *
 * props: { type: "mobile" | "web" | "erp" | "ai" }
 */
import {
  THREE, INK, ACCENT, makeRenderer, wire, wireBox, wireCylinder, segments, lineMat,
  roundRectLine, roundRectFill, setOpacity, disposeTree, easeOut, easeOutBack, clamp01, lerp,
} from "./kit";

/* ---------- pieces ---------- */
function phone() {
  const g = new THREE.Group();
  g.add(wireBox(0.95, 1.85, 0.12));
  const screen = roundRectLine(0.78, 1.5, 0.06, INK, 0.062);
  g.add(screen);
  const lines = [];
  for (let i = 0; i < 4; i++) lines.push(-0.28, 0.5 - i * 0.22, 0.063, 0.2 - (i % 2) * 0.15, 0.5 - i * 0.22, 0.063);
  g.add(segments(lines, ACCENT));
  return g;
}
function browser() {
  const g = new THREE.Group();
  g.add(wireBox(2.0, 1.3, 0.1));
  g.add(segments([-1, 0.45, 0.051, 1, 0.45, 0.051], INK));
  const dots = [];
  for (let i = 0; i < 3; i++) dots.push(-0.9 + i * 0.12, 0.55, 0.051, -0.86 + i * 0.12, 0.55, 0.051);
  g.add(segments(dots, INK));
  const ui = [-0.8, 0.2, 0.052, 0.2, 0.2, 0.052, -0.8, 0, 0.052, 0.5, 0, 0.052, -0.8, -0.2, 0.052, 0, -0.2, 0.052];
  g.add(segments(ui, ACCENT));
  return g;
}
function dashboard() {
  const g = new THREE.Group();
  g.add(wireBox(1.9, 1.15, 0.08));
  const bars = [];
  for (let i = 0; i < 6; i++) {
    const x = -0.7 + i * 0.22, hgt = 0.15 + ((i * 37) % 5) * 0.09;
    bars.push(x, -0.4, 0.041, x, -0.4 + hgt, 0.041);
  }
  g.add(segments(bars, ACCENT));
  g.add(segments([-0.8, 0.38, 0.041, 0.8, 0.38, 0.041], INK));
  return g;
}
function server() {
  const g = new THREE.Group();
  g.add(wireBox(0.9, 1.2, 0.8));
  const rack = [];
  for (let i = 1; i < 4; i++) rack.push(-0.45, -0.6 + i * 0.3, 0.401, 0.45, -0.6 + i * 0.3, 0.401);
  for (let i = 0; i < 4; i++) rack.push(0.25, -0.45 + i * 0.3, 0.402, 0.33, -0.45 + i * 0.3, 0.402);
  g.add(segments(rack, INK));
  return g;
}
function database(r = 0.5, h = 0.9) {
  const g = wireCylinder(r, h);
  const rings = [];
  for (const y of [-h / 6, h / 6]) {
    for (let i = 0; i < 40; i++) {
      const a0 = (i / 40) * Math.PI * 2, a1 = ((i + 1) / 40) * Math.PI * 2;
      rings.push(Math.cos(a0) * r, y, Math.sin(a0) * r, Math.cos(a1) * r, y, Math.sin(a1) * r);
    }
  }
  g.add(segments(rings, INK));
  return g;
}
function moduleBlock() {
  const g = wireBox(0.62, 0.32, 0.62);
  g.add(segments([-0.18, 0.161, 0, 0.18, 0.161, 0], ACCENT));
  return g;
}
function brain() {
  return wire(new THREE.IcosahedronGeometry(0.55, 1), { color: ACCENT, threshold: 1 });
}
function vectorStore() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const disc = wireCylinder(0.5, 0.18);
    disc.position.y = -0.26 + i * 0.26;
    g.add(disc);
  }
  return g;
}
function dataSource() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const sheet = new THREE.Group();
    sheet.add(roundRectFill(0.7, 0.9, 0.03), roundRectLine(0.7, 0.9, 0.03));
    const l = [];
    for (let j = 0; j < 4; j++) l.push(-0.22, 0.25 - j * 0.15, 0.002, 0.2 - (j % 2) * 0.12, 0.25 - j * 0.15, 0.002);
    sheet.add(segments(l, INK, 0.6));
    sheet.position.set(i * 0.1, i * 0.08, -i * 0.12);
    g.add(sheet);
  }
  return g;
}

/* ---------- layouts per product type: pieces + connections ---------- */
const LAYOUTS = {
  mobile: () => ({
    pieces: [
      { make: phone, at: [-1.7, 0.2, 0.9] },
      { make: server, at: [0.4, 0, 0] },
      { make: () => database(), at: [2.0, -0.15, -1.0] },
    ],
    links: [[0, 1], [1, 2]],
  }),
  web: () => ({
    pieces: [
      { make: browser, at: [-1.6, 0.35, 0.9] },
      { make: server, at: [0.6, 0, -0.1] },
      { make: () => database(), at: [2.1, -0.15, -1.1] },
    ],
    links: [[0, 1], [1, 2]],
  }),
  erp: () => {
    const pieces = [
      { make: () => database(0.55, 0.8), at: [0, -0.2, 0] },
      { make: dashboard, at: [0, 1.55, -0.9] },
    ];
    const links = [[1, 0]];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      pieces.push({ make: moduleBlock, at: [Math.cos(a) * 2.0, -0.35, Math.sin(a) * 1.6] });
      links.push([pieces.length - 1, 0]);
    }
    return { pieces, links };
  },
  ai: () => ({
    pieces: [
      { make: browser, at: [-1.9, 0.4, 0.9], scale: 0.7 },
      { make: brain, at: [0, 0.5, 0] },
      { make: vectorStore, at: [1.9, -0.1, -0.6] },
      { make: dataSource, at: [0.3, -0.3, -2.0] },
    ],
    links: [[0, 1], [1, 2], [3, 2]],
  }),
};

function buildSet(type) {
  const { pieces, links } = LAYOUTS[type]();
  const group = new THREE.Group();
  const centroid = new THREE.Vector3();
  pieces.forEach((p) => centroid.add(new THREE.Vector3(...p.at)));
  centroid.divideScalar(pieces.length);
  const objs = pieces.map((p, i) => {
    const o = p.make();
    if (p.scale) o.scale.setScalar(p.scale);
    const home = new THREE.Vector3(...p.at);
    // where it flies to (and from): outward from the centre, a little up
    const away = home.clone().sub(centroid).normalize().multiplyScalar(2.2).add(new THREE.Vector3(0, 0.8 + (i % 3) * 0.3, 0));
    o.position.copy(home);
    group.add(o);
    return { o, home, away, phase: i * 1.3 };
  });
  const linkGeo = new THREE.BufferGeometry();
  linkGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(links.length * 6), 3));
  const linkLines = new THREE.LineSegments(linkGeo, lineMat(ACCENT));
  group.add(linkLines);
  return { group, objs, links, linkLines, centroid, born: null, delay: 0, dying: 0 };
}

export function createScene({ canvas, width, height, props }) {
  const renderer = makeRenderer(canvas, width, height);
  if (!renderer) return null;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const pivot = new THREE.Group();
  scene.add(pivot);
  // isometric view
  camera.position.set(8, 6.5, 8);
  camera.lookAt(0, 0, 0);

  const ASSEMBLE = 700, BREAK = 380, LINK = 420;
  let current = null;
  const leaving = [];
  let now = 0;

  function setType(type) {
    if (current?.type === type) return;
    if (current) {
      current.dying = now;
      leaving.push(current);
    }
    current = buildSet(type);
    current.type = type;
    current.delay = leaving.length ? BREAK * 0.55 : 0;
    pivot.add(current.group);
    setOpacity(current.group, 0);
  }
  setType(props.type);

  function resize(w, h) {
    renderer.setSize(w, h, false);
    const view = 3.4;
    const a = w / h;
    camera.left = -view * a;
    camera.right = view * a;
    camera.top = view;
    camera.bottom = -view;
    camera.updateProjectionMatrix();
  }
  resize(width, height);

  const a = new THREE.Vector3(), b = new THREE.Vector3();

  function pose(set, k, spread, t) {
    // k: 1 = assembled, 0 = scattered
    set.objs.forEach(({ o, home, away, phase }) => {
      o.position.copy(home).addScaledVector(away, 1 - k);
      // exploded view: layers separate a little more as you scroll
      o.position.x += (home.x - set.centroid.x) * spread;
      o.position.z += (home.z - set.centroid.z) * spread;
      o.position.y += (home.y - set.centroid.y) * spread * 1.6 + Math.sin(t * 0.9 + phase) * 0.04;
    });
  }

  function drawLinks(set, k) {
    const pos = set.linkLines.geometry.attributes.position;
    set.links.forEach(([i, j], n) => {
      a.copy(set.objs[i].o.position);
      b.copy(set.objs[j].o.position);
      b.lerp(a, 1 - k);
      pos.setXYZ(n * 2, a.x, a.y, a.z);
      pos.setXYZ(n * 2 + 1, b.x, b.y, b.z);
    });
    pos.needsUpdate = true;
    setOpacity(set.linkLines, k > 0 ? 1 : 0);
  }

  return {
    update(next) {
      setType(next.type);
    },
    frame(time, dt, progress) {
      now = time;
      const t = time / 1000;
      const spread = clamp01(progress) * 0.22;
      pivot.rotation.y = lerp(-0.07, 0.07, clamp01(progress));

      if (current) {
        if (current.born == null) current.born = now + current.delay;
        const e = clamp01((now - current.born) / ASSEMBLE);
        const k = easeOutBack(e, 1.2);
        pose(current, Math.min(1.05, k), spread, t);
        setOpacity(current.group, easeOut(clamp01(e * 1.6)));
        drawLinks(current, easeOut(clamp01((now - current.born - ASSEMBLE * 0.8) / LINK)));
      }
      for (let i = leaving.length - 1; i >= 0; i--) {
        const s = leaving[i];
        const e = clamp01((now - s.dying) / BREAK);
        pose(s, 1 - easeOut(e), spread, t);
        setOpacity(s.group, 1 - e);
        drawLinks(s, 1 - e);
        if (e >= 1) {
          pivot.remove(s.group);
          disposeTree(s.group);
          leaving.splice(i, 1);
        }
      }
      renderer.render(scene, camera);
    },
    resize,
    dispose() {
      disposeTree(scene);
      renderer.dispose();
    },
  };
}
