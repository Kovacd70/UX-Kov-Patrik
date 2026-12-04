import { useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import Dialog from "../components/Dialog";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import { useReservation } from "../context/ReservationContext";
import { alternativeDates } from "../data/reservation";

export default function SoldOutPage() {
  const navigate = useNavigate();
  const { setDate } = useReservation();
  const [alertSet, setAlertSet] = useState(false);

  return (
    <>
      <PageTitle title="Vypredané a iné termíny" />
      <main id="main-content" className="soldout-page" tabIndex={-1}>
        <h1 className="sr-only">Vypredané a iné termíny</h1>
        <Notice tone="warning">
          <strong>Pre tento termín sú všetky bezbariérové miesta vypredané</strong>
        </Notice>
        <div className="soldout-layout">
          <Card className="soldout-map">
            <div className="mini-seats" aria-hidden="true">
              {Array.from({ length: 9 }).map((_, index) => (
                <span key={index} />
              ))}
            </div>
            <p className="muted small">Všetky bezbariérové miesta sú obsadené</p>
          </Card>
          <section className="dates" aria-labelledby="other-dates-title">
            <h2 id="other-dates-title">Iné termíny s voľným bezbariérovým miestom</h2>
            {alternativeDates.map((item) => (
              <Card className="date-card" key={item}>
                <span>{item}</span>
                <Button
                  tone="secondary"
                  onClick={() => {
                    setDate(item.split(" –")[0]);
                    navigate("/plan-salu");
                  }}
                >
                  Vybrať
                </Button>
              </Card>
            ))}
            <Button tone="secondary" full onClick={() => setAlertSet(true)}>
              Upozorniť ma, keď sa miesto uvoľní
            </Button>
          </section>
        </div>
      </main>
      {alertSet && (
        <Dialog
          title="Upozornenie nastavené"
          showCloseButton={false}
          onClose={() => setAlertSet(false)}
        >
          <Notice>Upozorníme vás, keď sa bezbariérové miesto uvoľní.</Notice>
          <Button full onClick={() => setAlertSet(false)}>
            Zavrieť
          </Button>
        </Dialog>
      )}
    </>
  );
}
