import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { animate, stagger } from "animejs";
import Logo from "./Logo";
import Footer from "./Footer";
import { NAV } from "./nav";
import { Starfield, Embers, PageVeil, Cursor, usePressGlow, useSpotlight } from "./Magic";
import { useBookCall } from "./BookCall";
import { reduceMotion } from "../lib/anim";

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
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  useSpotlight();
  usePressGlow();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <>
      <div className="sky" aria-hidden="true" />
      <Starfield />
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
