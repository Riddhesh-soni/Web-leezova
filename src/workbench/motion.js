/**
 * One motion loop for the Workbench pages.
 *
 * Each frame runs, in order: Lenis → three.js scenes → everything else → the anime.js engine.
 * anime's own requestAnimationFrame loop is switched off while these pages are mounted
 * (engine.useDefaultMainLoop = false) and handed back when they unmount, so Home keeps
 * working exactly as before.
 *
 * With prefers-reduced-motion there is no Lenis (native scrolling) and callers skip
 * scroll-linked motion; the loop still ticks the anime engine for instant state changes.
 */
import Lenis from "lenis";
import { engine } from "animejs";
import { reduceMotion } from "../lib/anim";

export const ORDER = { scene: 10, ui: 20 };

const tickers = [];
let lenis = null;
let raf = 0;
let users = 0;
let last = 0;

/** Live scroll state, updated by Lenis (or native scroll when reduced motion is on). */
export const scroll = { y: 0, velocity: 0, progress: 0 };

export const getLenis = () => lenis;

/** Register `fn(time, dt)` to run every frame. Lower `order` runs first. Returns a disposer. */
export function addTicker(fn, order = ORDER.ui) {
  const t = { fn, order };
  tickers.push(t);
  tickers.sort((a, b) => a.order - b.order);
  return () => {
    const i = tickers.indexOf(t);
    if (i >= 0) tickers.splice(i, 1);
  };
}

function frame(time) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.1, (time - (last || time)) / 1000);
  last = time;
  if (lenis) {
    lenis.raf(time);
  } else {
    scroll.y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scroll.progress = max > 0 ? scroll.y / max : 0;
  }
  for (let i = 0; i < tickers.length; i++) tickers[i].fn(time, dt);
  engine.update();
}

/**
 * Same-page #anchor links: glide there with Lenis (or jump, with reduced motion) and update the
 * URL without a router navigation, so the browser's own jump and the router don't fight it.
 */
function onAnchorClick(e) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.("a[href*='#']");
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
  const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
  if (!el) return;
  e.preventDefault();
  history.replaceState(history.state, "", url.hash);
  if (lenis) lenis.scrollTo(el, { offset: -96 });
  else window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 96);
}

/** Start the shared loop (ref-counted). Returns a stop function. */
export function startMotion() {
  users++;
  if (users === 1) {
    if (!reduceMotion) {
      lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
      lenis.on("scroll", (l) => {
        scroll.y = l.scroll;
        scroll.velocity = l.velocity;
        scroll.progress = l.progress;
      });
    }
    document.addEventListener("click", onAnchorClick);
    engine.useDefaultMainLoop = false;
    if (engine.reqId) {
      cancelAnimationFrame(engine.reqId);
      engine.reqId = 0;
    }
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    users--;
    if (users > 0) return;
    cancelAnimationFrame(raf);
    raf = 0;
    document.removeEventListener("click", onAnchorClick);
    lenis?.destroy();
    lenis = null;
    engine.useDefaultMainLoop = true;
    engine.wake();
  };
}

/** Jump to the top (used on route change). */
export function resetScroll() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

/** Jump to an element (used for /page#anchor links), clearing the fixed navbar. */
export function scrollToElement(el) {
  if (lenis) lenis.scrollTo(el, { offset: -96, immediate: true, force: true });
  else window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 96);
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * How far the reader is through `el`.
 *  "pin"  — 0 when the element's top reaches the top of the viewport, 1 when its bottom reaches
 *           the bottom (for tall sections with a sticky stage)
 *  "pass" — 0 when the top enters at the bottom of the viewport, 1 when the bottom leaves at the top
 */
export function progressOf(el, mode = "pass") {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (mode === "pin") return clamp01(-r.top / Math.max(1, r.height - vh));
  return clamp01((vh - r.top) / (r.height + vh));
}
