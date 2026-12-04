import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import Dialog from "../components/Dialog";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";

export default function VerificationFailedPage() {
  const navigate = useNavigate();
  const { setVerificationStatus } = useReservation();
  const [contactOpen, setContactOpen] = useState(false);

  return (
    <>
      <PageTitle title="Zhrnutie rezervácie" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <div className="content-column">
          <h1>Zhrnutie rezervácie</h1>
          <Notice tone="error">
            <strong>Preukaz ŤZP sa nepodarilo overiť</strong>
            <p>Platnosť preukazu mohla vypršať. Skúste to znova. Vaše miesta ostávajú podržané.</p>
          </Notice>
          <Button full onClick={() => navigate("/udaje-divaka")}>
            Skúsiť znova
          </Button>
          <Button
            full
            tone="secondary"
            onClick={() => {
              setVerificationStatus("without-discount");
              navigate("/zhrnutie");
            }}
          >
            Pokračovať bez zľavy
          </Button>
          <Button full tone="ghost" onClick={() => setContactOpen(true)}>
            Kontaktovať pokladňu pri komplikáciách
          </Button>
        </div>
      </main>
      {contactOpen && (
        <Dialog
          title="Kontakt na pokladňu"
          showCloseButton={false}
          onClose={() => setContactOpen(false)}
        >
          <p>Zástupný text s kontaktnými údajmi pokladne a otváracími hodinami.</p>
          <Button full onClick={() => setContactOpen(false)}>
            Zavrieť
          </Button>
        </Dialog>
      )}
    </>
  );
}
