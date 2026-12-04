import { Navigate, useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import ReservationTimer from "../components/ReservationTimer";
import SeatMap from "../components/SeatMap";
import { useReservation } from "../context/ReservationContext";
import { formatSeatLabel, getSeatsForDate } from "../data/reservation";

export default function CompanionPage() {
  const navigate = useNavigate();
  const { date, selectedSeat, companionSeat, setCompanionSeat, loggedIn } = useReservation();
  const continueToDetails = () => navigate(loggedIn ? "/zhrnutie" : "/udaje-divaka");

  // Bez vybraného miesta nie je čo doplniť: späť na plán sály.
  if (!selectedSeat) return <Navigate to="/plan-salu" replace />;

  // Pravidlo: najprv sa ponúka susedné miesto pre sprievod (R1 M3, susedí s R1 M2 a R1 M4).
  // Iné voľné miesto v sále sa dá vybrať len vtedy, keď susedné miesto pre sprievod
  // neexistuje alebo je obsadené.
  const adjacentId = selectedSeat === "R1 M2" || selectedSeat === "R1 M4" ? "R1 M3" : null;
  const adjacentFree =
    adjacentId !== null && !getSeatsForDate(date).find((seat) => seat.id === adjacentId)?.occupied;
  const elsewhereMode = !adjacentFree;

  return (
    <>
      <PageTitle title="Ponuka sprievodu" />
      <main id="main-content" className="map-layout" tabIndex={-1}>
        <h1 className="sr-only">Ponuka sprievodu</h1>
        <Card className="filter-panel">
          <strong>Vybrané miesto: {formatSeatLabel(selectedSeat)}</strong>
          {adjacentFree && adjacentId ? (
            <>
              <p>Pridať susedné miesto pre sprievod ({adjacentId})?</p>
              {!companionSeat ? (
                <>
                  <Button full onClick={() => setCompanionSeat(adjacentId)}>
                    Áno, pridať
                  </Button>
                  <Button full tone="secondary" onClick={continueToDetails}>
                    Idem sám
                  </Button>
                </>
              ) : (
                <>
                  <Notice>Sprievod pridaný: {companionSeat}</Notice>
                  <Button full tone="secondary" onClick={() => setCompanionSeat(null)}>
                    Zrušiť sprievod
                  </Button>
                  <Button full onClick={continueToDetails}>
                    Pokračovať
                  </Button>
                </>
              )}
            </>
          ) : (
            <>
              <Notice tone="warning">
                {adjacentId
                  ? `Susedné miesto pre sprievod (${adjacentId}) je obsadené.`
                  : "Vedľa tohto miesta nie je miesto pre sprievod."}{" "}
                Sprievod môžete vybrať na inom voľnom mieste v sále.
              </Notice>
              {companionSeat ? (
                <Notice>Sprievod: {formatSeatLabel(companionSeat)}</Notice>
              ) : (
                <p>Vyberte voľné štandardné miesto pre sprievod, alebo pokračujte sám.</p>
              )}
              <Button full disabled={!companionSeat} onClick={continueToDetails}>
                Pokračovať so sprievodom
              </Button>
              {companionSeat && (
                <Button full tone="secondary" onClick={() => setCompanionSeat(null)}>
                  Zrušiť sprievod
                </Button>
              )}
              <Button
                full
                tone="secondary"
                onClick={() => {
                  setCompanionSeat(null);
                  continueToDetails();
                }}
              >
                Idem sám
              </Button>
            </>
          )}
          <ReservationTimer />
        </Card>
        <SeatMap
          selected={selectedSeat}
          companionSeat={companionSeat}
          filter={elsewhereMode ? "standard" : "all"}
          onSelect={
            elsewhereMode ? (id) => setCompanionSeat(id === companionSeat ? null : id) : undefined
          }
          canSelect={(seat) => seat.type === "standard"}
          showAction={false}
        />
      </main>
    </>
  );
}
