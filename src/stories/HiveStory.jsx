import { useLayoutEffect, useRef } from "react";
import { createTimeline, onScroll, splitText, stagger, utils, createScope } from "animejs";
import { createHiveScene } from "./hiveScene";
import { ERP_MODULES, ERP_NAME } from "../content";
import { reduceMotion, paintMagic } from "../lib/anim";
import { captionIn, captionOut } from "./captions";
import "./story.css";

const CHAPTERS = ["Chaos", "Order", "Connected", "Live"];

export default function HiveStory() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const scene = createHiveScene({ canvas: canvasRef.current, stage: stageRef.current, modules: ERP_MODULES, reduceMotion });
    if (!scene) {
      section.classList.add("no-gl");
      return;
    }
    const { H } = scene;
    const splitters = [];
    const io = new IntersectionObserver(([en]) => scene.setVisible(en.isIntersecting), { rootMargin: "100px" });
    io.observe(section);

    const scope = createScope({ root: section }).add(() => {
      const caps = [...section.querySelectorAll(".caption")];
      const dots = [...section.querySelectorAll(".chapters li")];
      let chapter = -1;
      const tl = createTimeline({
        defaults: { ease: "inOutSine", duration: 1000 },
        autoplay: onScroll({ target: section, enter: "top top", leave: "bottom bottom", sync: 0.12 }),
        onUpdate: (self) => {
          const ms = self.progress * self.duration;
          const next = ms < 900 ? 0 : ms < 4200 ? 1 : ms < 6300 ? 2 : 3;
          if (next === chapter) return;
          chapter = next;
          dots.forEach((d, i) => d.classList.toggle("on", i === next));
        },
      });
      tl.add(".hive-head", { opacity: [1, 0], y: [0, -60], filter: ["blur(0px)", "blur(8px)"], duration: 700, ease: "inQuad" }, 400)
        .add(".scroll-cue", { opacity: [1, 0], duration: 300 }, 0)
        .add(H, { order: [0, 1], duration: 3200, ease: "linear" }, 600);
      captionIn(caps[0], 1200, tl, splitters);
      captionOut(caps[0], 4000, tl);
      tl.add(H, { link: [0, 1], duration: 1400, ease: "inOutQuad" }, 4100);
      captionIn(caps[1], 4500, tl, splitters);
      captionOut(caps[1], 6100, tl);
      tl.add(H, { live: [0, 1], duration: 1500, ease: "inOutQuad" }, 6300);
      captionIn(caps[2], 6800, tl, splitters);
      tl.add(H, { live: [1, 1], duration: 900 }, 7900);

      const h1 = splitText(".hive-head h1", { words: { wrap: "clip" } });
      splitters.push(h1);
      paintMagic(h1);
      if (reduceMotion) return;
      utils.set(h1.words, { y: "110%" });
      utils.set([".hive-head .mono", ".hive-head p:not(.mono)"], { opacity: 0 });
      createTimeline({ delay: 100 })
        .add(".hive-head .mono", { opacity: [0, 1], x: [-20, 0], duration: 900, ease: "outExpo" }, 0)
        .add(h1.words, { y: ["110%", "0%"], duration: 1200, delay: stagger(60), ease: "outExpo" }, 100)
        .add(".hive-head p:not(.mono)", { opacity: [0, 1], y: [20, 0], duration: 1000, ease: "outExpo" }, 600);
    });

    return () => {
      io.disconnect();
      scope.revert();
      splitters.forEach((s) => s.revert());
      scene.dispose();
    };
  }, []);

  return (
    <section className="story hive" ref={sectionRef} aria-label={`How ${ERP_NAME} replaces scattered tools`}>
      <div className="stage" ref={stageRef}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <header className="hive-head">
          <p className="mono">Products · {ERP_NAME}</p>
          <h1>From chaos, <span className="magic">order</span>.</h1>
          <p>
            Most teams we meet run HR on spreadsheets, paper registers and WhatsApp threads. {ERP_NAME} turns the mess
            into one system — scroll to watch it happen.
          </p>
        </header>

        <div className="caption cap-left">
          <span className="mono cap-idx">01 — Order from chaos</span>
          <h2 className="cap-title">Every scrap becomes a module.</h2>
          <p className="cap-text">
            Spreadsheets become employee records. Paper registers become attendance. WhatsApp approvals become a leave
            workflow. Manual PF maths becomes payroll.
          </p>
          <div className="chips">{["Employees", "Attendance", "Leave", "Payroll"].map((c) => <span className="chip" key={c}>{c}</span>)}</div>
        </div>
        <div className="caption cap-left">
          <span className="mono cap-idx">02 — Connected</span>
          <h2 className="cap-title">And every module talks to the others.</h2>
          <p className="cap-text">
            Attendance feeds payroll. Leave updates attendance. Face ID verifies every check-in. Reports update
            themselves, so month-end stops being an event.
          </p>
          <div className="chips">{["One database", "Role-based access", "JWT auth"].map((c) => <span className="chip" key={c}>{c}</span>)}</div>
        </div>
        <div className="caption cap-left">
          <span className="mono cap-idx">03 — Live</span>
          <h2 className="cap-title">Run the whole team from one screen.</h2>
          <p className="cap-text">
            PF, ESI and PT calculated automatically, payslips generated on demand and dashboards that are always current —
            on the web and on every phone.
          </p>
          <div className="chips">{["PF / ESI / PT", "PDF payslips", "Web + mobile"].map((c) => <span className="chip" key={c}>{c}</span>)}</div>
        </div>

        <ol className="chapters mono show" aria-hidden="true">
          {CHAPTERS.map((c, i) => <li key={c} className={i === 0 ? "on" : ""}><i />{c}</li>)}
        </ol>
        <div className="scroll-cue mono"><span>Scroll to sort it out <i /></span></div>
      </div>
    </section>
  );
}
