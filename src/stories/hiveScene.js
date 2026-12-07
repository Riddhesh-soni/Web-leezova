import * as THREE from "three";
import {
  PALETTE, col, clamp01, smooth, lerp, range, easeOutCubic,
  createRenderer, hexPrism, canvasTexture, rr, radialSprite, fontsReady, disposeScene,
} from "../lib/three-kit";

/* ======================================================
   THE HIVE — scattered tools tumble in a mess, flip over
   into ERP modules, snap into a honeycomb, light up their
   connections and finally turn into a live dashboard.
   H is driven by the scroll timeline.
   ====================================================== */

const HR = 1.0;      // hex circumradius
const HD = 0.26;     // hex depth
const CHAOS = ["q", "sheet", "paper", "chat", "calc", "faces", "pile"];

export function createHiveScene({ canvas, stage, modules, reduceMotion }) {
  const renderer = createRenderer(canvas);
  if (!renderer) return null;

  const H = { head: 1, order: 0, link: 0, live: 0 };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const CAM_DIST = 14;
  camera.position.set(0, 0.4, CAM_DIST);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(col("#ffffff"), col("#d9d4e6"), 1.6));
  const key = new THREE.DirectionalLight(col("#fff8ec"), 1.4);
  key.position.set(-5, 6, 7);
  const rim = new THREE.DirectionalLight(col(PALETTE.teal), 0.6);
  rim.position.set(5, 2, -5);
  const under = new THREE.DirectionalLight(col(PALETTE.violet), 0.35);
  under.position.set(2, -6, 4);
  scene.add(key, rim, under);

  const world = new THREE.Group();
  scene.add(world);
  const comb = new THREE.Group(); // the honeycomb's frame
  world.add(comb);

  // Glow plate behind the honeycomb: it shows through the seams once modules connect
  const plateMat = new THREE.ShaderMaterial({
    uniforms: { uLink: { value: 0 }, uTime: { value: 0 }, uA: { value: col(PALETTE.teal) }, uB: { value: col(PALETTE.violet) }, uC: { value: col(PALETTE.sun) } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uLink, uTime; uniform vec3 uA, uB, uC;
      varying vec2 vP;
      void main() {
        float r = length(vP);
        float ang = atan(vP.y, vP.x);
        float wave = sin(r * 5.0 - uTime * 4.0) * 0.5 + 0.5;
        vec3 c = mix(uA, uB, sin(ang + uTime * 0.6) * 0.5 + 0.5);
        c = mix(c, uC, pow(wave, 6.0) * 0.6);
        float mask = smoothstep(2.9, 1.6, r);
        float a = uLink * mask * (0.55 + wave * 0.45) * 0.3;
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
  const plate = new THREE.Mesh(new THREE.CircleGeometry(3.0, 64), plateMat);
  plate.position.z = -0.05;
  comb.add(plate);

  const auraMat = new THREE.MeshBasicMaterial({
    map: radialSprite([[0, "rgba(84,66,214,.16)"], [0.45, "rgba(11,138,122,.06)"], [1, "rgba(11,138,122,0)"]]),
    transparent: true, depthWrite: false, opacity: 0, blending: THREE.NormalBlending,
  });
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), auraMat);
  aura.position.z = -0.6;
  comb.add(aura);

  // Hex face geometry with UVs spanning the hexagon's bounding box
  function hexFace(r) {
    const s = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const g = new THREE.ShapeGeometry(s, 1);
    const uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / (2 * r) + 0.5, pos.getY(i) / (2 * r) + 0.5);
    return g;
  }
  const bodyGeo = hexPrism(HR, HD, 0.05);
  const faceGeo = hexFace(HR - 0.07);

  // Slots: core in the middle, six around it (flat-top hexes touch at 30° + k·60°)
  const slot = (i, gap) => {
    if (i === 0) return new THREE.Vector3();
    const a = Math.PI / 6 + ((i - 1) * Math.PI) / 3;
    const d = Math.sqrt(3) * HR * gap;
    return new THREE.Vector3(Math.cos(a) * d, Math.sin(a) * d, 0);
  };

  const rand = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const hexes = modules.map((m, i) => {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: col(i === 0 ? "#5442d6" : "#ffffff"), roughness: 0.55, metalness: 0.05, emissive: col(m.tint), emissiveIntensity: 0.02 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    const front = canvasTexture(renderer, 512, 512);
    const back = canvasTexture(renderer, 512, 512);
    const fMesh = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: front.tex, transparent: true, toneMapped: false }));
    fMesh.position.z = HD / 2 + 0.003;
    const bMesh = new THREE.Mesh(faceGeo, new THREE.MeshBasicMaterial({ map: back.tex, transparent: true, toneMapped: false }));
    bMesh.position.z = -HD / 2 - 0.003;
    bMesh.rotation.y = Math.PI;
    g.add(body, fMesh, bMesh);
    world.add(g);
    // the mess: spread across the right of the screen, each tumbling its own way
    const chaos = new THREE.Vector3((rand() - 0.5) * 5.8, (rand() - 0.5) * 4.4, rand() * -2.2);
    const tumble = new THREE.Euler(rand() * 0.8 - 0.4, Math.PI + rand() * 0.9 - 0.45, rand() * 1.2 - 0.6);
    return {
      m, i, g, body, bodyMat, front, back, chaos, tumble,
      spin: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(0.6),
      t0: i === 0 ? 0.5 : (i - 1) * 0.075,
    };
  });

  /* ---------- faces ---------- */
  const F = {
    d: (w, s) => `${w} ${s}px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif`,
    b: (w, s) => `${w} ${s}px "Plus Jakarta Sans", sans-serif`,
    m: (w, s) => `${w} ${s}px "JetBrains Mono", monospace`,
  };
  function hexClip(c, inset = 0) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i;
      const x = 256 + Math.cos(a) * (256 - inset), y = 256 - Math.sin(a) * (256 - inset);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
  }

  function drawBack(h) {
    const c = h.back.ctx, kind = CHAOS[h.i % CHAOS.length];
    c.clearRect(0, 0, 512, 512);
    c.save();
    hexClip(c); c.clip();
    c.fillStyle = "#f1e9d8"; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = "rgba(28,35,64,.18)"; c.lineWidth = 2; c.fillStyle = "rgba(28,35,64,.35)";
    if (kind === "sheet") {
      c.fillStyle = "#e9f6ec"; c.fillRect(70, 120, 372, 40);
      for (let x = 70; x <= 442; x += 62) { c.beginPath(); c.moveTo(x, 120); c.lineTo(x, 330); c.stroke(); }
      for (let y = 120; y <= 330; y += 35) { c.beginPath(); c.moveTo(70, y); c.lineTo(442, y); c.stroke(); }
      c.fillStyle = "rgba(255,139,110,.45)"; c.fillRect(194, 225, 62, 35); c.fillRect(318, 260, 62, 35);
      c.fillStyle = "#c2412b"; c.font = F.m(600, 22); c.fillText("#REF!", 200, 249);
    } else if (kind === "paper") {
      for (let y = 130; y <= 330; y += 30) { c.beginPath(); c.moveTo(80, y); c.lineTo(432, y); c.stroke(); }
      c.strokeStyle = "rgba(255,139,110,.6)"; c.beginPath(); c.moveTo(130, 110); c.lineTo(130, 340); c.stroke();
      c.strokeStyle = "rgba(28,35,64,.5)"; c.lineWidth = 3;
      [[150, 150], [200, 180], [170, 240], [260, 270], [210, 300]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + 8, y); c.lineTo(x + 22, y - 18); c.stroke(); });
      c.fillStyle = "rgba(28,35,64,.45)"; c.font = F.b(600, 30); c.fillText("?", 330, 212);
    } else if (kind === "chat") {
      [[90, 120, 220, "#ffffff"], [200, 180, 220, "#dcf8c6"], [90, 240, 260, "#ffffff"], [230, 300, 190, "#dcf8c6"]].forEach(([x, y, w, f]) => {
        c.fillStyle = f; rr(c, x, y, w, 44, 16); c.fill(); c.stroke();
      });
      c.fillStyle = "rgba(28,35,64,.5)"; c.font = F.b(600, 20);
      c.fillText("leave tmrw? 🙏", 106, 149); c.fillText("ok", 216, 209); c.fillText("who approved??", 106, 269); c.fillText("👍 👍 👍", 246, 329);
    } else if (kind === "calc") {
      c.fillStyle = "rgba(28,35,64,.6)"; c.font = F.m(500, 26);
      ["24,000 × 12%", "= 2,880 ?", "+ ESI 0.75%", "= 2,9?? ", "PT ... ?"].forEach((s, i) => c.fillText(s, 120, 140 + i * 42));
      c.strokeStyle = "rgba(255,139,110,.8)"; c.lineWidth = 4; c.beginPath(); c.moveTo(110, 210); c.lineTo(330, 196); c.stroke();
    } else if (kind === "faces") {
      [[200, 220], [312, 220]].forEach(([x, y], i) => {
        c.fillStyle = i ? "#ffe0d6" : "#ffe9c8"; c.beginPath(); c.arc(x, y, 62, 0, 7); c.fill(); c.stroke();
        c.fillStyle = "rgba(28,35,64,.6)"; c.beginPath(); c.arc(x - 20, y - 10, 6, 0, 7); c.arc(x + 20, y - 10, 6, 0, 7); c.fill();
        c.beginPath(); c.arc(x, y + 14, 22, 0.2, Math.PI - 0.2); c.stroke();
      });
      c.fillStyle = "#c2412b"; c.font = F.b(700, 30); c.fillText("=", 247, 232);
    } else if (kind === "pile") {
      [[-0.12, 150], [0.08, 175], [-0.04, 200]].forEach(([r, y]) => {
        c.save(); c.translate(256, y + 60); c.rotate(r);
        c.fillStyle = "#fff"; c.fillRect(-120, -70, 240, 140); c.strokeRect(-120, -70, 240, 140);
        for (let k = 0; k < 4; k++) { c.fillStyle = "rgba(28,35,64,.15)"; c.fillRect(-90, -40 + k * 24, 150 - k * 20, 10); }
        c.restore();
      });
    } else {
      c.fillStyle = "rgba(28,35,64,.35)"; c.font = F.d(800, 120);
      c.fillText("?", 150, 280); c.font = F.d(800, 80); c.fillText("?", 290, 230); c.fillText("?", 250, 330);
    }
    // label + alarm badge
    c.fillStyle = "#1c2340"; c.font = F.b(700, 30); c.textAlign = "center";
    let label = h.m.before;
    while (c.measureText(label).width > 330) label = label.slice(0, -1);
    c.fillText(label, 256, 400);
    c.textAlign = "left";
    c.fillStyle = "#ff8b6e"; c.beginPath(); c.arc(392, 112, 26, 0, 7); c.fill();
    c.fillStyle = "#fff"; c.font = F.d(800, 34); c.textAlign = "center"; c.fillText("!", 392, 124); c.textAlign = "left";
    c.restore();
    c.strokeStyle = "rgba(28,35,64,.08)"; c.lineWidth = 6; hexClip(c, 3); c.stroke();
    h.back.tex.needsUpdate = true;
  }

  function drawFront(h, live, t) {
    const c = h.front.ctx, { m } = h, core = h.i === 0;
    c.clearRect(0, 0, 512, 512);
    c.save();
    hexClip(c); c.clip();
    const g = c.createLinearGradient(0, 0, 512, 512);
    if (core) { g.addColorStop(0, "#3b2fb0"); g.addColorStop(1, "#5442d6"); }
    else { g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#f3f1ea"); }
    c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    if (!core) {
      const glow = c.createRadialGradient(256, 150, 10, 256, 200, 300);
      glow.addColorStop(0, m.tint + "1c"); glow.addColorStop(1, m.tint + "00");
      c.fillStyle = glow; c.fillRect(0, 0, 512, 512);
    }
    c.textAlign = "center";
    if (core) {
      c.fillStyle = "#fff"; c.font = F.d(800, 64); c.fillText("ERP", 256, 250);
      c.fillStyle = "rgba(255,255,255,.7)"; c.font = F.m(500, 22); c.fillText(m.stat.toUpperCase(), 256, 300);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      c.strokeStyle = `rgba(255,255,255,${0.3 + live * 0.5 * pulse})`; c.lineWidth = 8; hexClip(c, 30); c.stroke();
    } else {
      // icon chip
      c.fillStyle = m.tint; rr(c, 216, 92, 80, 80, 24); c.fill();
      c.fillStyle = "#ffffff"; c.font = F.d(800, 44); c.fillText(m.name[0], 256, 148);
      c.fillStyle = "#17152b"; c.font = F.d(750, 46); c.fillText(m.name, 256, 236);
      // live widget grows in place of the tagline
      const k = smooth(live);
      c.globalAlpha = 1 - k;
      c.fillStyle = "#66637a"; c.font = F.b(600, 24); c.fillText("module", 256, 280);
      c.globalAlpha = k;
      c.fillStyle = m.tint; c.font = F.b(700, 26); c.fillText(m.stat, 256, 286);
      const bars = 7;
      for (let b = 0; b < bars; b++) {
        const v = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(b * 1.7 + h.i * 2 + t * 1.5 * (live > 0.99 ? 1 : 0)));
        const bh = 70 * v * k;
        c.fillStyle = b === bars - 1 ? m.tint : m.tint + "55";
        rr(c, 160 + b * 28, 390 - bh, 18, Math.max(bh, 1), 6); c.fill();
      }
      c.globalAlpha = 1;
    }
    c.restore();
    c.strokeStyle = core ? "rgba(255,255,255,.45)" : m.tint + "99"; c.lineWidth = 6; hexClip(c, 3); c.stroke();
    h.front.tex.needsUpdate = true;
  }

  /* ---------- layout & loop ---------- */
  let vw = 1, vh = 1, visible = true;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  function resize() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const qChaos = new THREE.Quaternion(), qComb = new THREE.Quaternion(), e = new THREE.Euler();
  const target = new THREE.Vector3(), chaosW = new THREE.Vector3();
  const clock = new THREE.Timer();
  let raf = 0, faceKey = "", lastFace = 0;

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    clock.update();
    const t = reduceMotion ? 0 : clock.getElapsed();
    plateMat.uniforms.uTime.value = t;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visH = 2 * CAM_DIST * tanH, visW = visH * camera.aspect;
    const wide = camera.aspect > 1.1;
    const fit = wide ? Math.min(1, visH / 7.6, visW / 12.5) : Math.min(1, (visW * 0.9) / 5.4);

    // the honeycomb: tilted in 3D while it assembles, face-on when it goes live
    const lk = smooth(H.live);
    const cx = wide ? lerp(2.6, 2.3, lk) * Math.min(1.2, visW / 13.3) : 0;
    const cy = wide ? lerp(0, -0.15, lk) : lerp(1.1, 1.25, lk);
    comb.position.set(cx, cy + Math.sin(t * 0.8) * 0.05, 0);
    comb.scale.setScalar(fit * lerp(0.95, 1.0, lk));
    e.set(lerp(-0.42, -0.06, lk) + pointer.y * 0.06, lerp(-0.5, -0.12, lk) + pointer.x * 0.1, lerp(0.08, 0, lk));
    comb.quaternion.setFromEuler(e);
    comb.updateMatrixWorld(true);
    const gap = lerp(1.03, 1.1, smooth(H.link));

    plateMat.uniforms.uLink.value = smooth(H.link);
    auraMat.opacity = 0.4 + smooth(H.order) * 0.3 + lk * 0.3;

    for (const h of hexes) {
      const p = clamp01((H.order - h.t0) / 0.5);
      const k = easeOutCubic(p);
      // the mess, tumbling slowly in world space
      chaosW.copy(h.chaos);
      chaosW.x = chaosW.x * (wide ? 1 : 0.42) + (wide ? 3.1 * Math.min(1.2, visW / 13.3) : 0);
      chaosW.y = chaosW.y * (wide ? 1 : 0.9) + (wide ? 0 : -0.6);
      chaosW.y += Math.sin(t * 0.7 + h.i) * 0.12;
      e.set(h.tumble.x + t * h.spin.x, h.tumble.y + t * h.spin.y * 0.5, h.tumble.z + t * h.spin.z);
      qChaos.setFromEuler(e);
      // the slot, in world space via the honeycomb frame
      target.copy(slot(h.i, gap)).applyMatrix4(comb.matrixWorld);
      h.g.position.lerpVectors(chaosW, target, k);
      // a little lift in the middle of the flight, a snap at the end
      h.g.position.z += Math.sin(Math.PI * p) * 1.4;
      qComb.copy(comb.quaternion);
      h.g.quaternion.slerpQuaternions(qChaos, qComb, smooth(p));
      const s = (wide ? 0.82 : 0.62) * fit + (comb.scale.x - (wide ? 0.82 : 0.62) * fit) * k;
      h.g.scale.setScalar(s * (1 + Math.sin(Math.PI * range(p, 0.85, 1)) * 0.06));
      const linkGlow = smooth(H.link) * (0.5 + 0.5 * Math.sin(t * 3 - h.i * 0.9));
      h.bodyMat.emissiveIntensity = 0.02 + (h.i === 0 ? linkGlow * 0.2 : linkGlow * 0.12);
    }

    // live faces redraw at ~12fps once the dashboard is running
    const key = Math.round(H.live * 60);
    if (key !== faceKey || (H.live > 0.99 && !reduceMotion && t - lastFace > 0.08) || (H.link > 0 && t - lastFace > 0.1)) {
      faceKey = key;
      lastFace = t;
      hexes.forEach((h) => drawFront(h, H.live, t));
    }

    world.rotation.y = pointer.x * 0.03;
    renderer.render(scene, camera);
  }

  let disposed = false;
  const drawAll = () => hexes.forEach((h) => { drawBack(h); drawFront(h, H.live, 0); });
  drawAll();
  fontsReady().then(() => !disposed && drawAll());
  frame();

  return {
    H,
    setVisible(v) { visible = v; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      disposeScene(scene);
      renderer.dispose();
    },
  };
}
