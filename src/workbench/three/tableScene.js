/**
 * About page — "the drawing table".
 * A large sheet of graph paper seen in perspective behind the story. Scrolling glides the
 * camera along it; the five milestones are pins on the paper that rise with a small label
 * as their chapter is reached. Deliberately quiet: atmosphere, not a show.
 *
 * props: { count: number, reached: number, onLabels(pts) }
 */
import { THREE, INK, ACCENT, makeRenderer, segments, lineMat, dashMat, setOpacity, disposeTree, toScreen, clamp01, lerp, easeInOut } from "./kit";

const PAPER = 0xf7f5ef;
const STEP = 6.5;

export function createScene({ canvas, width, height, props }) {
  const renderer = makeRenderer(canvas, width, height);
  if (!renderer) return null;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(PAPER, 6, 26);
  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);

  let state = { ...props };
  const n = state.count;
  const zEnd = -(n - 1) * STEP - 4;

  // the paper: minor and major grid lines
  const minor = [], major = [];
  for (let x = -10; x <= 10; x += 0.5) (Math.abs(x % 2.5) < 1e-6 ? major : minor).push(x, 0, 8, x, 0, zEnd - 14);
  for (let z = 8; z >= zEnd - 14; z -= 0.5) (Math.abs(z % 2.5) < 1e-6 ? major : minor).push(-10, 0, z, 10, 0, z);
  const minorLines = segments(minor, INK, 0.06);
  const majorLines = segments(major, INK, 0.13);
  minorLines.material.fog = majorLines.material.fog = true;
  scene.add(minorLines, majorLines);

  // the milestones
  const ring = (r, color, opacity = 1) => {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat(color, opacity));
  };
  const spots = Array.from({ length: n }, (_, i) => new THREE.Vector3(i % 2 ? -1.5 : -2.6, 0, -i * STEP - 4));
  const pins = spots.map((at) => {
    const g = new THREE.Group();
    g.position.copy(at);
    const base = ring(0.32, INK, 0.5);
    const stem = segments([0, 0, 0, 0, 1, 0], INK, 0.8);
    const head = ring(0.11, ACCENT);
    head.rotation.x = Math.PI / 2;
    g.add(base, stem, head);
    scene.add(g);
    return { g, stem, head, rise: 0 };
  });
  // a dashed route across the paper, joining the milestones
  const routePts = spots.flatMap((p, i) => (i ? [spots[i - 1].x, 0.002, spots[i - 1].z, p.x, 0.002, p.z] : []));
  const routeGeo = new THREE.BufferGeometry();
  routeGeo.setAttribute("position", new THREE.Float32BufferAttribute(routePts, 3));
  const route = new THREE.LineSegments(routeGeo, dashMat(ACCENT, 0.6, 0.18, 0.14));
  route.computeLineDistances();
  scene.add(route);

  let w = width, h = height;
  const tmp = new THREE.Vector3();

  return {
    update(next) {
      state = { ...state, ...next };
    },
    frame(time, dt, progress) {
      const p = easeInOut(clamp01(progress));
      const z = lerp(6, zEnd + 6, p);
      camera.position.set(0.6, 3.1, z);
      camera.lookAt(-0.6, 0, z - 7);

      pins.forEach((pin, i) => {
        const target = i < state.reached ? 1 : 0;
        pin.rise += (target - pin.rise) * Math.min(1, dt * 5);
        const hgt = 0.05 + pin.rise * 1.15;
        pin.stem.scale.y = hgt;
        pin.head.position.y = hgt;
        setOpacity(pin.head, 0.25 + pin.rise * 0.75);
      });
      route.geometry.setDrawRange(0, Math.max(0, (state.reached - 1) * 2));

      renderer.render(scene, camera);

      if (state.onLabels) {
        state.onLabels(pins.map((pin) => {
          tmp.set(0, pin.head.position.y, 0).add(pin.g.position);
          const s = toScreen(tmp, camera, w, h);
          return { ...s, rise: pin.rise };
        }));
      }
    },
    resize(nw, nh) {
      w = nw;
      h = nh;
      renderer.setSize(nw, nh, false);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
    },
    dispose() {
      disposeTree(scene);
      renderer.dispose();
    },
  };
}
