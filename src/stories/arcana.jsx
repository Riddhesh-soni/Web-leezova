/* ======================================================
   Tarot line art for the Work page. Every client is a
   major arcana card; the art is gold line work drawn on a
   120 × 150 grid so it can draw itself stroke by stroke.
   ====================================================== */

const f = (n) => +n.toFixed(2);
const polar = (cx, cy, r, deg) => [f(cx + Math.cos((deg * Math.PI) / 180) * r), f(cy + Math.sin((deg * Math.PI) / 180) * r)];

/** n spokes from radius r1 to r2, starting at `from` degrees */
const rays = (cx, cy, r1, r2, n, from = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = from + (i * 360) / n;
    return `M${polar(cx, cy, r1, a).join(" ")} L${polar(cx, cy, r2, a).join(" ")}`;
  }).join(" ");

/** a four-point sparkle */
const spark = (cx, cy, r) => {
  const q = r * 0.2;
  return `M${cx} ${f(cy - r)} Q${f(cx + q)} ${f(cy - q)} ${f(cx + r)} ${cy} Q${f(cx + q)} ${f(cy + q)} ${cx} ${f(cy + r)} Q${f(cx - q)} ${f(cy + q)} ${f(cx - r)} ${cy} Q${f(cx - q)} ${f(cy - q)} ${cx} ${f(cy - r)}Z`;
};

/** a five-point star */
const star5 = (cx, cy, r) =>
  "M" + Array.from({ length: 10 }, (_, i) => polar(cx, cy, i % 2 ? r * 0.42 : r, -90 + i * 36).join(" ")).join(" L") + "Z";

/** the big eight-point star: long cardinal points, shorter diagonals */
const star8 = (cx, cy) =>
  "M" + Array.from({ length: 16 }, (_, i) => polar(cx, cy, i % 2 ? 6.5 : i % 4 ? 15 : 27, -90 + i * 22.5).join(" ")).join(" L") + "Z";

/** a little wheel with three spokes */
const wheel = (cx, cy, r) => (
  <>
    <circle cx={cx} cy={cy} r={r} />
    <path d={rays(cx, cy, -r, r, 3, 0)} />
  </>
);

const corners = (r = 5.5) => <path d={[spark(15, 20, r), spark(105, 20, r), spark(15, 130, r), spark(105, 130, r)].join(" ")} />;

// leaves on the World's wreath: little slanted strokes between the two ellipses
const leaves = [200, 222, 244, 296, 318, 340, 20, 42, 64, 116, 138, 160]
  .map((a) => {
    const r = (d) => (d * Math.PI) / 180;
    const p = [f(60 + Math.cos(r(a)) * 25), f(72 + Math.sin(r(a)) * 40)];
    const q = [f(60 + Math.cos(r(a + 7)) * 30), f(72 + Math.sin(r(a + 7)) * 45)];
    return `M${p.join(" ")} L${q.join(" ")}`;
  })
  .join(" ");

export const ART = {
  sun: (
    <>
      <circle cx="60" cy="60" r="19" />
      <path d="M52.5 56.5 q2.5 -2.6 5 0 M62.5 56.5 q2.5 -2.6 5 0" />
      <path d="M52.5 64.5 q7.5 6.5 15 0" />
      <path d={rays(60, 60, 24, 39, 12)} />
      <path d={rays(60, 60, 24, 31, 12, -75)} />
      <path d="M12 124 H108 M12 134 H108 M22 124 v10 M42 124 v10 M62 124 v10 M82 124 v10 M100 124 v10" />
      <path d="M30 124 V110 M90 124 V110 M30 117 q-5 -1 -7 -5 M90 117 q5 -1 7 -5" />
      <circle cx="30" cy="104" r="3.2" />
      <circle cx="30" cy="104" r="6.6" />
      <circle cx="90" cy="104" r="3.2" />
      <circle cx="90" cy="104" r="6.6" />
    </>
  ),
  world: (
    <>
      <ellipse cx="60" cy="72" rx="30" ry="45" />
      <ellipse cx="60" cy="72" rx="25" ry="40" />
      <path d={leaves} />
      <path d="M53 25 l7 5 l7 -5 M53 119 l7 -5 l7 5" />
      <circle cx="60" cy="72" r="16" />
      <ellipse cx="60" cy="72" rx="7" ry="16" />
      <path d="M44 72 H76 M46.2 64 H73.8 M46.2 80 H73.8" />
      {corners()}
    </>
  ),
  chariot: (
    <>
      <path d="M30 42 Q60 24 90 42" />
      <path d="M34 40 V80 M86 40 V80" />
      <path d={[spark(47, 38, 3.2), spark(60, 34, 3.8), spark(73, 38, 3.2)].join(" ")} />
      <circle cx="60" cy="58" r="6" />
      <path d="M54 50 l2 -5 l4 3 l4 -3 l2 5" />
      <path d="M49 80 Q50 66 60 66 Q70 66 71 80" />
      <path d="M28 80 H92 L86 104 H34Z" />
      <path d={star5(60, 92, 6)} />
      {wheel(40, 110, 11)}
      {wheel(80, 110, 11)}
      <path d="M6 96 H22 M2 104 H18 M6 112 H22" />
      <path d="M16 124 H108" />
    </>
  ),
  hierophant: (
    <>
      <path d="M27 42 Q60 4 93 42" />
      <path d="M22 42 V122 M32 42 V122 M88 42 V122 M98 42 V122" />
      <path d="M18 42 H36 M84 42 H102 M18 122 H36 M84 122 H102" />
      <circle cx="60" cy="26" r="3.5" />
      <path d="M60 30 V106" />
      <path d="M53 42 H67 M49 52 H71 M45 62 H75" />
      <path d="M46 131 L74 113 M46 113 L74 131" />
      <circle cx="43" cy="133" r="3.6" />
      <circle cx="43" cy="111" r="3.6" />
      <path d="M74 113 l3 3 M70 115.6 l3 3 M74 131 l3 -3 M70 128.4 l3 -3" />
    </>
  ),
  magician: (
    <>
      <path d="M60 22 C65 15 76 15 76 22 C76 29 65 29 60 22 C55 15 44 15 44 22 C44 29 55 29 60 22Z" />
      <circle cx="60" cy="39" r="3" />
      <path d="M60 42 V78" />
      <circle cx="60" cy="81" r="3" />
      <path d={rays(60, 39, 6, 12, 8, -67.5)} />
      <path d="M12 98 H108 M18 98 V130 M102 98 V130 M12 98 Q14 106 20 106 M108 98 Q106 106 100 106" />
      <path d="M20 84 H32 Q31 93 26 93 Q21 93 20 84Z M26 93 V97 M22 97.5 H30" />
      <circle cx="46" cy="90" r="7" />
      <path d={star5(46, 90, 5.6)} />
      <path d="M64 94 H82 M82 90 V98 M82 94 H86" />
      <circle cx="88" cy="94" r="2" />
      <path d="M92 95 L103 86" />
      <circle cx="104.4" cy="84.8" r="1.8" />
    </>
  ),
  wheel: (
    <>
      <circle cx="60" cy="70" r="36" />
      <circle cx="60" cy="70" r="28" />
      <circle cx="60" cy="70" r="8" />
      <path d={rays(60, 70, 8, 28, 8)} />
      <path d={Array.from({ length: 8 }, (_, i) => spark(...polar(60, 70, 32, -67.5 + i * 45), 2.6)).join(" ")} />
      <path d="M46 118 L60 106 L74 118 M36 124 H84" />
      {corners(5)}
    </>
  ),
  star: (
    <>
      <path d={star8(60, 50)} />
      <circle cx="60" cy="50" r="4" />
      <path d={[spark(22, 30, 4.5), spark(98, 30, 4.5), spark(14, 60, 3.6), spark(106, 60, 3.6), spark(28, 86, 4), spark(92, 86, 4), spark(60, 92, 3.4)].join(" ")} />
      <path d="M12 116 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
      <path d="M18 126 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" />
      <path d="M30 136 q6 -4 12 0 t12 0 t12 0 t12 0 t12 0" />
    </>
  ),
};

/** The Star: the seventh card, the one the reader draws for their own project. */
export const STAR = { num: "XVII", name: "The Star", art: "star", who: "Your project", tint: "sun" };

/** The face of an arcana card. `draw` marks the art for a scroll reveal (see useReveal). */
export function ArcanaFace({ num, name, art, who, draw = false }) {
  return (
    <div className="t-face-in">
      <span className="t-num">{num}</span>
      <svg className="t-art" viewBox="0 0 120 150" aria-hidden="true" data-reveal={draw ? "draw" : undefined}>
        {ART[art]}
      </svg>
      <span className="t-name">{name}</span>
      <span className="t-who">{who}</span>
    </div>
  );
}

/** The back every card shares: gold tooling on violet, with the Leezova mark at its heart. */
export function CardBack() {
  return (
    <svg className="t-back-art" viewBox="0 0 100 162" aria-hidden="true">
      <rect x="5" y="5" width="90" height="152" rx="4.5" />
      <rect x="8.5" y="8.5" width="83" height="145" rx="2.5" />
      <path d="M50 17 L85 81 L50 145 L15 81Z" />
      <path d="M50 31 L75 81 L50 131 L25 81Z" />
      <path d={rays(50, 81, 20.5, 25.5, 16)} />
      <circle cx="50" cy="81" r="18" />
      <g transform="translate(50 81) scale(.72) translate(-32 -34)">
        <circle cx="32" cy="34" r="17" />
        <path className="fill wave" d="M15.5 37c5-4 10 3 16.5 0s11.5-4 16.5 0c-1.2 7.9-8 14-16.5 14S16.7 44.9 15.5 37z" />
      </g>
      <path className="fill" d={spark(50, 46, 4.2)} />
      <path className="fill" d={[spark(17, 19, 3), spark(83, 19, 3), spark(17, 143, 3), spark(83, 143, 3)].join(" ")} />
      <circle cx="50" cy="17" r="2.2" className="fill" />
      <circle cx="50" cy="145" r="2.2" className="fill" />
      <path className="fill" d="M53 110 A6 6 0 0 0 53 122 A7.5 7.5 0 0 1 53 110Z" />
    </svg>
  );
}
