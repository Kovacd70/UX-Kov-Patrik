import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import Header from "./Header";

export default function AppLayout() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  // Po zmene stránky presunieme fokus na hlavný obsah, aby klávesnica a čítačka
  // obrazovky pokračovali na novej stránke. Pri prvom načítaní fokus nekradneme.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    document.getElementById("main-content")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Preskočiť na obsah
      </a>
      <Header />
      <Outlet />
    </div>
  );
}
