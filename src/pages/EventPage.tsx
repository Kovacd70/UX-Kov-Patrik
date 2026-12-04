import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import Dialog from "../components/Dialog";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";
import { eventDates } from "../data/reservation";

type EventDialog = "date" | "choose-date" | null;

export default function EventPage() {
  const navigate = useNavigate();
  const { date, setDate } = useReservation();
  const [dialog, setDialog] = useState<EventDialog>(null);

  const chooseDate = (value: string) => {
    setDate(value);
    setDialog(null);
  };

  return (
    <>
      <PageTitle title="Stránka udalosti" />
      <main id="main-content" className="event-page" tabIndex={-1}>
        <h1 className="event-title">Názov predstavenia</h1>
        <div className="event-layout">
          <div className="event-image" role="img" aria-label="Obrázok podujatia">
            Obrázok
          </div>
          <section className="event-info" aria-label="Informácie a rezervácia">
            <strong>Miesto: Divadlo, Sála A</strong>
            <div className="field">
              <span id="date-label">Termín</span>
              <button
                type="button"
                className="select-button"
                aria-labelledby="date-label date-value"
                aria-haspopup="dialog"
                onClick={() => setDialog("date")}
              >
                <span id="date-value">{date || "Vyberte termín"}</span>
                <span aria-hidden="true">⌄</span>
              </button>
            </div>
            <div className="tags">
              <span>Bezbariérové miesta</span>
              <span>Titulky</span>
              <span>Zvukový opis</span>
            </div>
            <Button
              full
              onClick={() => (date ? navigate("/prihlasenie") : setDialog("choose-date"))}
            >
              Rezervovať miesta
            </Button>
          </section>
        </div>
        <p className="muted event-description">
          Zástupný text o opise predstavenia. Tu bude krátky popis podujatia, účinkujúci a trvanie.
        </p>
      </main>

      {dialog === "choose-date" && (
        <Dialog title="Vyberte termín" onClose={() => setDialog(null)}>
          <p>Pred rezerváciou si vyberte termín predstavenia.</p>
          <Button full onClick={() => setDialog("date")}>
            Vybrať termín
          </Button>
        </Dialog>
      )}
      {dialog === "date" && (
        <Dialog title="Výber termínu" onClose={() => setDialog(null)}>
          <div className="date-options">
            {eventDates.map((item) => (
              <button type="button" key={item.value} onClick={() => chooseDate(item.value)}>
                <span>{item.value}</span>
                <span>{item.status}</span>
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </>
  );
}
