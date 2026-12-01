import { useLayoutEffect } from "react";
import { animate, splitText, stagger, utils, onScroll, createScope, svg } from "animejs";

export const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Run `fn(el)` once, the first time each element scrolls into view. Returns a disposer. */
export function onEnter(els, fn, threshold = 0.25) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        io.unobserve(en.target);
        fn(en.target);
      }
    },
    { threshold }
  );
  [].concat(els).filter(Boolean).forEach((el) => io.observe(el));
  return () => io.disconnect();
}

/** Sprinkle sparkles at a screen position (rendered by <Sparkles /> in Magic.jsx). */
export function burst(x, y, n = 14, spread = 1) {
  window.dispatchEvent(new CustomEvent("sparkle", { detail: { x, y, n, spread } }));
}

// The brand gradient (teal → sky → violet → rose), sampled per letter
const BRAND = [[92, 225, 207], [127, 203, 255], [169, 155, 255], [255, 148, 203]];
export function brandAt(k) {
  const f = Math.min(0.9999, Math.max(0, k)) * (BRAND.length - 1);
  const i = Math.floor(f), t = f - i, a = BRAND[i], b = BRAND[i + 1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * t)).join(",")})`;
}

/**
 * background-clip:text can't reach into split letters, so once a heading is split,
 * the `.magic` word gets its gradient back one letter (or one word) at a time.
 */
export function paintMagic(split) {
  const chars = (split.chars || []).filter((c) => c.closest(".magic"));
  const words = (split.words || []).filter((w) => w.closest(".magic"));
  if (!chars.length && !words.length) return;
  const roots = new Set([...chars, ...words].map((el) => el.closest(".magic")));
  roots.forEach((r) => r.classList.add("magic-split"));
  if (chars.length) {
    chars.forEach((c, i) => (c.style.color = brandAt(i / Math.max(1, chars.length - 1))));
  } else {
    words.forEach((w) => w.classList.add("magic-piece"));
  }
}

/** Every stroked shape inside `el`, ready for anime's `draw` property. */
export function drawables(el) {
  return svg.createDrawable(el.querySelectorAll("path, circle, line, polyline, polygon, ellipse, rect"));
}

/**
 * Wires every `[data-reveal]` element inside `ref` to an anime.js entrance.
 *   up      — fades and rises
 *   chars   — characters rise out of a mask
 *   words   — words rise out of a mask
 *   stagger — direct children rise one after another
 *   count   — counts up to data-count, with optional data-suffix
 *   light   — words light up as the element scrolls through (scroll-synced)
 *   line    — draws itself left to right
 *   vline   — grows downward with the reader (scroll-synced)
 *   draw    — every stroke in an SVG draws itself
 */
export function useReveal(ref, deps = []) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const splitters = [];
    const disposers = [];

    const scope = createScope({ root }).add(() => {
      const els = [...root.querySelectorAll("[data-reveal]")];
      for (const el of els) {
        const kind = el.dataset.reveal;
        const delay = +(el.dataset.delay || 0);

        if (reduceMotion) {
          if (kind === "count") el.textContent = el.dataset.count + (el.dataset.suffix || "");
          if (kind === "chars" || kind === "words") paintMagic(splitText(el, { [kind]: true }));
          continue;
        }

        if (kind === "up") {
          utils.set(el, { opacity: 0, y: 40 });
          disposers.push(onEnter(el, () =>
            animate(el, { opacity: 1, y: 0, duration: 1000, delay, ease: "outExpo" })
          , 0.15));
        } else if (kind === "stagger") {
          const kids = [...el.children];
          utils.set(kids, { opacity: 0, y: 50 });
          disposers.push(onEnter(el, () =>
            animate(kids, { opacity: 1, y: 0, duration: 1100, delay: stagger(90, { start: delay }), ease: "outExpo" })
          , 0.12));
        } else if (kind === "chars" || kind === "words") {
          const split = splitText(el, { [kind]: { wrap: "clip" } });
          splitters.push(split);
          paintMagic(split);
          const parts = split[kind];
          utils.set(parts, { y: "110%" });
          disposers.push(onEnter(el, () =>
            animate(parts, {
              y: ["110%", "0%"],
              rotate: kind === "chars" ? [10, 0] : 0,
              duration: 1200,
              delay: stagger(kind === "chars" ? 24 : 60, { start: delay }),
              ease: "outExpo",
            })
          , 0.2));
        } else if (kind === "count") {
          const target = +el.dataset.count;
          const suffix = el.dataset.suffix || "";
          el.textContent = "0" + suffix;
          disposers.push(onEnter(el, () => {
            const o = { v: 0 };
            animate(o, {
              v: target, duration: 1800, delay, ease: "outExpo",
              onUpdate: () => (el.textContent = Math.round(o.v) + suffix),
            });
          }, 0.4));
        } else if (kind === "light") {
          const split = splitText(el, { words: true });
          splitters.push(split);
          paintMagic(split);
          animate(split.words, {
            opacity: [0.14, 1],
            delay: stagger(60),
            ease: "linear",
            autoplay: onScroll({ target: el, enter: "85% top", leave: "40% bottom", sync: 0.3 }),
          });
        } else if (kind === "line") {
          utils.set(el, { scaleX: 0, transformOrigin: "0% 50%" });
          disposers.push(onEnter(el, () => animate(el, { scaleX: 1, duration: 1300, delay, ease: "inOutExpo" }), 0.1));
        } else if (kind === "vline") {
          utils.set(el, { transformOrigin: "50% 0%" });
          animate(el, {
            scaleY: [0, 1],
            ease: "linear",
            autoplay: onScroll({ target: el, enter: "80% top", leave: "60% bottom", sync: 0.25 }),
          });
        } else if (kind === "draw") {
          const strokes = drawables(el);
          utils.set(strokes, { draw: "0 0" });
          disposers.push(onEnter(el, () =>
            animate(strokes, { draw: ["0 0", "0 1"], duration: 1800, delay: stagger(70, { start: delay }), ease: "inOutQuad" })
          , 0.2));
        }
      }
    });

    return () => {
      disposers.forEach((d) => d());
      scope.revert();
      splitters.forEach((s) => s.revert());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
