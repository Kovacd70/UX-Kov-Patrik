import { Link, useNavigate } from "react-router";
import { useReservation } from "../context/ReservationContext";
import Button from "./Button";

export default function Header() {
  const navigate = useNavigate();
  const { loggedIn } = useReservation();

  return (
    <header className="site-header">
      <nav aria-label="Hlavná navigácia">
        <Link className="nav-active" to="/">
          Podujatia
        </Link>
        <Link to={loggedIn ? "/zhrnutie" : "/prihlasenie"}>Moje rezervácie</Link>
        <a href="#main-content">Pomoc</a>
      </nav>
      <div className="header-actions">
        <Button tone="secondary" onClick={() => navigate("/prihlasenie")}>
          Prihlásiť sa
        </Button>
        <Button onClick={() => navigate("/registracia")}>Registrácia</Button>
      </div>
    </header>
  );
}
