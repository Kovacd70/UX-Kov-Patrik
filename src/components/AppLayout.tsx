import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";
import Header from "./Header";

export default function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    document.getElementById("main-content")?.focus();
  }, [location.pathname]);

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
