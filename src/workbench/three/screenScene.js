/**
 * Work page — "the exploded screen".
 * A line-drawn phone or laptop whose screen separates into layers along the depth axis as the
 * pinned section scrolls, with dashed guide lines between layers. Pins are projected to screen
 * space every frame and handed to the page (props.onPins), which positions real <button>s.
 *
 * props: { projects: [{ slug, device, layers, pins }], activePin: number|null, onPins(index, pts) }
 */
import {
  THREE, INK, ACCENT, MUTED, makeRenderer, lineMat, dashMat, fillMat, segments,
  roundRectLine, roundRectFill, setOpacity, disposeTree, toScreen, lerp,
} from "./kit";
import { workTimeline } from "../workTimeline";

const DEVICES = {
  phone: { sw: 1.0, sh: 2.08, spacing: 0.34, scale: 1 },
  laptop: { sw: 2.3, sh: 1.44, spacing: 0.3, scale: 0.92 },
};
const TEX_W = 512;

/** Draws one layer onto a transparent canvas: the real slice, or a labelled wireframe placeholder. */
function layerTexture(layer, dev, isBase, renderer) {
  const w = TEX_W, h = Math.round((TEX_W * dev.sh) / dev.sw);
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  if (layer.src) {
    const img = new Image();
    img.onload = () => {
      c.clearRect(0, 0, w, h);
      c.drawImage(img, 0, 0, w, h);
      tex.needsUpdate = true;
    };
    img.src = layer.src;
    return tex;
  }

  const [rx, ry, rw, rh] = layer.rect;
  const x = rx * w, y = ry * h, ww = rw * w, hh = rh * h;
  c.lineWidth = 2;
  c.strokeStyle = "#17152b";
  c.font = "500 17px 'JetBrains Mono', ui-monospace, monospace";
  if (isBase) {
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(23,21,43,0.08)";
    c.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) { c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke(); }
    for (let gy = 0; gy < h; gy += 32) { c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke(); }
    c.fillStyle = "#9a97a8";
    c.fillText("placeholder screen", 18, h / 2);
  } else {
    c.fillStyle = "rgba(255,255,255,0.96)";
    c.beginPath();
    c.roundRect(x + 2, y + 2, ww - 4, hh - 4, 10);
    c.fill();
    c.stroke();
    // wireframe "image" cross and text lines, like a sketch of the real UI
    c.strokeStyle = "rgba(23,21,43,0.18)";
    c.lineWidth = 1.5;
    if (hh > 120) {
      c.beginPath();
      c.moveTo(x + 14, y + 14); c.lineTo(x + ww - 14, y + hh - 44);
      c.moveTo(x + ww - 14, y + 14); c.lineTo(x + 14, y + hh - 44);
      c.stroke();
    }
    c.fillStyle = "rgba(23,21,43,0.12)";
    c.fillRect(x + 16, y + hh - 30, Math.min(ww * 0.55, 180), 8);
    c.fillStyle = "#5442d6";
    c.fillText(layer.label, x + 16, y + Math.min(hh - 40, 30));
  }
  tex.needsUpdate = true;
  return tex;
}

function buildDevice(project, renderer) {
  const dev = DEVICES[project.device] || DEVICES.phone;
  const { sw, sh } = dev;
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  root.scale.setScalar(dev.scale);

  if (project.device === "laptop") {
    const lw = sw + 0.16, lh = sh + 0.16;
    const lid = roundRectFill(lw, lh, 0.06);
    lid.position.z = -0.012;
    body.add(lid, roundRectLine(lw, lh, 0.06, INK, 0), roundRectLine(lw, lh, 0.06, INK, -0.05));
    // the base deck, folded toward the viewer from the hinge
    const deck = new THREE.Group();
    deck.position.set(0, -lh / 2, 0);
    deck.rotation.x = -Math.PI / 2 + 0.12;
    const dw = lw + 0.2, dd = 1.45;
    const deckFill = new THREE.Mesh(new THREE.PlaneGeometry(dw, dd), fillMat());
    deckFill.position.y = -dd / 2;
    deck.add(deckFill);
    const o = [];
    const rect = (x0, y0, x1, y1) => o.push(x0, y0, 0, x1, y0, 0, x1, y0, 0, x1, y1, 0, x1, y1, 0, x0, y1, 0, x0, y1, 0, x0, y0, 0);
    rect(-dw / 2, 0, dw / 2, -dd);
    rect(-dw / 2 + 0.16, -0.14, dw / 2 - 0.16, -0.78); // keyboard
    rect(-0.36, -0.9, 0.36, -1.3); // trackpad
    deck.add(segments(o, INK));
    body.add(deck);
  } else {
    const bw = sw + 0.12, bh = sh + 0.22;
    const fill = roundRectFill(bw, bh, 0.15);
    fill.position.z = -0.012;
    body.add(fill, roundRectLine(bw, bh, 0.15, INK, 0), roundRectLine(bw, bh, 0.15, INK, -0.1));
    const edges = [];
    for (const [x, y] of [[-bw / 2, 0.5], [bw / 2, 0.5], [-bw / 2, -0.5], [bw / 2, -0.5]]) edges.push(x, y, 0, x, y, -0.1);
    body.add(segments(edges, INK));
    body.add(roundRectLine(0.26, 0.05, 0.025, INK, 0.001).translateY(bh / 2 - 0.07)); // speaker
  }

  const layers = project.layers.map((layer, i) => {
    const tex = layerTexture(layer, dev, i === 0, renderer);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: i === 0, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), mat);
    mesh.renderOrder = i;
    const g = new THREE.Group();
    g.add(mesh);
    // outline of the layer's content area, drawn in accent when its pin is open
    const [rx, ry, rw, rh] = layer.rect;
    const cx = (rx + rw / 2 - 0.5) * sw, cy = (0.5 - ry - rh / 2) * sh;
    const outline = roundRectLine(rw * sw, rh * sh, 0.02, MUTED, 0.002);
    outline.position.set(cx, cy, 0);
    g.add(outline);
    root.add(g);
    return { g, outline, depth: layer.depth, rect: layer.rect, corners: [
      [(rx - 0.5) * sw, (0.5 - ry) * sh], [(rx + rw - 0.5) * sw, (0.5 - ry) * sh],
      [(rx + rw - 0.5) * sw, (0.5 - ry - rh) * sh], [(rx - 0.5) * sw, (0.5 - ry - rh) * sh],
    ] };
  });

  // dashed guides from every layer's corners back to the screen
  const guideCount = layers.filter((l) => l.depth > 0).length * 4;
  const guideGeo = new THREE.BufferGeometry();
  guideGeo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(guideCount * 6), 3));
  const guides = new THREE.LineSegments(guideGeo, dashMat(MUTED, 1, 0.05, 0.045));
  root.add(guides);

  return { root, body, layers, guides, dev, pins: project.pins };
}

export function createScene({ canvas, width, height, props }) {
  const renderer = makeRenderer(canvas, width, height);
  if (!renderer) return null;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 50);
  camera.position.set(0, 0.15, 6.4);
  camera.lookAt(0, 0, 0);

  let state = { ...props };
  const devices = state.projects.map((p) => {
    const d = buildDevice(p, renderer);
    d.root.visible = false;
    scene.add(d.root);
    return d;
  });
  let w = width, h = height;
  const tmp = new THREE.Vector3();

  function frame(time, dt, progress) {
    const tl = workTimeline(progress, devices.length);
    devices.forEach((d, i) => (d.root.visible = i === tl.index));
    const d = devices[tl.index];
    const t = time / 1000;

    // pose: three-quarter view, opening further as it explodes; a gentle idle float
    d.root.rotation.y = -0.38 - tl.explode * 0.32 + tl.turn * (Math.PI / 2);
    d.root.rotation.x = 0.1 + tl.explode * 0.06;
    d.root.position.y = Math.sin(t * 0.8) * 0.03;
    d.root.position.x = tl.explode * 0.25;

    const active = state.activePin != null ? d.pins[state.activePin] : null;
    const pos = d.guides.geometry.attributes.position;
    let k = 0;
    for (const L of d.layers) {
      const z = L.depth * d.dev.spacing * tl.explode + L.depth * 0.004;
      L.g.position.z = z;
      const lit = active && d.layers[active.layerIndex] === L;
      L.outline.material.color.setHex(lit ? ACCENT : MUTED);
      setOpacity(L.outline, L.depth === 0 ? 0 : Math.min(1, tl.explode * 1.4));
      if (L.depth === 0) continue;
      for (const [x, y] of L.corners) {
        pos.setXYZ(k++, x, y, 0.002);
        pos.setXYZ(k++, x, y, z);
      }
    }
    pos.needsUpdate = true;
    d.guides.computeLineDistances();
    setOpacity(d.guides, Math.min(1, tl.explode * 1.6));

    renderer.render(scene, camera);

    // pins → screen space for the page's buttons
    if (state.onPins) {
      d.root.updateMatrixWorld();
      const pts = d.pins.map((pin) => {
        const L = d.layers[pin.layerIndex];
        tmp.set((pin.x - 0.5) * d.dev.sw, (0.5 - pin.y) * d.dev.sh, L.g.position.z + 0.01).applyMatrix4(d.root.matrixWorld);
        return toScreen(tmp, camera, w, h);
      });
      state.onPins(tl.index, pts, tl);
    }
  }

  return {
    update(next) {
      state = { ...state, ...next };
    },
    frame,
    resize(nw, nh) {
      w = nw;
      h = nh;
      renderer.setSize(nw, nh, false);
      camera.aspect = nw / nh;
      // keep the device comfortably in frame on narrower stages
      camera.position.z = lerp(6.4, 8.2, Math.min(1, Math.max(0, (1.1 - nw / nh) / 0.6)));
      camera.updateProjectionMatrix();
    },
    dispose() {
      disposeTree(scene);
      renderer.dispose();
    },
  };
}
