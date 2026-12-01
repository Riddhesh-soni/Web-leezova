import { splitText, stagger, utils } from "animejs";
import { paintMagic } from "../lib/anim";

/**
 * Adds a caption's entrance to a scroll timeline. `pace` < 1 squeezes it into less scroll.
 * Animates .cap-idx, the words of .cap-title, .cap-text, any .cap-extra and the .chip row.
 */
export function captionIn(el, at, tl, splitters, pace = 1) {
  const k = (v) => v * pace;
  const split = splitText(el.querySelector(".cap-title"), { words: { wrap: "clip" } });
  splitters.push(split);
  paintMagic(split);
  const idx = el.querySelector(".cap-idx");
  const text = el.querySelector(".cap-text");
  const extras = [...el.querySelectorAll(".cap-extra")];
  const chips = [...el.querySelectorAll(".chip")];
  utils.set(split.words, { y: "110%" });
  utils.set([el, idx, text, ...extras, ...chips].filter(Boolean), { opacity: 0 });
  tl.add(el, { opacity: [0, 1], duration: k(150), ease: "linear" }, at - k(50))
    .add(idx, { opacity: [0, 1], x: [-24, 0], duration: k(300), ease: "outQuad" }, at)
    .add(split.words, { y: ["110%", "0%"], duration: k(450), delay: stagger(k(40)), ease: "outQuart" }, at + k(60));
  if (extras.length) tl.add(extras, { opacity: [0, 1], y: [18, 0], duration: k(350), delay: stagger(k(60)), ease: "outQuad" }, at + k(180));
  if (text) tl.add(text, { opacity: [0, 1], y: [24, 0], duration: k(350), ease: "outQuad" }, at + k(220));
  if (chips.length) tl.add(chips, { opacity: [0, 1], scale: [0.6, 1], duration: k(300), delay: stagger(k(30)), ease: "outBack" }, at + k(320));
}

export function captionOut(el, at, tl, pace = 1) {
  tl.add(el, { opacity: [1, 0], y: [0, -40], filter: ["blur(0px)", "blur(6px)"], duration: 350 * pace, ease: "inQuad" }, at);
}
