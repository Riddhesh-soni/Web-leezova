import { useRef, useState } from "react";
import Seo from "../components/Seo";
import ContactForm from "../components/ContactForm";
import FormSigil from "../components/FormSigil";
import { CONTACT } from "../content";
import { useReveal } from "../lib/anim";
import "./pages.css";

const EMPTY = { name: "", email: "", phone: "", message: "" };

export default function Contact() {
  const ref = useRef(null);
  const [fields, setFields] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  useReveal(ref);
  return (
    <div ref={ref}>
      <Seo title="Contact" path="/contact" description={`Talk to Leezova Technologies about your project. Email ${CONTACT.email} or call ${CONTACT.phone}.`} />
      <section className="page-hero" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <p className="mono sec-label" data-reveal="up">Contact</p>
          <h1 data-reveal="words">Start your <span className="magic">journey</span> with us.</h1>
          <p data-reveal="up" data-delay="300">
            Tell us about your vision. Every field you fill lights part of the circle — complete it, and we'll reply within
            one working day.
          </p>
        </div>
      </section>
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap contact-grid">
          <div className="card form-card" data-reveal="up" data-delay="150">
            <h2>What are we building?</h2>
            <ContactForm onChange={setFields} onStatus={setStatus} />
          </div>
          <div className="sigil-wrap" data-reveal="up" data-delay="250">
            <FormSigil fields={fields} status={status} />
          </div>
        </div>
      </section>
    </div>
  );
}
