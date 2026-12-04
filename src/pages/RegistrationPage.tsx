import { useNavigate } from "react-router";
import AuthForm from "../components/AuthForm";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";
import { soldOutDate } from "../data/reservation";

export default function RegistrationPage() {
  const navigate = useNavigate();
  const { date, setUserMode } = useReservation();

  const finish = (loggedIn: boolean) => {
    setUserMode(loggedIn ? "logged-in" : "guest");
    navigate(!date ? "/" : date === soldOutDate ? "/vypredane" : "/plan-salu");
  };

  return (
    <>
      <PageTitle title="Registrácia" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <AuthForm register onSuccess={() => finish(true)} onGuest={() => finish(false)} />
      </main>
    </>
  );
}
