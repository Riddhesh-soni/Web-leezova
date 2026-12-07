import { useState } from "react";
import { CONTACT } from "../content";

const EMAILJS = {
  service: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  template: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  key: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
};
const configured = Boolean(EMAILJS.service && EMAILJS.template && EMAILJS.key);
const EMPTY = { name: "", email: "", phone: "", message: "" };

/**
 * Sends through EmailJS when it's configured. Without it, the visitor's email app
 * opens with the message prefilled, so a lead is never lost to a setup problem.
 * `onChange(fields)` and `onStatus(status)` let a page react as the form fills and sends.
 */
export default function ContactForm({ onSent, onChange, onStatus, compact = false, initialMessage = "" }) {
  const [form, setFormState] = useState(() => ({ ...EMPTY, message: initialMessage }));
  const [state, setStateRaw] = useState({ status: "idle", note: "" });
  // report to the page from the event itself, so each keystroke is one batched update
  const setForm = (next) => {
    setFormState(next);
    onChange?.(next);
  };
  const setState = (next) => {
    setStateRaw(next);
    onStatus?.(next.status);
  };
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const data = {
      from_name: form.name.trim(),
      from_email: form.email.trim(),
      phone: form.phone.trim() || "Not provided",
      message: form.message.trim(),
    };
    // Same variable names the old site's EmailJS template used, so it keeps working
    data.description = data.message;
    data.subject = `New contact request from ${data.from_name}`;
    if (!configured) {
      const body = `${data.message}\n\n— ${data.from_name}\n${data.from_email}\n${data.phone}`;
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(`Project enquiry from ${data.from_name}`)}&body=${encodeURIComponent(body)}`;
      setState({ status: "ok", note: "Your email app should open with the message ready to send." });
      return;
    }
    setState({ status: "sending", note: "" });
    try {
      const emailjs = (await import("@emailjs/browser")).default;
      await emailjs.send(EMAILJS.service, EMAILJS.template, data, { publicKey: EMAILJS.key });
      setForm(EMPTY);
      setState({ status: "ok", note: "Thanks! We'll get back to you within one working day." });
      onSent?.();
    } catch {
      setState({
        status: "err",
        note: `That didn't go through. Please email ${CONTACT.email} or call ${CONTACT.phone}.`,
      });
    }
  }

  return (
    <form onSubmit={submit} className="contact-form" style={{ display: "grid", gap: 16 }}>
      <div className={compact ? "grid" : "grid grid-2"} style={{ gap: 16 }}>
        <div className="field">
          <label htmlFor="cf-name">Name</label>
          <input id="cf-name" name="name" required autoComplete="name" value={form.name} onChange={set} placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input id="cf-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={set} placeholder="you@company.com" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="cf-phone">Phone <span style={{ color: "var(--ink-3)", fontWeight: 500 }}>(optional)</span></label>
        <input id="cf-phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set} placeholder="+91" />
      </div>
      <div className="field">
        <label htmlFor="cf-message">What are you building?</label>
        <textarea id="cf-message" name="message" required value={form.message} onChange={set} placeholder="A few lines about your idea, timeline and team" />
      </div>
      {state.note && <p className={`form-note ${state.status === "err" ? "err" : "ok"}`} role="status">{state.note}</p>}
      <button className="btn btn-brand" type="submit" disabled={state.status === "sending"} style={{ justifySelf: "start" }}>
        {state.status === "sending" ? "Sending…" : "Send message"} <span className="arrow">→</span>
      </button>
    </form>
  );
}
