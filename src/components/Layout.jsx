import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { animate, stagger } from "animejs";
import Logo from "./Logo";
import Footer from "./Footer";
import { NAV } from "./nav";
import { Embers, PageVeil, Cursor, usePressGlow, useSpotlight } from "./Magic";
import { useBookCall } from "./BookCall";
import { reduceMotion } from "../lib/anim";
import { isWorkbenchRoute } from "../workbench/routes";
import { resetScroll, scrollToElement, startMotion } from "../workbench/motion";
import "../workbench/theme.css";

export { NAV };

function Nav() {
  const openBookCall = useBookCall();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    if (!menu || reduceMotion) return;
    animate(menuRef.current.children, { opacity: [0, 1], y: [30, 0], delay: stagger(60), duration: 700, ease: "outExpo" });
  }, [menu]);

  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <Link to="/" aria-label="Leezova home"><Logo /></Link>
          <nav className="nav-links" aria-label="Main">
            {NAV.map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          </nav>
          <div className="nav-right">
            <button className="btn btn-sm" onClick={openBookCall}>Book a call</button>
            <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><span /></button>
          </div>
        </div>
      </header>
      {menu && (
        <div className="mobile-menu" ref={menuRef}>
          <NavLink to="/" end>Home</NavLink>
          {NAV.map((n) => <NavLink key={n.to} to={n.to}>{n.label}</NavLink>)}
          <button className="btn" style={{ marginTop: 24, justifySelf: "start", width: "fit-content" }} onClick={openBookCall}>Book a call →</button>
        </div>
      )}
    </>
  );
}

export default function Layout() {
  const { pathname, hash } = useLocation();
  const mainRef = useRef(null);
  // The Workbench pages get Lenis and the shared motion loop; the theme itself is light everywhere
  const workbench = isWorkbenchRoute(pathname);
  useSpotlight();
  usePressGlow();

  // One Lenis instance and one shared rAF loop, only while a Workbench page is open
  useEffect(() => (workbench ? startMotion() : undefined), [workbench]);

  // New page: back to the top, or to its #anchor once the (lazy) page has rendered it
  useEffect(() => {
    if (!hash) return resetScroll();
    let tries = 0, raf = 0;
    const go = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) scrollToElement(el);
      else if (tries++ < 90) raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [pathname, hash]);
  return (
    <>
      <a href="#main" className="sr-only">Skip to content</a>
      <Nav />
      <main id="main" ref={mainRef}>
        <Outlet />
      </main>
      <Footer />
      <Embers />
      <Cursor />
      <PageVeil main={mainRef} />
    </>
  );
}
