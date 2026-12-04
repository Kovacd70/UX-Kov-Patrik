import { useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import PageTitle from "../components/PageTitle";
import ReservationTimer from "../components/ReservationTimer";
import { useReservation } from "../context/ReservationContext";

export default function SummaryPage() {
  const navigate = useNavigate();
  const { date, selectionText, verificationStatus } = useReservation();

  return (
    <>
      <PageTitle title="Zhrnutie rezervácie" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <div className="content-column">
          <h1>Zhrnutie rezervácie</h1>
          <Card className="summary-card">
            <p>Predstavenie: Názov predstavenia</p>
            <p>Termín: {date || "12. 11. 2026, 19:00"}</p>
            <p>Miesta: {selectionText || "–"}</p>
            <p>
              Zľava ŤZP:{" "}
              {verificationStatus === "without-discount"
                ? "neuplatnená"
                : verificationStatus === "verified"
                  ? "uplatnená"
                  : "po overení preukazu"}
            </p>
            <strong>Cena spolu: 00,00 €</strong>
          </Card>
          <ReservationTimer summary />
          <div className="two-actions">
            <Button tone="secondary" onClick={() => navigate("/plan-salu")}>
              Upraviť výber
            </Button>
            <Button onClick={() => navigate("/potvrdenie")}>Potvrdiť rezerváciu</Button>
          </div>
        </div>
      </main>
    </>
  );
}
