import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import ContactForm from "./ContactForm";
import { CONTACT } from "../content";
import { reduceMotion } from "../lib/anim";
import { getLenis } from "../workbench/motion";

const Ctx = createContext(() => {});
export const useBookCall = () => useContext(Ctx);

export function BookCallProvider({ children }) {
  const [open, setOpen] = useState(false);
  const openIt = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  return (
    <Ctx.Provider value={openIt}>
      {children}
      {open && <BookCallModal onClose={close} />}
    </Ctx.Provider>
  );
}

function BookCallModal({ onClose }) {
  const back = useRef(null);
  const card = useRef(null);
  const lastFocus = useRef(document.activeElement);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    getLenis()?.stop();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    card.current.querySelector("input")?.focus();
    if (!reduceMotion) {
      animate(back.current, { opacity: [0, 1], duration: 300, ease: "linear" });
      animate(card.current, { opacity: [0, 1], y: [40, 0], scale: [0.96, 1], duration: 700, ease: "outExpo" });
    }
    const restore = lastFocus.current;
    return () => {
      document.body.style.overflow = prev;
      getLenis()?.start();
      window.removeEventListener("keydown", onKey);
      restore?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="modal-back" ref={back} onMouseDown={(e) => e.target === back.current && onClose()}>
      <div className="modal" ref={card} data-lenis-prevent role="dialog" aria-modal="true" aria-labelledby="bc-title">
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <p className="mono" style={{ color: "var(--violet)", marginBottom: 10 }}>Book a call</p>
        <h2 id="bc-title">Tell us what you'd like <span className="magic">conjured</span>.</h2>
        <p style={{ color: "var(--ink-2)", margin: "8px 0 24px" }}>
          We'll reply within one working day to set up a call. Prefer to talk now?{" "}
          <a href={CONTACT.phoneHref} style={{ color: "var(--violet)", fontWeight: 600 }}>{CONTACT.phone}</a>
        </p>
        <ContactForm compact />
      </div>
    </div>
  );
}
