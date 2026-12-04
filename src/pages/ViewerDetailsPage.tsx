import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import ReservationTimer from "../components/ReservationTimer";
import TextField from "../components/TextField";
import { useReservation } from "../context/ReservationContext";

type FieldName = "fullName" | "email" | "cardNumber" | "cardExpiry";

const fields: {
  name: FieldName;
  label: string;
  placeholder?: string;
  autoComplete: string;
}[] = [
  { name: "fullName", label: "Meno a priezvisko", autoComplete: "name" },
  { name: "email", label: "E-mail", autoComplete: "email" },
  { name: "cardNumber", label: "Preukaz ŤZP – číslo", autoComplete: "off" },
  {
    name: "cardExpiry",
    label: "Platnosť preukazu",
    placeholder: "DD. MM. RRRR",
    autoComplete: "off",
  },
];

export default function ViewerDetailsPage() {
  const navigate = useNavigate();
  const {
    date,
    selectionText,
    viewerDetails,
    setViewerDetails,
    verificationFailedOnce,
    setVerificationFailedOnce,
    verificationStatus,
    setVerificationStatus,
  } = useReservation();
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  const verify = () => {
    const nextErrors: Partial<Record<FieldName, string>> = {};
    fields.forEach(({ name, label }) => {
      if (!viewerDetails[name].trim()) nextErrors[name] = `Vyplňte pole ${label}.`;
    });
    if (viewerDetails.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(viewerDetails.email)) {
      nextErrors.email = "Zadajte platný e-mail.";
    }
    if (
      viewerDetails.cardExpiry &&
      !/^(0[1-9]|[12]\d|3[01])\.\s(0[1-9]|1[0-2])\.\s\d{4}$/.test(viewerDetails.cardExpiry)
    ) {
      nextErrors.cardExpiry = "Zadajte platný dátum vo formáte DD. MM. RRRR.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      // Fokus na prvé chybné pole, aby čítačka obrazovky hneď ohlásila chybu.
      const firstInvalid = fields.findIndex(({ name }) => nextErrors[name]);
      formRef.current?.querySelectorAll("input")[firstInvalid]?.focus();
      return;
    }

    if (!verificationFailedOnce) {
      setVerificationFailedOnce(true);
      navigate("/overenie-zlyhalo");
    } else {
      setVerificationStatus("verified");
    }
  };

  return (
    <>
      <PageTitle title="Údaje diváka" />
      <main id="main-content" className="viewer-page" tabIndex={-1}>
        <form
          ref={formRef}
          className="form-column viewer-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            verify();
          }}
        >
          <h1>Údaje diváka</h1>
          {fields.map(({ name, label, placeholder, autoComplete }) => (
            <TextField
              key={name}
              label={label}
              name={name}
              value={viewerDetails[name]}
              placeholder={placeholder}
              autoComplete={autoComplete}
              required
              error={errors[name]}
              onChange={(value) => {
                setViewerDetails({ ...viewerDetails, [name]: value });
                setErrors((current) => ({ ...current, [name]: undefined }));
                setVerificationStatus("unverified");
              }}
            />
          ))}
          <Button type="submit">Overiť preukaz</Button>
          {verificationStatus === "verified" && (
            <Notice>Preukaz ŤZP je overený. Zľava bola uplatnená.</Notice>
          )}
        </form>
        <Card className="summary-card viewer-summary">
          <h2>Zhrnutie</h2>
          <p>Termín: {date || "12. 11. 2026, 19:00"}</p>
          <p>Miesta: {selectionText || "–"}</p>
          <p>
            Zľava ŤZP: {verificationStatus === "verified" ? "uplatnená" : "po overení preukazu"}
          </p>
          <strong>Cena spolu: 00,00 €</strong>
        </Card>
        <section className="reservation-panel" aria-label="Dokončenie rezervácie">
          <ReservationTimer summary />
          <div className="two-actions">
            <Button tone="secondary" type="button" onClick={() => navigate("/plan-salu")}>
              Upraviť výber
            </Button>
            <Button
              type="button"
              disabled={verificationStatus !== "verified"}
              onClick={() => navigate("/potvrdenie")}
            >
              Potvrdiť rezerváciu
            </Button>
          </div>
          {verificationStatus !== "verified" && (
            <p className="muted small">Rezerváciu môžete potvrdiť po overení preukazu ŤZP.</p>
          )}
        </section>
      </main>
    </>
  );
}
