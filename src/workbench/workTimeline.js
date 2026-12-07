/**
 * The featured-work scroll timeline, shared by the page (panel + pins) and the three.js scene,
 * so both agree on which project is showing and how far its screen is exploded.
 *
 * Each project gets an equal slice of the pinned section:
 *   0.00–0.10  turn in (from edge-on)     0.10–0.38  explode
 *   0.38–0.70  hold, pins are live        0.70–0.88  collapse
 *   0.88–1.00  turn away (edge-on)
 * The first project starts facing you and the last one stays.
 */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ramp = (v, a, b) => clamp01((v - a) / (b - a));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function workTimeline(p, n) {
  const f = clamp01(p) * n;
  const index = Math.min(n - 1, Math.floor(f));
  const t = f - index;
  const first = index === 0;
  const last = index === n - 1;
  const explode = ease(ramp(t, 0.1, 0.38)) * (1 - ease(ramp(t, 0.7, 0.88)));
  // turn: +1 → edge-on before arriving, 0 → facing, -1 → edge-on after leaving
  let turn = 0;
  if (!first && t < 0.1) turn = 1 - ease(ramp(t, 0, 0.1));
  if (!last && t > 0.88) turn = -ease(ramp(t, 0.88, 1));
  return { index, t, explode, turn, pinsLive: explode > 0.55 };
}
