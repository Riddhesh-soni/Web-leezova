import * as THREE from "three";
import {
  PALETTE, col, clamp01, smooth, lerp, range, easeInQuad, easeOutCubic,
  createRenderer, roundedTile, roundRectShape, canvasTexture, rr, drawIconPath, radialSprite, fontsReady, disposeScene,
} from "../lib/three-kit";

/* ======================================================
   THE SUMMONING — the stack circles a magic circle, each
   tile dives into the orb and lights its rune; the circle
   ignites, and the orb releases a stream of light that
   builds a website and an app.

   Every value in S is driven by the scroll timeline;
   I is the one-off intro. The frame loop only reads them.
   ====================================================== */

const CR = 2.35;          // magic circle radius
const ORB_Y = 1.35;       // orb height above the circle
const ORB_R = 0.36;
const TILT = 0.38;        // the circle leans toward the viewer
const TILE = 0.62;
const ORBIT_R = 2.75;
const WAVES = 6;
const PARTICLES = 4200;
const MOTES = 320;
const WEB_W = 4.6, WEB_H = 2.95;
const PHONE_W = 1.18, PHONE_H = 2.42;
const PHONE_POS = new THREE.Vector3(2.15, -0.62, 0.55);
const RUNE_R = CR * 0.865;
const RUNES = ["λ", "{ }", "=>", "</>", "∑", "Δ", "#", "∞", "⊕", "π", "Ω", "∴", "≡", "ƒ", "§", "※", "◊", "⌘", "¶"];
const INSCRIPTION = "def summon(idea): return Product(idea) · public static void main(String[] args) · npm run build · SELECT * FROM dreams · git push origin magic · docker compose up · ";

// Shared GLSL: write colours in the output colour space so the palette matches the CSS
const OUT = "#include <colorspace_fragment>";

const lighten = (hex, k) => {
  const c = new THREE.Color(hex);
  c.lerp(new THREE.Color("#ffffff"), k);
  return `#${c.getHexString()}`;
};

export function createSummonScene({ canvas, stage, stack, reduceMotion, onHover }) {
  const renderer = createRenderer(canvas);
  if (!renderer) return null;

  const S = { hero: 1, pour: 0, brew: 0, rise: 0, build: 0, live: 0, exit: 0 };
  const I = { ring: 0, spin: 0, y: -2.4, scale: 0.75, circle: 0 };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const CAM_DIST = 14;
  camera.position.set(0, 0.9, CAM_DIST);
  camera.lookAt(0, 0.1, 0);

  scene.add(new THREE.HemisphereLight(col("#cfc6ff"), col("#1a1438"), 1.0));
  const key = new THREE.DirectionalLight(col("#ffffff"), 1.5);
  key.position.set(-4, 7, 6);
  const rimLight = new THREE.DirectionalLight(col(PALETTE.teal), 1.3);
  rimLight.position.set(5, 3, -5);
  scene.add(key, rimLight);

  const world = new THREE.Group(); // pointer parallax
  scene.add(world);
  const timeU = { value: 0 };

  /* ---------- the altar: magic circle, orb, pillar ---------- */
  const lab = new THREE.Group();
  world.add(lab);

  // Canvas-drawn circle layers, rendered additively so they glow on the night sky
  function circleTex(size, draw) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = size;
    const c = cv.getContext("2d");
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const redraw = () => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, size, size);
      c.translate(size / 2, size / 2);
      draw(c, size / 2);
      tex.needsUpdate = true;
    };
    redraw();
    return { tex, redraw };
  }
  const ringAt = (c, r, w) => { c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); };

  const outerTex = circleTex(1024, (c, R) => {
    c.strokeStyle = c.fillStyle = "#ffffff";
    ringAt(c, R * 0.985, 5);
    ringAt(c, R * 0.955, 2);
    ringAt(c, R * 0.775, 2);
    ringAt(c, R * 0.748, 1.2);
    // diamonds between the rune slots
    for (let i = 0; i < stack.length; i++) {
      c.save();
      c.rotate(((i + 0.5) / stack.length) * Math.PI * 2);
      c.translate(0, -R * 0.865);
      c.beginPath(); c.moveTo(0, -10); c.lineTo(5, 0); c.lineTo(0, 10); c.lineTo(-5, 0); c.closePath(); c.fill();
      c.restore();
    }
    // the inscription: a line of code written around the circle
    c.font = '500 21px "JetBrains Mono", monospace';
    c.textAlign = "center";
    c.textBaseline = "middle";
    const r = R * 0.695;
    const n = Math.floor((Math.PI * 2 * r) / (c.measureText("M").width + 1.2));
    for (let i = 0; i < n; i++) {
      c.save();
      c.rotate((i / n) * Math.PI * 2);
      c.translate(0, -r);
      c.fillText(INSCRIPTION[i % INSCRIPTION.length], 0, 0);
      c.restore();
    }
    ringAt(c, R * 0.645, 1.5);
    for (let i = 0; i < 144; i++) {
      c.save();
      c.rotate((i / 144) * Math.PI * 2);
      c.fillRect(-1, -R * 0.64, 2, i % 12 === 0 ? 24 : 9);
      c.restore();
    }
  });

  const innerTex = circleTex(1024, (c, R) => {
    c.strokeStyle = "#ffffff";
    ringAt(c, R * 0.56, 2.5);
    ringAt(c, R * 0.535, 1);
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k / 7) * Math.PI * 2;
      c.save();
      c.translate(Math.cos(a) * R * 0.55, Math.sin(a) * R * 0.55);
      ringAt(c, R * 0.045, 2);
      c.restore();
    }
    ringAt(c, R * 0.21, 2);
    ringAt(c, R * 0.185, 1);
    c.setLineDash([4, 10]);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      c.beginPath();
      c.moveTo(Math.cos(a) * R * 0.22, Math.sin(a) * R * 0.22);
      c.lineTo(Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52);
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.setLineDash([]);
  });

  const starTex = circleTex(1024, (c, R) => {
    const r = R * 0.55;
    const pt = (k, rad) => {
      const a = -Math.PI / 2 + (k / 7) * Math.PI * 2;
      return [Math.cos(a) * rad, Math.sin(a) * rad];
    };
    c.strokeStyle = "#ffffff";
    c.shadowColor = "#ffffff";
    c.shadowBlur = 14;
    c.lineWidth = 4;
    c.lineJoin = "round";
    c.beginPath();
    for (let k = 0; k <= 7; k++) {
      const [x, y] = pt((k * 3) % 7, r);
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
    c.stroke();
    c.lineWidth = 2;
    c.beginPath();
    for (let k = 0; k <= 7; k++) {
      const [x, y] = pt((k * 2) % 7, r * 0.78);
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
    c.stroke();
  });

  const layerVert = /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  // Draws a circle texture, revealed by an angular sweep with a bright leading edge
  function circleLayer(tex, color, size = CR * 2) {
    const mat = new THREE.ShaderMaterial({
      uniforms: { uMap: { value: tex }, uColor: { value: col(color) }, uOpacity: { value: 1 }, uSweep: { value: 1 } },
      vertexShader: layerVert,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap; uniform vec3 uColor; uniform float uOpacity, uSweep;
        varying vec2 vUv;
        void main() {
          vec4 t = texture2D(uMap, vUv);
          vec2 d = vUv - 0.5;
          float ang = fract(atan(d.x, d.y) / 6.28318 + 1.0);
          float vis = smoothstep(uSweep + 0.004, uSweep - 0.012, ang);
          float lead = exp(-pow((ang - uSweep) * 70.0, 2.0)) * step(0.001, uSweep) * step(uSweep, 0.995);
          gl_FragColor = vec4(uColor * (1.0 + lead * 3.0), t.a * (vis + lead * 1.5) * uOpacity);
          ${OUT}
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), mat);
    return mesh;
  }

  const circle = new THREE.Group(); // turns slowly; carries the outer ring and its runes
  lab.add(circle);
  const outer = circleLayer(outerTex.tex, "#cfc8ff");
  circle.add(outer);
  const inner = circleLayer(innerTex.tex, "#9ee9ff");
  inner.position.y = 0.002;
  lab.add(inner);
  const star = circleLayer(starTex.tex, PALETTE.sun);
  star.position.y = 0.004;
  lab.add(star);

  // Soft light pooled under the circle
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(CR * 3.4, CR * 3.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: radialSprite([[0, "rgba(255,255,255,.55)"], [0.35, "rgba(255,255,255,.18)"], [0.7, "rgba(255,255,255,.05)"], [1, "rgba(255,255,255,0)"]]),
      color: col(PALETTE.violet), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    })
  );
  pool.position.y = -0.01;
  lab.add(pool);

  // Shockwaves that ripple across the circle as each tile is absorbed
  const waveU = {
    uWave: { value: Array.from({ length: WAVES }, () => new THREE.Vector2(2, 0)) },
    uWaveCol: { value: Array.from({ length: WAVES }, () => new THREE.Color()) },
  };
  const waves = new THREE.Mesh(
    new THREE.PlaneGeometry(CR * 2.3, CR * 2.3).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: waveU,
      vertexShader: layerVert,
      fragmentShader: /* glsl */ `
        uniform vec2 uWave[${WAVES}];
        uniform vec3 uWaveCol[${WAVES}];
        varying vec2 vUv;
        void main() {
          float r = length(vUv - 0.5) * 2.3;
          vec3 c = vec3(0.0); float a = 0.0;
          for (int i = 0; i < ${WAVES}; i++) {
            float age = uWave[i].x;
            if (age < 1.0) {
              float k = 1.0 - age;
              float ring = exp(-pow((r - age * 1.05) * 26.0, 2.0)) * k * k;
              float trail = exp(-pow((r - age * 0.9) * 9.0, 2.0)) * k * 0.25;
              float v = ring + trail;
              c += uWaveCol[i] * v * 1.6;
              a += v;
            }
          }
          gl_FragColor = vec4(c / max(a, 0.001), clamp(a, 0.0, 1.0));
          ${OUT}
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  waves.position.y = 0.006;
  lab.add(waves);

  // Runes: one per ingredient, lit in its colour once the tile is absorbed
  const runeGeo = new THREE.PlaneGeometry(0.34, 0.34).rotateX(-Math.PI / 2);
  const runes = stack.map((item, i) => {
    const { canvas: cv, ctx, tex } = canvasTexture(renderer, 128, 128);
    const mat = new THREE.MeshBasicMaterial({
      map: tex, color: col("#ffffff"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0.5,
    });
    const m = new THREE.Mesh(runeGeo, mat);
    const a = (i / stack.length) * Math.PI * 2;
    m.position.set(Math.sin(a) * RUNE_R, 0.008, Math.cos(a) * RUNE_R);
    m.rotation.y = a + Math.PI;
    circle.add(m);
    return { m, mat, cv, ctx, tex, glyph: RUNES[i % RUNES.length], color: col(lighten(item.color, 0.25)), white: col("#d9d3ff") };
  });
  function drawRune(r) {
    const c = r.ctx;
    c.clearRect(0, 0, 128, 128);
    c.fillStyle = "#ffffff";
    c.font = `600 ${r.glyph.length > 2 ? 46 : 62}px "JetBrains Mono", monospace`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "#ffffff";
    c.shadowBlur = 8;
    c.fillText(r.glyph, 64, 68);
    r.tex.needsUpdate = true;
  }

  // The orb: a swirling, charging sphere of light
  const orbU = {
    uTime: timeU,
    uCharge: { value: 0.2 },
    uFlash: { value: 0 },
    uA: { value: col(PALETTE.violet) },
    uB: { value: col(PALETTE.teal) },
    uFlashCol: { value: new THREE.Color() },
  };
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(ORB_R, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: orbU,
      vertexShader: /* glsl */ `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vP = position;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal);
          vV = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime, uCharge, uFlash; uniform vec3 uA, uB, uFlashCol;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() {
          vec3 p = vP * 7.0;
          float sw = sin(p.x * 1.3 + uTime * 1.4 + sin(p.y * 1.7 - uTime)) * sin(p.y * 1.1 - uTime * 0.9 + sin(p.z * 1.9 + uTime * 0.6)) * 0.5 + 0.5;
          float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.0);
          vec3 c = mix(uA, uB, sw) * (0.45 + uCharge * 1.1);
          c += f * mix(vec3(0.85, 0.82, 1.0), uB, 0.35) * (0.6 + uCharge * 0.8);
          c = mix(c, uFlashCol * 1.8, uFlash * 0.65);
          c += pow(sw, 6.0) * 0.35 * uCharge;
          gl_FragColor = vec4(c, 0.92);
          ${OUT}
        }`,
      transparent: true,
    })
  );
  orb.position.y = ORB_Y;
  lab.add(orb);
  const haloMat = new THREE.SpriteMaterial({
    map: radialSprite([[0, "rgba(255,255,255,1)"], [0.18, "rgba(255,255,255,.55)"], [0.45, "rgba(255,255,255,.14)"], [1, "rgba(255,255,255,0)"]]),
    color: col(PALETTE.violet), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.y = ORB_Y;
  lab.add(halo);
  const orbLight = new THREE.PointLight(col(PALETTE.violet), 0, 10, 1.4);
  orbLight.position.y = ORB_Y;
  lab.add(orbLight);

  // The pillar of light that rises while the circle is worked
  const pillarU = { uTime: timeU, uAmt: { value: 0 }, uColA: { value: col(PALETTE.violet) }, uColB: { value: col(PALETTE.teal) } };
  const pillarGeo = new THREE.CylinderGeometry(0.3, 0.62, 6.5, 48, 1, true);
  pillarGeo.translate(0, 3.25, 0);
  const pillar = new THREE.Mesh(pillarGeo, new THREE.ShaderMaterial({
    uniforms: pillarU,
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uAmt; uniform vec3 uColA, uColB;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        float core = pow(abs(dot(normalize(vN), normalize(vV))), 1.5);
        float fadeY = smoothstep(0.0, 0.06, vUv.y) * (1.0 - smoothstep(0.25, 1.0, vUv.y));
        float streak = 0.55 + 0.45 * sin(vUv.x * 6.2831 * 9.0 + sin(vUv.y * 14.0 - uTime * 2.2) * 1.6);
        float flow = 0.65 + 0.35 * sin(vUv.y * 26.0 - uTime * 6.0);
        vec3 c = mix(uColA, uColB, smoothstep(0.0, 0.6, vUv.y));
        gl_FragColor = vec4(c * 1.3, uAmt * core * fadeY * streak * flow * 0.8);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  }));
  lab.add(pillar);

  // Two bands of runes that orbit the orb while it charges
  function bandTex(text) {
    const { canvas: cv, ctx: c, tex } = canvasTexture(renderer, 2048, 96);
    const draw = () => {
      c.clearRect(0, 0, 2048, 96);
      c.fillStyle = "#ffffff";
      c.fillRect(0, 6, 2048, 2);
      c.fillRect(0, 88, 2048, 2);
      c.font = '600 46px "JetBrains Mono", monospace';
      c.textBaseline = "middle";
      let x = 10;
      let i = 0;
      while (x < 2040) {
        const g = text[i++ % text.length];
        c.fillText(g, x, 50);
        x += c.measureText(g).width + 22;
      }
      tex.needsUpdate = true;
    };
    draw();
    tex.wrapS = THREE.RepeatWrapping;
    return { tex, draw };
  }
  const bandA = bandTex(RUNES);
  const bandB = bandTex(["def", "=>", "{ }", "async", "λ", "class", "∞", "</>", "return", "∑"]);
  function band(tex, radius, color) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, radius * 0.24, 96, 1, true),
      new THREE.MeshBasicMaterial({ map: tex, color: col(color), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 })
    );
    lab.add(m);
    return m;
  }
  const band1 = band(bandA.tex, 0.95, PALETTE.teal);
  band1.position.y = ORB_Y - 0.3;
  const band2 = band(bandB.tex, 0.72, PALETTE.sun);
  band2.position.y = ORB_Y + 0.5;

  // Motes that spiral up around the pillar
  const moteGeo = new THREE.BufferGeometry();
  const moteSeed = new Float32Array(MOTES * 4);
  const moteCol = new Float32Array(MOTES * 3);
  const moteSwatch = [PALETTE.teal, PALETTE.violet, PALETTE.sun, PALETTE.rose, PALETTE.sky].map(col);
  for (let i = 0; i < MOTES; i++) {
    moteSeed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    const c = moteSwatch[(Math.random() * moteSwatch.length) | 0];
    moteCol.set([c.r, c.g, c.b], i * 3);
  }
  moteGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
  moteGeo.setAttribute("aSeed", new THREE.BufferAttribute(moteSeed, 4));
  moteGeo.setAttribute("aCol", new THREE.BufferAttribute(moteCol, 3));
  const moteU = { uTime: timeU, uAmt: { value: 0 }, uPx: { value: 1 } };
  const motes = new THREE.Points(moteGeo, new THREE.ShaderMaterial({
    uniforms: moteU,
    vertexShader: /* glsl */ `
      uniform float uTime, uAmt, uPx;
      attribute vec4 aSeed; attribute vec3 aCol;
      varying vec3 vCol; varying float vA;
      void main() {
        float h = fract(aSeed.x + uTime * (0.05 + aSeed.y * 0.09));
        float ang = aSeed.z * 6.2831 + uTime * (0.4 + aSeed.y * 0.9) + h * 5.0;
        float rad = mix(${(CR * 0.95).toFixed(2)}, 0.25, pow(h, 0.7)) * (0.55 + aSeed.w * 0.45);
        vec3 p = vec3(cos(ang) * rad, h * 4.6, sin(ang) * rad);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.0 + aSeed.w * 4.0) * uPx * (12.0 / -mv.z);
        vCol = aCol;
        vA = uAmt * smoothstep(0.0, 0.1, h) * (1.0 - smoothstep(0.65, 1.0, h));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        if (a * vA < 0.01) discard;
        gl_FragColor = vec4(mix(vCol, vec3(1.0), smoothstep(0.2, 0.0, d)), a * vA);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  motes.frustumCulled = false;
  lab.add(motes);

  /* ---------- the stack: tiles that orbit, then dive into the orb ---------- */
  const tileGeo = roundedTile(TILE, TILE, 0.16, 0.14, 0.04);
  const faceGeo = new THREE.PlaneGeometry(TILE - 0.06, TILE - 0.06);
  const orbit = new THREE.Group();
  orbit.position.y = ORB_Y;
  orbit.rotation.set(0, 0, -0.06);
  lab.add(orbit);

  const tiles = stack.map((item, i) => {
    const body = new THREE.Mesh(
      tileGeo,
      new THREE.MeshStandardMaterial({
        color: col("#231d4d").lerp(col(item.color), 0.18), roughness: 0.28, metalness: 0.35,
        emissive: col(item.color), emissiveIntensity: 0.08,
      })
    );
    const { canvas: cv, ctx, tex } = canvasTexture(renderer, 256, 256);
    const faceMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false });
    const front = new THREE.Mesh(faceGeo, faceMat);
    front.position.z = 0.081;
    const backFace = new THREE.Mesh(faceGeo, faceMat);
    backFace.position.z = -0.081;
    backFace.rotation.y = Math.PI;
    const g = new THREE.Group();
    g.add(body, front, backFace);
    body.userData.tile = i;
    world.add(g);
    return {
      item, g, body, cv, ctx, tex,
      light: lighten(item.color, 0.3),
      t0: (i / stack.length) * 0.78,
      spin: (Math.random() - 0.5) * 2,
      spin2: (Math.random() - 0.5) * 2,
      hover: 0,
    };
  });
  const POUR_WIN = 0.22;
  const ABSORB_AT = 0.92;

  function drawTile(t) {
    const c = t.ctx, s = 256, { item } = t;
    c.clearRect(0, 0, s, s);
    const bg = c.createLinearGradient(0, 0, 0, s);
    bg.addColorStop(0, "#2b2461");
    bg.addColorStop(1, "#151130");
    rr(c, 6, 6, s - 12, s - 12, 46);
    c.fillStyle = bg;
    c.fill();
    const glow = c.createRadialGradient(128, 250, 10, 128, 250, 190);
    glow.addColorStop(0, item.color + "66");
    glow.addColorStop(1, item.color + "00");
    c.fillStyle = glow;
    c.fill();
    c.strokeStyle = t.light + "aa";
    c.lineWidth = 4;
    rr(c, 9, 9, s - 18, s - 18, 43);
    c.stroke();
    if (item.icon) {
      drawIconPath(c, item.icon.path, 128 - 50, 96 - 50, 100, t.light);
    } else {
      c.fillStyle = t.light;
      c.font = '800 88px "Bricolage Grotesque", sans-serif';
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(item.text, 128, 92);
    }
    c.fillStyle = "#ece8ff";
    c.font = '600 27px "Plus Jakarta Sans", sans-serif';
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    let label = item.name;
    while (c.measureText(label).width > s - 40) label = label.slice(0, -1);
    c.fillText(label, 128, 214);
    t.tex.needsUpdate = true;
  }

  /* ---------- the product: a website and an app ---------- */
  const product = new THREE.Group();
  world.add(product);

  const web = new THREE.Group();
  product.add(web);
  const webBodyMat = new THREE.MeshStandardMaterial({ color: col("#2a2358"), roughness: 0.32, metalness: 0.45, transparent: true, opacity: 0 });
  web.add(new THREE.Mesh(roundedTile(WEB_W, WEB_H, 0.12, 0.16, 0.04), webBodyMat));
  const webScr = canvasTexture(renderer, 1600, Math.round((1600 * (WEB_H - 0.12)) / (WEB_W - 0.12)));
  const webScrMat = new THREE.MeshBasicMaterial({ map: webScr.tex, transparent: true, opacity: 0, toneMapped: false });
  const webScreen = new THREE.Mesh(new THREE.PlaneGeometry(WEB_W - 0.12, WEB_H - 0.12), webScrMat);
  webScreen.position.z = 0.065;
  web.add(webScreen);

  const phone = new THREE.Group();
  phone.position.copy(PHONE_POS);
  phone.rotation.y = -0.18;
  product.add(phone);
  const phoneBodyMat = new THREE.MeshStandardMaterial({ color: col("#0f0c24"), roughness: 0.3, metalness: 0.5, transparent: true, opacity: 0 });
  phone.add(new THREE.Mesh(roundedTile(PHONE_W, PHONE_H, 0.12, 0.2, 0.04), phoneBodyMat));
  const phScr = canvasTexture(renderer, 540, Math.round((540 * (PHONE_H - 0.1)) / (PHONE_W - 0.1)));
  const phScrMat = new THREE.MeshBasicMaterial({ map: phScr.tex, transparent: true, opacity: 0, toneMapped: false });
  const phScreen = new THREE.Mesh(new THREE.PlaneGeometry(PHONE_W - 0.1, PHONE_H - 0.1), phScrMat);
  phScreen.position.z = 0.065;
  phone.add(phScreen);

  // Blueprint outlines: the first thing the light draws
  function outline(w, h, r) {
    const pts = roundRectShape(w, h, r).getPoints(12).map((p) => new THREE.Vector3(p.x, p.y, 0.07));
    return new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color: col(PALETTE.teal), transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
    );
  }
  const webLine = outline(WEB_W, WEB_H, 0.16);
  const phoneLine = outline(PHONE_W, PHONE_H, 0.2);
  web.add(webLine);
  phone.add(phoneLine);

  // A glow beneath the product instead of a shadow
  const prodGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 2.6),
    new THREE.MeshBasicMaterial({
      map: radialSprite([[0, "rgba(169,155,255,.55)"], [0.45, "rgba(92,225,207,.16)"], [1, "rgba(92,225,207,0)"]]),
      transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, toneMapped: false,
    })
  );
  prodGlow.rotation.x = -Math.PI / 2;
  prodGlow.position.set(0.4, -WEB_H / 2 - 0.7, 0);
  product.add(prodGlow);

  /* ---------- the stream: light that leaves the orb and becomes the product ---------- */
  const pGeo = new THREE.BufferGeometry();
  const aStart = new Float32Array(PARTICLES * 3);
  const aEnd = new Float32Array(PARTICLES * 3);
  const aRand = new Float32Array(PARTICLES * 4);
  const aCol = new Float32Array(PARTICLES * 3);
  const swatch = [PALETTE.teal, PALETTE.violet, PALETTE.sky, PALETTE.rose, PALETTE.sun].map(col);
  const tmp = new THREE.Vector3();
  for (let i = 0; i < PARTICLES; i++) {
    // start: inside the orb
    let x, y, z;
    do {
      x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1;
    } while (x * x + y * y + z * z > 1);
    aStart.set([x * ORB_R, ORB_Y + y * ORB_R, z * ORB_R], i * 3);
    // end: on the website or the phone, a third of them tracing the edges
    const onPhone = Math.random() < 0.2;
    const w = onPhone ? PHONE_W : WEB_W, h = onPhone ? PHONE_H : WEB_H;
    if (Math.random() < 0.32) {
      const per = Math.random() * 2 * (w + h);
      if (per < w) tmp.set(per - w / 2, h / 2, 0);
      else if (per < w + h) tmp.set(w / 2, h / 2 - (per - w), 0);
      else if (per < 2 * w + h) tmp.set(w / 2 - (per - w - h), -h / 2, 0);
      else tmp.set(-w / 2, -h / 2 + (per - 2 * w - h), 0);
    } else {
      tmp.set((Math.random() - 0.5) * w, (Math.random() - 0.5) * h, 0);
    }
    tmp.z = 0.08;
    if (onPhone) tmp.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.18).add(PHONE_POS);
    aEnd.set([tmp.x, tmp.y, tmp.z], i * 3);
    aRand.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    const c = swatch[(Math.random() * swatch.length) | 0];
    aCol.set([c.r, c.g, c.b], i * 3);
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(aStart, 3));
  pGeo.setAttribute("aEnd", new THREE.BufferAttribute(aEnd, 3));
  pGeo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 4));
  pGeo.setAttribute("aCol", new THREE.BufferAttribute(aCol, 3));
  const streamU = {
    uRise: { value: 0 },
    uFade: { value: 0 },
    uTime: timeU,
    uLab: { value: new THREE.Matrix4() },
    uProd: { value: new THREE.Matrix4() },
    uPx: { value: 1 },
  };
  const stream = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: streamU,
    vertexShader: /* glsl */ `
      uniform float uRise, uFade, uTime, uPx;
      uniform mat4 uLab, uProd;
      attribute vec3 aEnd; attribute vec4 aRand; attribute vec3 aCol;
      varying vec3 vCol; varying float vA;
      vec3 bez(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
        float u = 1.0 - t;
        return u*u*u*a + 3.0*u*u*t*b + 3.0*u*t*t*c + t*t*t*d;
      }
      void main() {
        float p = clamp((uRise - aRand.x * 0.42) / 0.58, 0.0, 1.0);
        vec3 s = (uLab * vec4(position, 1.0)).xyz;
        vec3 n = (uLab * vec4(0.0, ${(ORB_Y + 1.1).toFixed(3)}, 0.0, 1.0)).xyz;
        vec3 e = (uProd * vec4(aEnd, 1.0)).xyz;
        float a = smoothstep(0.0, 0.3, p);
        float b = smoothstep(0.3, 1.0, p);
        vec3 pos = p < 0.3
          ? mix(s, n, a)
          : bez(n, n + vec3(0.5, 2.0, 0.6), e + vec3(-1.2, 0.4, 2.0), e, b);
        float ang = aRand.y * 6.2831 + p * 16.0 + uTime * 0.8;
        float rad = sin(3.1416 * b) * (0.25 + aRand.z * 0.6) + sin(3.1416 * a) * 0.16;
        pos += vec3(cos(ang), sin(ang) * 0.5, sin(ang)) * rad;
        vec4 mv = viewMatrix * vec4(pos, 1.0);
        gl_PointSize = (2.0 + aRand.w * 4.0) * (1.0 + sin(3.1416 * b) * 0.8) * uPx * (12.0 / -mv.z);
        vCol = aCol;
        vA = smoothstep(0.0, 0.03, p) * (1.0 - uFade);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.1, d);
        if (a * vA < 0.01) discard;
        gl_FragColor = vec4(mix(vCol, vec3(1.0), smoothstep(0.25, 0.0, d) * 0.6), a * vA);
        ${OUT}
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  stream.frustumCulled = false;
  stream.renderOrder = 6;
  scene.add(stream);

  /* ---------- screen content (dark mode, naturally) ---------- */
  const F = {
    display: (w, s) => `${w} ${s}px "Bricolage Grotesque", "Plus Jakarta Sans", sans-serif`,
    body: (w, s) => `${w} ${s}px "Plus Jakarta Sans", sans-serif`,
  };
  const INK = "#f4f1ff", MUTED = "#9d97c6", CARD = "#211b48";
  const appear = (build, i, n) => smooth(range(build, i / n, i / n + 1.6 / n));

  function drawWeb(build, live, t) {
    const c = webScr.ctx, W = webScr.canvas.width, H = webScr.canvas.height;
    c.clearRect(0, 0, W, H);
    c.save();
    rr(c, 0, 0, W, H, 34); c.clip();
    const bg = c.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1b1640"); bg.addColorStop(1, "#120f2b");
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const N = 9;
    const step = (i, draw) => {
      const k = appear(build, i, N);
      if (k <= 0) return;
      c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 26); draw(); c.restore();
    };
    // 0 chrome
    step(0, () => {
      c.fillStyle = "#231d4b"; c.fillRect(0, 0, W, 74);
      ["#ff9e8a", "#ffd27d", "#74e4ae"].forEach((cc, i) => { c.fillStyle = cc; c.beginPath(); c.arc(44 + i * 34, 37, 11, 0, 7); c.fill(); });
      c.fillStyle = "#2f2862"; rr(c, W / 2 - 260, 17, 520, 40, 20); c.fill();
      c.fillStyle = MUTED; c.font = F.body(500, 22); c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("🔒  yourproduct.com", W / 2, 38);
    });
    // 1 nav
    step(1, () => {
      c.textAlign = "left"; c.textBaseline = "middle";
      c.fillStyle = INK; c.font = F.display(800, 34); c.fillText("yourproduct", 70, 136);
      c.fillStyle = "#5ce1cf"; c.beginPath(); c.arc(275, 140, 6, 0, 7); c.fill();
      c.font = F.body(600, 22); c.fillStyle = MUTED;
      ["Features", "Pricing", "Customers"].forEach((s, i) => c.fillText(s, 640 + i * 150, 136));
      c.fillStyle = INK; rr(c, W - 250, 110, 180, 54, 27); c.fill();
      c.fillStyle = "#17132f"; c.textAlign = "center"; c.fillText("Get started", W - 160, 137);
    });
    // 2 headline
    step(2, () => {
      c.textAlign = "left"; c.textBaseline = "alphabetic";
      c.fillStyle = INK; c.font = F.display(800, 86);
      c.fillText("Your idea,", 70, 320);
      const g = c.createLinearGradient(70, 0, 420, 0);
      g.addColorStop(0, "#5ce1cf"); g.addColorStop(0.5, "#a99bff"); g.addColorStop(1, "#ff94cb");
      c.fillStyle = g; c.fillText("live.", 70, 410);
    });
    // 3 sub + buttons
    step(3, () => {
      c.fillStyle = MUTED; c.font = F.body(500, 26);
      c.fillText("Built on the right stack, shipped", 72, 470);
      c.fillText("to every screen your users have.", 72, 506);
      c.fillStyle = "#a99bff"; rr(c, 70, 550, 220, 64, 32); c.fill();
      c.fillStyle = "#17132f"; c.font = F.body(700, 24); c.textAlign = "center"; c.fillText("Try it free", 180, 590);
      c.strokeStyle = "rgba(244,241,255,.25)"; c.lineWidth = 2; rr(c, 306, 550, 200, 64, 32); c.stroke();
      c.fillStyle = INK; c.fillText("Watch demo", 406, 590);
      c.textAlign = "left";
    });
    // 4 dashboard card
    step(4, () => {
      const x = 760, y = 220, w = 770, h = 420;
      c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 40; c.shadowOffsetY = 16;
      c.fillStyle = CARD; rr(c, x, y, w, h, 28); c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 2; c.stroke();
      c.fillStyle = INK; c.font = F.display(700, 30); c.fillText("Revenue", x + 36, y + 58);
      const val = Math.round(48200 + live * 12450 + (live > 0.99 ? Math.sin(t) * 40 : 0));
      c.font = F.display(800, 46); c.fillText("₹" + val.toLocaleString("en-IN"), x + 36, y + 120);
      c.fillStyle = "#74e4ae"; c.font = F.body(700, 22); c.fillText("▲ " + (12 + Math.round(live * 14)) + "%", x + 300, y + 116);
      const bars = [0.42, 0.55, 0.48, 0.66, 0.6, 0.78, 0.7, 0.88, 0.82, 0.95];
      bars.forEach((b, i) => {
        const bh = 210 * b * (0.25 + 0.75 * smooth(clamp01(live * 1.4 - i * 0.04)));
        const bx = x + 40 + i * 70, by = y + h - 40 - bh;
        const g = c.createLinearGradient(0, by, 0, by + bh);
        g.addColorStop(0, i === 9 ? "#ff94cb" : "#7fcbff"); g.addColorStop(1, i === 9 ? "#a99bff" : "#3a3a8a");
        c.fillStyle = g; rr(c, bx, by, 44, bh, 10); c.fill();
      });
    });
    // 5–7 feature cards
    ["Fast", "Secure", "Scales"].forEach((label, i) => step(5 + i, () => {
      const x = 70 + i * 490, y = 700, w = 460, h = H - y - 60;
      c.fillStyle = ["rgba(92,225,207,.12)", "rgba(169,155,255,.15)", "rgba(255,210,125,.12)"][i]; rr(c, x, y, w, h, 26); c.fill();
      c.fillStyle = ["#5ce1cf", "#a99bff", "#ffd27d"][i]; rr(c, x + 30, y + 30, 56, 56, 16); c.fill();
      c.fillStyle = INK; c.font = F.display(700, 32); c.fillText(label, x + 110, y + 70);
      c.fillStyle = "rgba(244,241,255,.12)";
      rr(c, x + 30, y + 120, w - 90, 14, 7); c.fill();
      rr(c, x + 30, y + 150, w - 160, 14, 7); c.fill();
    }));
    // live: a cursor that clicks "Try it free"
    if (live > 0.05) {
      const k = smooth(range(live, 0.05, 0.6));
      const cx = lerp(560, 185, k), cy = lerp(780, 585, k);
      const press = range(live, 0.6, 0.75) * (1 - range(live, 0.75, 0.9));
      if (press > 0) {
        c.strokeStyle = `rgba(169,155,255,${0.7 * (1 - press)})`; c.lineWidth = 4;
        c.beginPath(); c.arc(cx, cy, 20 + press * 50, 0, 7); c.stroke();
      }
      c.save();
      c.translate(cx, cy);
      c.fillStyle = INK; c.strokeStyle = "#17132f"; c.lineWidth = 3;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 40); c.lineTo(11, 30); c.lineTo(20, 48); c.lineTo(28, 44); c.lineTo(19, 27); c.lineTo(33, 26); c.closePath();
      c.stroke(); c.fill();
      c.restore();
    }
    // scan line while it materialises
    if (build > 0 && build < 1) {
      const sy = H * build;
      const g = c.createLinearGradient(0, sy - 60, 0, sy + 4);
      g.addColorStop(0, "rgba(92,225,207,0)"); g.addColorStop(1, "rgba(92,225,207,.45)");
      c.fillStyle = g; c.fillRect(0, sy - 60, W, 64);
    }
    c.restore();
    webScr.tex.needsUpdate = true;
  }

  function drawPhone(build, live, t) {
    const c = phScr.ctx, W = phScr.canvas.width, H = phScr.canvas.height;
    c.clearRect(0, 0, W, H);
    c.save();
    rr(c, 0, 0, W, H, 60); c.clip();
    c.fillStyle = "#15112b"; c.fillRect(0, 0, W, H);
    const N = 7;
    const step = (i, draw) => {
      const k = appear(build, i, N);
      if (k <= 0) return;
      c.save(); c.globalAlpha = k; c.translate(0, (1 - k) * 20); draw(); c.restore();
    };
    c.textBaseline = "alphabetic"; c.textAlign = "left";
    step(0, () => {
      c.fillStyle = INK; c.font = F.body(700, 22); c.fillText("9:41", 44, 52);
      c.fillStyle = "#000"; rr(c, W / 2 - 70, 22, 140, 38, 19); c.fill();
    });
    step(1, () => {
      c.fillStyle = MUTED; c.font = F.body(600, 24); c.fillText("Good evening", 40, 140);
      c.fillStyle = INK; c.font = F.display(800, 48); c.fillText("Today's orders", 40, 196);
    });
    step(2, () => {
      const g = c.createLinearGradient(40, 230, W - 40, 420);
      g.addColorStop(0, "#2ec4b6"); g.addColorStop(1, "#7a5cff");
      c.fillStyle = g; rr(c, 40, 230, W - 80, 190, 30); c.fill();
      c.fillStyle = "rgba(255,255,255,.8)"; c.font = F.body(600, 22); c.fillText("Delivered this week", 70, 284);
      c.fillStyle = "#fff"; c.font = F.display(800, 64); c.fillText(String(120 + Math.round(live * 38)), 70, 366);
    });
    const items = [["Order #2041", "Packed", "#ffd27d"], ["Order #2040", "On the way", "#7fcbff"], ["Order #2039", "Delivered", "#74e4ae"]];
    items.forEach(([a, b, cc], i) => step(3 + i, () => {
      const y = 456 + i * 128;
      c.fillStyle = CARD; rr(c, 40, y, W - 80, 108, 24); c.fill();
      c.fillStyle = cc; rr(c, 62, y + 26, 56, 56, 16); c.fill();
      c.fillStyle = INK; c.font = F.body(700, 26); c.fillText(a, 138, y + 50);
      c.fillStyle = MUTED; c.font = F.body(500, 21); c.fillText(b, 138, y + 82);
    }));
    step(6, () => {
      c.fillStyle = CARD; rr(c, 30, H - 120, W - 60, 90, 45); c.fill();
      ["#a99bff", "#4a4380", "#4a4380", "#4a4380"].forEach((cc, i) => {
        c.fillStyle = cc; c.beginPath(); c.arc(100 + i * ((W - 200) / 3), H - 75, 14, 0, 7); c.fill();
      });
    });
    // live: a notification drops in
    if (live > 0.3) {
      const k = easeOutCubic(range(live, 0.3, 0.55));
      const y = lerp(-150, 80, k) + (live > 0.99 ? Math.sin(t * 2) * 2 : 0);
      c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 30; c.shadowOffsetY = 10;
      c.fillStyle = "#2a2358"; rr(c, 26, y, W - 52, 112, 26); c.fill();
      c.shadowColor = "transparent";
      c.fillStyle = "#ff9e8a"; rr(c, 46, y + 26, 60, 60, 18); c.fill();
      c.fillStyle = "#17132f"; c.font = F.display(800, 34); c.textAlign = "center"; c.fillText("✓", 76, y + 68);
      c.textAlign = "left";
      c.fillStyle = INK; c.font = F.body(700, 24); c.fillText("New order received", 124, y + 50);
      c.fillStyle = MUTED; c.font = F.body(500, 20); c.fillText("₹2,480 · just now", 124, y + 82);
    }
    if (build > 0 && build < 1) {
      const sy = H * build;
      c.fillStyle = "rgba(92,225,207,.45)"; c.fillRect(0, sy - 3, W, 6);
    }
    c.restore();
    phScr.tex.needsUpdate = true;
  }

  /* ---------- layout ---------- */
  const anchors = {
    wide: {
      lab: [
        [2.65, -0.95, 0.94], // hero
        [2.75, -1.1, 1.0],   // gather
        [-2.6, -1.0, 1.04],  // craft
        [-0.9, -2.75, 0.62], // rise
        [-0.9, -6.0, 0.5],   // exit
      ],
      prod: [[2.05, 0.55, 0.98], [1.75, 0.2, 1.05]],
    },
    tall: {
      lab: [
        [0, -2.55, 0.86],
        [0, 0.15, 0.95],
        [0, 0.15, 1.0],
        [0, -1.15, 0.6],
        [0, -5.6, 0.5],
      ],
      prod: [[0, 1.45, 1], [0, 1.15, 1.05]],
    },
  };
  const blend3 = (out, a, b, t) => { out[0] = lerp(a[0], b[0], t); out[1] = lerp(a[1], b[1], t); out[2] = lerp(a[2], b[2], t); return out; };

  let vw = 1, vh = 1, visible = true, hoverIdx = -1;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, ndc: new THREE.Vector2(), in: false, dirty: false, cx: 0, cy: 0 };
  const ray = new THREE.Raycaster();

  function resize() {
    vw = stage.clientWidth;
    vh = stage.clientHeight;
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    const px = renderer.getPixelRatio() * (vh / 900);
    streamU.uPx.value = px;
    moteU.uPx.value = px;
  }
  resize();
  window.addEventListener("resize", resize);

  const onMove = (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
    const r = stage.getBoundingClientRect();
    pointer.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pointer.in = e.clientY >= r.top && e.clientY <= r.bottom;
    pointer.dirty = true;
    pointer.cx = e.clientX;
    pointer.cy = e.clientY;
  };
  const hoverable = !matchMedia("(hover: none)").matches;
  if (hoverable) window.addEventListener("pointermove", onMove, { passive: true });

  const vLab = [0, 0, 0], vProd = [0, 0, 0];
  const v3 = new THREE.Vector3(), orbW = new THREE.Vector3(), aboveW = new THREE.Vector3();
  const mixA = new THREE.Color(), mixB = new THREE.Color(), cTmp = new THREE.Color();
  const baseA = col(PALETTE.violet), baseB = col(PALETTE.teal), PALETTE_SUN = col(PALETTE.sun), outerBase = col("#cfc8ff");
  const clock = new THREE.Timer();
  let raf = 0, screenKey = "", lastScreen = 0;

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    clock.update();
    const t = reduceMotion ? 0 : clock.getElapsed();
    timeU.value = reduceMotion ? 2 : t;
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const visH = 2 * CAM_DIST * tanH, visW = visH * camera.aspect;
    const wide = camera.aspect > 1.1;
    const A = wide ? anchors.wide : anchors.tall;
    const fitLab = wide ? Math.min(1, visW / 13.5, visH / 7.2) : Math.min(1, (visW * 0.92) / 6.6);
    const fitProd = wide ? Math.min(1, visW / 14, visH / 7.4) : Math.min(1, (visW * 0.94) / 6.1);
    const xs = wide ? Math.min(1.25, visW / 13.3) : 1;

    // where the altar stands in this chapter
    blend3(vLab, A.lab[0], A.lab[1], smooth(1 - S.hero));
    blend3(vLab, vLab, A.lab[2], smooth(S.brew));
    blend3(vLab, vLab, A.lab[3], smooth(range(S.rise, 0, 0.3)));
    blend3(vLab, vLab, A.lab[4], smooth(S.exit));
    const calm = 1 - S.rise;
    lab.position.set(vLab[0] * xs, vLab[1] + I.y + Math.sin(t * 0.9) * 0.04 * calm, 0);
    lab.scale.setScalar(vLab[2] * fitLab * I.scale);
    lab.rotation.set(TILT + S.brew * 0.1 * (1 - S.rise), Math.sin(t * 0.3) * 0.05 * calm, Math.sin(t * 0.7) * 0.015 * calm);

    // the circle turns, faster while it's being worked
    const spin = t * (0.06 + S.brew * 0.22) + I.spin + S.pour * 0.8;
    circle.rotation.y = spin;
    inner.rotation.y = -spin * 1.5;
    star.rotation.y = spin * 0.5;

    // absorption: which tiles are in the orb, and how bright their runes are
    let absorbed = 0, flash = 0, wN = 0;
    mixA.setRGB(0, 0, 0);
    let wSum = 0;
    for (let i = 0; i < tiles.length; i++) {
      const at = tiles[i].t0 + ABSORB_AT * POUR_WIN;
      const lit = smooth(range(S.pour, at, at + 0.035));
      absorbed += lit;
      if (lit > 0) {
        const w = lit * (1 + i * 0.15);
        mixA.r += runes[i].color.r * w; mixA.g += runes[i].color.g * w; mixA.b += runes[i].color.b * w;
        wSum += w;
      }
      const pop = Math.sin(Math.PI * range(S.pour, at, at + 0.07));
      if (pop > flash) {
        flash = pop;
        orbU.uFlashCol.value.copy(runes[i].color);
      }
      // rune glow: dim → its tile's colour, with a hop when it lights
      const r = runes[i];
      const hov = tiles[i].hover;
      cTmp.copy(r.white).multiplyScalar(0.55 + hov * 0.8).lerp(r.color, lit);
      r.mat.color.copy(cTmp).multiplyScalar(1 + lit * 0.9 + pop * 1.2);
      r.mat.opacity = I.circle * (0.55 + lit * 0.45) * (1 - S.exit);
      r.m.scale.setScalar(1 + pop * 0.5 + lit * 0.12 + hov * 0.25);
      r.m.position.y = 0.008 + pop * 0.12;
      // shockwave in its colour
      const age = (S.pour - at) / 0.12;
      if (age > 0 && age < 1 && wN < WAVES) {
        waveU.uWave.value[wN].set(age, 1);
        waveU.uWaveCol.value[wN].copy(r.color);
        wN++;
      }
    }
    for (let k = wN; k < WAVES; k++) waveU.uWave.value[k].x = 2;
    const fill = absorbed / tiles.length;
    if (wSum > 0) mixA.multiplyScalar(1 / wSum).lerp(baseA, 0.25);
    else mixA.copy(baseA);
    mixB.copy(baseB).lerp(PALETTE_SUN, S.brew * 0.35);

    // the orb charges with every ingredient, blazes during the craft, and spends itself on the rise
    const discharge = smooth(range(S.rise, 0.15, 0.85));
    const charge = (0.18 + fill * 0.55 + S.brew * 0.5) * (1 - discharge * 0.85);
    orbU.uCharge.value = charge;
    orbU.uFlash.value = flash;
    orbU.uA.value.copy(mixA);
    orbU.uB.value.copy(mixB);
    const orbScale = (1 + S.brew * 0.22 + flash * 0.12) * (1 - discharge * 0.55) * (0.6 + 0.4 * I.ring);
    orb.scale.setScalar(orbScale);
    orb.position.y = ORB_Y + Math.sin(t * 1.3) * 0.05 * calm;
    halo.position.y = orb.position.y;
    halo.scale.setScalar((1.6 + charge * 2.2 + flash * 1.2) * (0.5 + 0.5 * I.ring));
    haloMat.color.copy(mixA).lerp(orbU.uFlashCol.value, flash * 0.6);
    haloMat.opacity = 0.55 + charge * 0.3;
    orbLight.color.copy(mixA);
    orbLight.intensity = (2 + charge * 9 + flash * 8) * (1 - S.exit);
    orbLight.position.y = orb.position.y;

    // circle layers
    const glowAll = I.circle * (1 - S.exit);
    outer.material.uniforms.uSweep.value = I.circle;
    inner.material.uniforms.uSweep.value = clamp01(I.circle * 1.15 - 0.15);
    outer.material.uniforms.uOpacity.value = (0.5 + fill * 0.25 + S.brew * 0.35) * glowAll * (1 - discharge * 0.4);
    inner.material.uniforms.uOpacity.value = (0.32 + fill * 0.2 + S.brew * 0.4) * glowAll * (1 - discharge * 0.4);
    outer.material.uniforms.uColor.value.copy(outerBase).lerp(mixA, fill * 0.3);
    star.material.uniforms.uSweep.value = smooth(range(S.brew, 0, 0.75));
    star.material.uniforms.uOpacity.value = (0.25 + S.brew * 0.9) * glowAll * (1 - discharge * 0.5);
    pool.material.color.copy(mixA);
    pool.material.opacity = (0.35 + fill * 0.3 + S.brew * 0.5) * glowAll * (1 - discharge * 0.5);

    // the pillar, the rune bands and the motes belong to the craft
    const pill = smooth(range(S.brew, 0.08, 0.7)) * (1 - smooth(range(S.rise, 0.45, 0.95)));
    pillar.scale.set(1, Math.max(0.001, pill), 1);
    pillarU.uAmt.value = pill * (1 - S.exit);
    pillarU.uColA.value.copy(mixA);
    const bands = smooth(range(S.brew, 0.2, 0.75)) * (1 - smooth(range(S.rise, 0.2, 0.6)));
    band1.material.opacity = bands * 0.9;
    band2.material.opacity = bands * 0.8;
    band1.visible = band2.visible = bands > 0.01;
    band1.rotation.y = t * 0.9;
    band2.rotation.y = -t * 1.3;
    band1.rotation.z = 0.14 + Math.sin(t * 0.7) * 0.05;
    band2.rotation.z = -0.12 + Math.sin(t * 0.6 + 1) * 0.05;
    const bs = 0.8 + bands * 0.2;
    band1.scale.set(bs, 1, bs);
    band2.scale.set(bs, 1, bs);
    moteU.uAmt.value = clamp01(S.pour * 0.35 + S.brew) * (1 - S.rise) * I.ring;

    // the stack: orbit, then arc over the orb and dive in
    orbit.rotation.y = I.spin + t * 0.12;
    lab.updateMatrixWorld(true);
    orbW.set(0, orb.position.y, 0).applyMatrix4(lab.matrixWorld);
    aboveW.set(0, orb.position.y + 1.25, 0).applyMatrix4(lab.matrixWorld);
    const labScale = lab.scale.x;
    for (let i = 0; i < tiles.length; i++) {
      const tl = tiles[i];
      const p = clamp01((S.pour - tl.t0) / POUR_WIN);
      const a = (i / tiles.length) * Math.PI * 2;
      v3.set(Math.cos(a) * ORBIT_R * I.ring, Math.sin(a * 3 + t * 0.8) * 0.12, Math.sin(a) * ORBIT_R * I.ring);
      orbit.localToWorld(v3);
      tl.hover += ((hoverIdx === i ? 1 : 0) - tl.hover) * 0.15;
      if (p <= 0) {
        tl.g.visible = I.ring > 0.02;
        tl.g.position.copy(v3);
        tl.g.rotation.set(Math.sin(t * 0.7 + i) * 0.15, Math.sin(t * 0.5 + i * 2) * 0.35 - pointer.x * 0.2, Math.sin(t * 0.6 + i) * 0.08);
        tl.g.scale.setScalar(labScale * (I.ring * (1 + tl.hover * 0.25)));
        tl.body.material.emissiveIntensity = 0.08 + tl.hover * 0.5;
      } else if (p >= ABSORB_AT) {
        tl.g.visible = false;
      } else {
        tl.g.visible = true;
        const q = p / ABSORB_AT;
        if (q < 0.62) {
          // a high arc from the orbit to just above the orb
          const k = smooth(q / 0.62);
          const cx = (v3.x + aboveW.x) / 2, cy = Math.max(v3.y, aboveW.y) + 1.5 * labScale, cz = (v3.z + aboveW.z) / 2 + 0.6 * labScale;
          const u = 1 - k;
          tl.g.position.set(
            u * u * v3.x + 2 * u * k * cx + k * k * aboveW.x,
            u * u * v3.y + 2 * u * k * cy + k * k * aboveW.y,
            u * u * v3.z + 2 * u * k * cz + k * k * aboveW.z
          );
          tl.g.scale.setScalar(labScale * lerp(1, 0.62, k));
        } else {
          // then a dive into the orb, shrinking into light
          const k = easeInQuad((q - 0.62) / 0.38);
          tl.g.position.lerpVectors(aboveW, orbW, k);
          tl.g.scale.setScalar(labScale * 0.62 * (1 - k * 0.92));
        }
        tl.body.material.emissiveIntensity = 0.1 + q * 1.4;
        tl.g.rotation.set(p * tl.spin * 6, p * tl.spin2 * 5, p * tl.spin * 2);
      }
    }

    // the product
    const pk = smooth(S.live);
    blend3(vProd, A.prod[0], A.prod[1], pk);
    product.position.set(vProd[0] * xs, vProd[1] + Math.sin(t * 0.8) * 0.05 * S.build, 0);
    const pb = S.build;
    product.scale.setScalar(vProd[2] * fitProd * lerp(0.94, 1, smooth(pb)));
    product.rotation.set(0.04 - pointer.y * 0.04, (wide ? -0.22 : -0.08) + pk * 0.1 + pointer.x * 0.08, 0);
    product.visible = S.rise > 0.01;
    const solid = smooth(range(pb, 0.15, 0.6));
    webBodyMat.opacity = phoneBodyMat.opacity = solid;
    webScrMat.opacity = phScrMat.opacity = solid;
    webLine.material.opacity = phoneLine.material.opacity = range(S.rise, 0.55, 0.85) * (1 - range(pb, 0.4, 0.8));
    prodGlow.material.opacity = solid * (0.7 + 0.3 * pk);
    phone.position.y = PHONE_POS.y + Math.sin(t * 1.1) * 0.04 * pk;

    // the stream
    product.updateMatrixWorld(true);
    streamU.uLab.value.copy(lab.matrixWorld);
    streamU.uProd.value.copy(product.matrixWorld);
    streamU.uRise.value = S.rise;
    streamU.uFade.value = smooth(range(pb, 0.3, 0.85));
    stream.visible = S.rise > 0 && pb < 1;

    // screens redraw only when what they show has changed
    if (product.visible) {
      const liveAnim = S.live > 0.99 && !reduceMotion;
      const k = `${Math.round(pb * 60)}|${Math.round(S.live * 80)}`;
      if (k !== screenKey || (liveAnim && t - lastScreen > 0.1)) {
        screenKey = k;
        lastScreen = t;
        drawWeb(pb, S.live, t);
        drawPhone(pb, S.live, t);
      }
    }

    // hover the stack to read the names (and see which rune is theirs)
    if (pointer.dirty && hoverable) {
      pointer.dirty = false;
      let next = -1;
      if (pointer.in && S.hero > 0.4) {
        ray.setFromCamera(pointer.ndc, camera);
        const hit = ray.intersectObjects(tiles.filter((x) => x.g.visible).map((x) => x.body), false)[0];
        if (hit) next = hit.object.userData.tile;
      }
      if (next !== hoverIdx) {
        hoverIdx = next;
        onHover?.(next >= 0 ? tiles[next].item : null);
      }
      if (hoverIdx >= 0) onHover?.(tiles[hoverIdx].item, pointer.cx, pointer.cy);
    }

    world.rotation.y = pointer.x * 0.05;
    world.rotation.x = pointer.y * 0.025;
    renderer.render(scene, camera);
  }
  let disposed = false;
  const redrawText = () => {
    tiles.forEach(drawTile);
    runes.forEach(drawRune);
    outerTex.redraw();
    bandA.draw();
    bandB.draw();
    screenKey = "";
  };
  fontsReady().then(() => !disposed && redrawText());
  redrawText();
  frame();

  return {
    S, I,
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
