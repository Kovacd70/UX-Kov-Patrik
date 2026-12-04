import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import Dialog from "../components/Dialog";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";

export default function ConfirmationPage() {
  const navigate = useNavigate();
  const { date, selectionText, verificationStatus } = useReservation();
  const [downloaded, setDownloaded] = useState(false);

  return (
    <>
      <PageTitle title="Potvrdenie rezervácie" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <div className="content-column">
          <h1>Rezervácia je vytvorená</h1>
          <strong>Číslo rezervácie: 000000</strong>
          <Card>
            <p>Názov predstavenia · {date || "12. 11. 2026, 19:00"}</p>
            <p>{selectionText || "–"}</p>
          </Card>
          {verificationStatus === "verified" && (
            <Notice>Preukaz ŤZP je overený. Pri vstupe stačí toto potvrdenie.</Notice>
          )}
          <div className="two-actions">
            <Button onClick={() => setDownloaded(true)}>Stiahnuť potvrdenie</Button>
            <Button tone="secondary" onClick={() => navigate("/plan-salu")}>
              Zmeniť rezerváciu
            </Button>
          </div>
        </div>
      </main>
      {downloaded && (
        <Dialog
          title="Potvrdenie stiahnuté"
          showCloseButton={false}
          onClose={() => setDownloaded(false)}
        >
          <Notice>Potvrdenie rezervácie bolo stiahnuté.</Notice>
          <Button full onClick={() => setDownloaded(false)}>
            Zavrieť
          </Button>
        </Dialog>
      )}
    </>
  );
}
