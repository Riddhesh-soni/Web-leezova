import { useLayoutEffect, useRef } from "react";
import { createTimeline, onScroll, splitText, stagger, utils, createScope, svg } from "animejs";
import { CORE_DOMAINS, INDUSTRIES } from "../content";
import { reduceMotion, paintMagic } from "../lib/anim";
import { useBookCall } from "../components/BookCall";
import "./story.css";
import "./grimoire.css";

/* ======================================================
   THE GRIMOIRE — a spellbook that opens and turns its own
   pages as you scroll. Every domain is a spell: a sigil on
   the left page draws itself, the incantation writes itself
   on the right. Leaves are CSS 3D: a .hinge rotates, the
   .leaf inside it sits at its own depth in the stack.
   ====================================================== */

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const FLIP_AT = (i) => 700 + i * 1000;

// Sigils are drawn on a 200-unit grid. The frame is shared; the glyph is the domain's own.
const ring = (r, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r];
  });
const star5 = (cx, cy, r) =>
  "M" + Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
    return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  }).join(" L") + "Z";

const FRAME = (
  <>
    <circle cx="100" cy="100" r="93" />
    <circle cx="100" cy="100" r="85" />
    <path d={ring(85, 12).map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)} L${(100 + (x - 100) * 0.9).toFixed(1)} ${(100 + (y - 100) * 0.9).toFixed(1)}`).join(" ")} />
  </>
);
const GLYPHS = {
  saas: (
    <>
      <path d="M100 58 L142 100 L100 142 L58 100Z" />
      <path d="M100 78 L122 100 L100 122 L78 100Z" />
      <circle cx="100" cy="100" r="5" />
      <path d="M100 22 L110 32 L100 42 L90 32Z M178 100 L168 110 L158 100 L168 90Z M100 178 L90 168 L100 158 L110 168Z M22 100 L32 90 L42 100 L32 110Z" />
      <path d="M100 42 L100 58 M158 100 L142 100 M100 158 L100 142 M42 100 L58 100" />
    </>
  ),
  hr: (
    <>
      <circle cx="100" cy="80" r="16" />
      <path d="M66 136 C70 110 86 101 100 101 C114 101 130 110 134 136" />
      {ring(62, 8).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" />)}
      <path d="M100 38 L100 52 M100 148 L100 162" />
    </>
  ),
  ai: (
    <>
      <path d="M100 34 L162 142 L38 142Z" />
      <path d="M62 112 Q100 76 138 112 Q100 146 62 112Z" />
      <circle cx="100" cy="112" r="13" />
      <circle cx="100" cy="112" r="4" />
      <path d="M100 14 L100 26 M68 24 L74 35 M132 24 L126 35 M44 46 L54 53 M156 46 L146 53" />
    </>
  ),
  market: (
    <>
      <circle cx="80" cy="100" r="40" />
      <circle cx="120" cy="100" r="40" />
      <path d="M42 100 L158 100" />
      <path d="M146 91 L158 100 L146 109 M54 91 L42 100 L54 109" />
      <circle cx="100" cy="66" r="4" />
      <circle cx="100" cy="134" r="4" />
    </>
  ),
  enterprise: (
    <>
      <path d="M50 150 L50 94 L100 54 L150 94 L150 150Z" />
      <path d="M40 100 L100 50 L160 100" />
      <path d="M64 100 h18 v16 h-18Z M91 100 h18 v16 h-18Z M118 100 h18 v16 h-18Z M64 124 h18 v16 h-18Z M118 124 h18 v16 h-18Z" />
      <path d="M91 150 L91 126 L109 126 L109 150" />
      <circle cx="100" cy="80" r="6" />
    </>
  ),
  mvp: (
    <>
      <path d="M92 118 a5 5 0 1 1 10 0 a10 10 0 1 1 -20 0 a15 15 0 1 1 30 0 a20 20 0 1 1 -40 0" />
      <path d="M72 118 C62 82 104 50 136 58" />
      <path d={star5(150, 52, 16)} />
      <path d="M36 150 L60 150 M140 150 L164 150" />
    </>
  ),
  cloud: (
    <>
      <path d="M100 124 C84 102 50 98 50 124 C50 150 84 146 100 124 C116 102 150 98 150 124 C150 150 116 146 100 124Z" />
      <path d="M62 104 L70 100 L68 109 M138 144 L130 148 L132 139" />
      <path d="M74 76 a13 13 0 0 1 22 -12 a16 16 0 0 1 29 7 a11 11 0 0 1 -2 22 l-47 0 a9.5 9.5 0 0 1 -2 -17z" />
      <path d="M100 86 L100 64 M92 72 L100 64 L108 72" />
    </>
  ),
};

function Sigil({ kind, className = "sigil" }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      {FRAME}
      {GLYPHS[kind]}
    </svg>
  );
}

function Mark() {
  return (
    <svg className="cover-mark" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="34" r="17" />
      <path d="M15.5 37c5-4 10 3 16.5 0s11.5-4 16.5 0c-1.2 7.9-8 14-16.5 14S16.7 44.9 15.5 37z" />
      <path className="spark" d="M32 6 C33 11 34 12 39 13 C34 14 33 15 32 20 C31 15 30 14 25 13 C30 12 31 11 32 6Z" />
    </svg>
  );
}

/** One leaf of the book: `front` is a right-hand page, `back` the next left-hand page. */
function Leaf({ i, n, front, back, frontClass = "", backClass = "" }) {
  return (
    <div className="hinge" data-leaf={i}>
      <div className="leaf" style={{ "--z": `${(n - i) * 0.8}px` }}>
        <div className={`face front ${frontClass}`}>{front}<i className="shade" /></div>
        <div className={`face back ${backClass}`}>{back}<i className="shade" /></div>
      </div>
    </div>
  );
}

// golden dust drifting up past the book
const MOTES = Array.from({ length: 16 }, (_, i) => {
  const r = (k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { left: `${6 + r(1) * 88}%`, dur: `${8 + r(2) * 8}s`, delay: `${-r(3) * 14}s`, s: (0.5 + r(4) * 0.9).toFixed(2) };
});

const Folio = ({ n, side }) => <span className={`folio ${side}`}>{n}</span>;

export default function GrimoireStory() {
  const sectionRef = useRef(null);
  const openBookCall = useBookCall();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const tall = matchMedia("(max-width: 860px), (max-aspect-ratio: 11/10)");
    let scope = null;
    const splitters = [];

    const build = () => {
      scope?.revert();
      splitters.splice(0).forEach((s) => s.revert());
      const narrow = tall.matches;
      scope = createScope({ root: section }).add(() => {
        const hinges = [...section.querySelectorAll(".hinge")];
        const h1 = splitText(".grim-hero h1", { words: { wrap: "clip" } });
        splitters.push(h1);
        paintMagic(h1);

        const sigils = [...section.querySelectorAll(".face .sigil")].map((el) => svg.createDrawable(el.querySelectorAll("circle, path")));
        const spells = [...section.querySelectorAll(".spell-line")];
        sigils.forEach((d) => utils.set(d, { draw: "0 0" }));
        utils.set(spells, { clipPath: "inset(0% 100% 0% 0%)" });
        utils.set(".book-shift", { x: "-25%" });

        const tl = createTimeline({
          defaults: { ease: "inOutSine", duration: 700 },
          autoplay: onScroll({ target: section, enter: "top top", leave: "bottom bottom", sync: 0.15 }),
        });

        // 0 · the hero steps aside and the book comes to the lectern
        tl.add(".grim-hero", { opacity: [1, 0], y: [0, -60], filter: ["blur(0px)", "blur(8px)"], duration: 650, ease: "inQuad" }, 0)
          .add(".scroll-cue", { opacity: [1, 0], duration: 300 }, 0)
          .add(".book-place", narrow
            ? { y: ["16vh", "2vh"], rotateX: [30, 12], rotateZ: [-4, 0], scale: [0.78, 1], duration: 900, ease: "inOutQuad" }
            : { x: ["21vw", "0vw"], rotateX: [26, 14], rotateY: [-26, 0], rotateZ: [6, 0], scale: [0.84, 1], duration: 900, ease: "inOutQuad" }, 0)
          .add(".book-glow", { opacity: [0.35, 1], scale: [0.8, 1.1], duration: 900 }, 0);

        // 1 · the pages turn
        hinges.forEach((h, i) => {
          const at = FLIP_AT(i);
          tl.add(h, { rotateY: [0, -180], duration: 760, ease: "inOutQuad" }, at)
            .add(h, { "--shade": [{ to: 1, duration: 380, ease: "inQuad" }, { to: 0, duration: 380, ease: "outQuad" }] }, at);
        });
        // the closed book sits right of its spine; once open, the spread is centred (on phones the right page stays centred)
        if (!narrow) tl.add(".book-shift", { x: ["-25%", "0%"], duration: 760, ease: "inOutQuad" }, FLIP_AT(0));

        // 2 · every spell: its sigil draws itself, then the incantation writes itself
        sigils.forEach((d, k) => {
          // sigil k sits on the back of leaf k + 1, so that leaf's turn reveals it
          const at = FLIP_AT(k + 1) + 360;
          tl.add(d, { draw: ["0 0", "0 1"], duration: 560, delay: stagger(18), ease: "inOutQuad" }, at);
          tl.add(spells[k], { clipPath: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"], duration: 520, ease: "inOutSine" }, at + 160);
        });
        tl.add(".book-glow", { opacity: [1, 1], duration: 600 }, FLIP_AT(hinges.length) + 200);

        // the hero, once on load
        if (reduceMotion) return;
        utils.set(h1.words, { y: "110%" });
        utils.set([".grim-hero .mono", ".grim-hero p:not(.mono)", ".scroll-cue span"], { opacity: 0 });
        createTimeline({ delay: 120 })
          .add(".grim-hero .mono", { opacity: [0, 1], x: [-20, 0], duration: 900, ease: "outExpo" }, 0)
          .add(h1.words, { y: ["110%", "0%"], duration: 1200, delay: stagger(70), ease: "outExpo" }, 100)
          .add(".grim-hero p:not(.mono)", { opacity: [0, 1], y: [20, 0], duration: 1000, ease: "outExpo" }, 600)
          .add(".scroll-cue span", { opacity: [0, 1], duration: 900 }, 1200);
      });
    };

    build();
    tall.addEventListener("change", build);
    return () => {
      tall.removeEventListener("change", build);
      scope?.revert();
      splitters.forEach((s) => s.revert());
    };
  }, []);

  // Pages, in reading order. Leaf L: front = right page of spread L, back = left page of spread L + 1.
  const domains = CORE_DOMAINS;
  const leaves = [];
  leaves.push({
    frontClass: "cover",
    front: (
      <div className="cover-face">
        <div className="cover-frame">
          <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
          <Mark />
          <h3 className="cover-title">Grimoire</h3>
          <p className="cover-sub">Seven spells for modern business</p>
          <p className="cover-foot">Leezova · Indore</p>
        </div>
      </div>
    ),
    backClass: "endpaper",
    back: (
      <div className="page">
        <div className="ex-libris">
          <span>Ex libris</span>
          <strong>your next project</strong>
          <em>Whoever holds this book is entitled to one honest estimate.</em>
        </div>
      </div>
    ),
  });
  leaves.push({
    front: (
      <div className="page contents">
        <p className="kicker">Contents</p>
        <h3>The spells within</h3>
        <ol>
          {domains.map((d, k) => (
            <li key={d.name}><span>{ROMAN[k]}</span><b>{d.name}</b><i /><em>{(k + 1) * 2 + 1}</em></li>
          ))}
          <li><span>✦</span><b>Where they are cast</b><i /><em>17</em></li>
        </ol>
        <Folio n="ii" side="r" />
      </div>
    ),
    back: null,
  });
  domains.forEach((d, k) => {
    // the sigil goes on the back of the previous leaf, the spell on the front of this one
    leaves[leaves.length - 1].back = (
      <div className="page sigil-page">
        <p className="kicker">Spell {ROMAN[k]}</p>
        <Sigil kind={d.sigil} />
        <h4>{d.name}</h4>
        <Folio n={(k + 1) * 2 + 1} side="l" />
      </div>
    );
    leaves.push({
      front: (
        <div className="page spell-page">
          <p className="kicker"><Sigil kind={d.sigil} className="mini-sigil" />Spell {ROMAN[k]} · {d.name}</p>
          <h3 className="spell-line">{d.spell}</h3>
          <p className="divider" aria-hidden="true">✦</p>
          <p className="spell-text">{d.text}</p>
          <p className="ingredients-label">Ingredients</p>
          <div className="stamps">{d.stack.map((s) => <span key={s}>{s}</span>)}</div>
          <Folio n={(k + 1) * 2 + 2} side="r" />
        </div>
      ),
      back: null,
    });
  });
  leaves[leaves.length - 1].back = (
    <div className="page index-page">
      <p className="kicker">Index</p>
      <h3>Where these spells are cast</h3>
      <ul>{INDUSTRIES.map((ind) => <li key={ind.name}>{ind.name}</li>)}</ul>
      <Folio n="17" side="l" />
    </div>
  );

  return (
    <section className="story grim" ref={sectionRef} aria-label="Leezova's solutions, as a book of spells">
      <div className="stage">
        <div className="book-glow" aria-hidden="true" />
        <div className="motes" aria-hidden="true">
          {MOTES.map((m, i) => <i key={i} style={{ left: m.left, animationDuration: m.dur, animationDelay: m.delay, "--s": m.s }} />)}
        </div>
        <div className="book-place">
          <div className="book-shift">
            <div className="book-base">
              <div className="page finale">
                <p className="kicker">The last page</p>
                <h3>Your spell isn't in here?</h3>
                <p>We write new ones every week. Tell us what you need conjured and we'll tell you honestly how we'd build it.</p>
                <button className="btn" onClick={openBookCall}>Book a call <span className="arrow">→</span></button>
                <Folio n="18" side="r" />
              </div>
            </div>
            {leaves.map((l, i) => <Leaf key={i} i={i} n={leaves.length} {...l} />)}
          </div>
        </div>

        <header className="grim-hero">
          <p className="mono">Solutions</p>
          <h1>There's a <span className="magic">spell</span> for whatever you run.</h1>
          <p>
            Seven domains we know deeply and nine industries we've shipped into — each with patterns, pitfalls and
            shortcuts we've already learned the hard way. Turn the pages.
          </p>
        </header>
        <div className="scroll-cue mono"><span>Scroll to open the book <i /></span></div>
      </div>
    </section>
  );
}
