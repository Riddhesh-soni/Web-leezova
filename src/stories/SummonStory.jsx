import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { createTimeline, onScroll, splitText, stagger, utils, createScope } from "animejs";
import { createSummonScene } from "./summonScene";
import { STACK } from "../content";
import { reduceMotion, paintMagic } from "../lib/anim";
import { captionIn, captionOut } from "./captions";
import { useBookCall } from "../components/BookCall";
import "./story.css";

const CHAPTERS = ["Ingredients", "Craft", "Magic", "Live"];

export default function SummonStory() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const tipRef = useRef(null);
  const openBookCall = useBookCall();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const tip = tipRef.current;
    const scene = createSummonScene({
      canvas: canvasRef.current,
      stage: stageRef.current,
      stack: STACK,
      reduceMotion,
      onHover(item, x, y) {
        tip.classList.toggle("on", !!item);
        if (item) {
          tip.textContent = item.name;
          if (x != null) tip.style.transform = `translate(${x + 16}px, ${y + 14}px)`;
        }
      },
    });
    if (!scene) {
      section.classList.add("no-gl");
      return;
    }
    const { S, I } = scene;
    const splitters = [];
    const io = new IntersectionObserver(([en]) => scene.setVisible(en.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    const scope = createScope({ root: section }).add(() => {
      const caps = [...section.querySelectorAll(".caption")];
      const dots = [...section.querySelectorAll(".chapters li")];
      let chapter = -2;
      const setChapter = (p) => {
        const ms = p * story.duration;
        const next = ms < 700 ? -1 : ms < 4100 ? 0 : ms < 5800 ? 1 : ms < 8700 ? 2 : 3;
        if (next === chapter) return;
        chapter = next;
        dots.forEach((d, i) => d.classList.toggle("on", i === next));
        section.querySelector(".chapters").classList.toggle("show", next >= 0);
      };

      const story = createTimeline({
        defaults: { ease: "inOutSine", duration: 1000 },
        autoplay: onScroll({ target: section, enter: "top top", leave: "bottom bottom", sync: 0.12 }),
        onUpdate: (tl) => setChapter(tl.progress),
      });

      story
        // 0 · the hero steps aside
        .add(".summon-hero", { opacity: [1, 0], y: [0, -70], filter: ["blur(0px)", "blur(10px)"], duration: 800, ease: "inQuad" }, 0)
        .add(".scroll-cue", { opacity: [1, 0], duration: 300 }, 0)
        .add(S, { hero: [1, 0], duration: 1100 }, 0)
        // 1 · the ingredients dive into the orb, one by one
        .add(S, { pour: [0, 1], duration: 3600, ease: "linear" }, 500);
      captionIn(caps[0], 900, story, splitters);
      captionOut(caps[0], 3800, story);
      story
        // 2 · the circle ignites
        .add(S, { brew: [0, 1], duration: 1300, ease: "inOutQuad" }, 4000);
      captionIn(caps[1], 4500, story, splitters);
      captionOut(caps[1], 5700, story);
      story
        // 3 · the orb releases the light, and the light builds the product
        .add(S, { rise: [0, 1], duration: 2600, ease: "inOutSine" }, 5800)
        .add(S, { build: [0, 1], duration: 1500, ease: "linear" }, 7300);
      captionIn(caps[2], 6200, story, splitters);
      captionOut(caps[2], 8600, story);
      story
        // 4 · the product comes alive
        .add(S, { live: [0, 1], duration: 1500, ease: "inOutQuad" }, 8800)
        .add(S, { exit: [0, 1], duration: 1000, ease: "inQuad" }, 8800);
      captionIn(caps[3], 9300, story, splitters);
      story.add(S, { live: [1, 1], duration: 900 }, 10300);

      // Intro, once on load: the circle draws itself, the stack fans out, the headline rises
      const h1 = splitText(".summon-hero h1", { chars: { wrap: "clip" } });
      splitters.push(h1);
      paintMagic(h1);
      if (reduceMotion) {
        Object.assign(I, { ring: 1, spin: 0, y: 0, scale: 1, circle: 1 });
        return;
      }
      utils.set(h1.chars, { y: "110%" });
      utils.set([".summon-hero .eyebrow", ".summon-hero p", ".summon-hero .ctas > *", ".scroll-cue span"], { opacity: 0 });
      createTimeline({ delay: 150 })
        .add(I, { circle: [0, 1], duration: 2400, ease: "inOutQuart" }, 0)
        .add(I, { ring: [0, 1], spin: [-2.4, 0], duration: 2600, ease: "outExpo" }, 900)
        .add(I, { y: [-2.4, 0], scale: [0.75, 1], duration: 2200, ease: "outExpo" }, 0)
        .add(".summon-hero .eyebrow", { opacity: [0, 1], x: [-20, 0], duration: 900, ease: "outExpo" }, 200)
        .add(h1.chars, { y: ["110%", "0%"], rotate: [8, 0], duration: 1300, delay: stagger(22), ease: "outExpo" }, 300)
        .add(".summon-hero p", { opacity: [0, 1], y: [24, 0], duration: 1000, ease: "outExpo" }, 900)
        .add(".summon-hero .ctas > *", { opacity: [0, 1], y: [24, 0], delay: stagger(90), duration: 1000, ease: "outExpo" }, 1050)
        .add(".scroll-cue span", { opacity: [0, 1], duration: 900 }, 1500);
    });

    return () => {
      io.disconnect();
      scope.revert();
      splitters.forEach((s) => s.revert());
      scene.dispose();
    };
  }, []);

  return (
    <section className="story summon" ref={sectionRef} aria-label="How Leezova turns a tech stack into a product">
      <div className="stage" ref={stageRef}>
        <canvas ref={canvasRef} aria-hidden="true" />

        <div className="summon-hero">
          <p className="eyebrow mono"><span className="pulse" />Software studio · Indore, India</p>
          <h1>Your idea, <span className="magic">conjured</span> into software.</h1>
          <p>
            Leezova Technologies builds web platforms, mobile apps and ERP systems — and gives growing teams the
            developers to build them. Bring the idea. We'll bring the magic.
          </p>
          <div className="ctas">
            <button className="btn" onClick={openBookCall}>Book a call <span className="arrow">→</span></button>
            <Link className="btn btn-ghost" to="/trustedBy">See our work</Link>
          </div>
        </div>

        <div className="caption cap-left">
          <span className="mono cap-idx">01 — The ingredients</span>
          <h2 className="cap-title">Every spell starts with the right ingredients.</h2>
          <p className="cap-text">
            Python and Django for backends that carry weight. Java and Spring Boot for enterprise scale. React and React
            Native for every screen. Chosen for your problem — never out of habit.
          </p>
          <div className="chips">
            {["Python", "Django", "Java", "Spring Boot", "React", "PostgreSQL", "AWS"].map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>

        <div className="caption cap-right">
          <span className="mono cap-idx">02 — The craft</span>
          <h2 className="cap-title">Then we work the craft.</h2>
          <p className="cap-text">
            Architecture, UI/UX, code reviews and automated tests, woven together in two-week sprints — so you watch the
            product take shape instead of waiting for it.
          </p>
          <div className="chips">
            {["Architecture", "UI / UX", "Agile sprints", "Code review", "CI / CD"].map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>

        <div className="caption cap-left cap-top">
          <span className="mono cap-idx">03 — The magic part</span>
          <h2 className="cap-title">Out comes a product, not a pile of code.</h2>
          <p className="cap-text">
            Websites, mobile apps, SaaS platforms and ERP systems — designed, built and shipped to the web, the App Store
            and the Play Store.
          </p>
          <div className="chips">
            {["Web", "iOS", "Android", "SaaS", "ERP"].map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>

        <div className="caption cap-left">
          <span className="mono cap-idx">04 — And it keeps running</span>
          <h2 className="cap-title">Live, monitored, looked after.</h2>
          <p className="cap-text">
            Launch day is the start, not the finish. We monitor, maintain and upgrade what we build — around the clock if
            you need it.
          </p>
          <div className="chips">
            {["24/7 support", "Monitoring", "Upgrades", "New features"].map((c) => <span className="chip" key={c}>{c}</span>)}
          </div>
        </div>

        <ol className="chapters mono" aria-hidden="true">
          {CHAPTERS.map((c, i) => <li key={c}><i />{String(i + 1).padStart(2, "0")} {c}</li>)}
        </ol>
        <div className="scroll-cue mono"><span>Scroll to summon <i /></span></div>
      </div>
      <div className="stack-tip mono" ref={tipRef} aria-hidden="true" />
    </section>
  );
}
