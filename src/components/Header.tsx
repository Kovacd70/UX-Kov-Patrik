import { Link, useLocation, useNavigate } from "react-router";
import { useReservation } from "../context/ReservationContext";
import Button from "./Button";

export default function Header() {
  const navigate = useNavigate();
  const { loggedIn } = useReservation();
  const { pathname } = useLocation();

  return (
    <header className="site-header">
      <nav aria-label="Hlavná navigácia">
        {/* Aktuálna sekcia sa značí podčiarknutím a aria-current, nie vzhľadom tlačidla. */}
        <Link to="/" aria-current={pathname === "/" ? "page" : undefined}>
          Podujatia
        </Link>
        <Link to={loggedIn ? "/zhrnutie" : "/prihlasenie"}>Moje rezervácie</Link>
        <a href="#main-content">Pomoc</a>
      </nav>
      <div className="header-actions">
        {/* Po prihlásení sú obe tlačidlá neaktívne (podľa prototypu). */}
        <Button tone="secondary" disabled={loggedIn} onClick={() => navigate("/prihlasenie")}>
          Prihlásiť sa
        </Button>
        <Button disabled={loggedIn} onClick={() => navigate("/registracia")}>
          Registrácia
        </Button>
      </div>
    </header>
  );
}
