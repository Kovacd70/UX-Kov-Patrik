import { useNavigate } from "react-router";
import AuthForm from "../components/AuthForm";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";
import { soldOutDate } from "../data/reservation";

export default function LoginPage() {
  const navigate = useNavigate();
  const { date, setUserMode } = useReservation();

  const finish = (loggedIn: boolean) => {
    setUserMode(loggedIn ? "logged-in" : "guest");
    navigate(!date ? "/" : date === soldOutDate ? "/vypredane" : "/plan-salu");
  };

  return (
    <>
      <PageTitle title="Prihlásenie" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <AuthForm onSuccess={() => finish(true)} onGuest={() => finish(false)} />
      </main>
    </>
  );
}
