import { useNavigate } from "react-router";
import Button from "../components/Button";
import Card from "../components/Card";
import Notice from "../components/Notice";
import PageTitle from "../components/PageTitle";
import ReservationTimer from "../components/ReservationTimer";
import SeatMap from "../components/SeatMap";
import { useReservation } from "../context/ReservationContext";
import { getSeatsForDate } from "../data/reservation";

export default function CompanionPage() {
  const navigate = useNavigate();
  const { date, selectedSeat, companionSeat, setCompanionSeat, loggedIn } = useReservation();
  const continueToDetails = () => navigate(loggedIn ? "/zhrnutie" : "/udaje-divaka");
  const companionPlaceAvailable = !getSeatsForDate(date).find((seat) => seat.id === "R1 M3")
    ?.occupied;
  const companionPlaceIsAdjacent = selectedSeat === "R1 M2" || selectedSeat === "R1 M4";
  const offerAdjacentPlace = companionPlaceAvailable && companionPlaceIsAdjacent;

  return (
    <>
      <PageTitle title="Ponuka sprievodu" />
      <main id="main-content" className="map-layout" tabIndex={-1}>
        <h1 className="sr-only">Ponuka sprievodu</h1>
        <Card className="filter-panel">
          <strong>Vybrané miesto: {selectedSeat ?? "–"}</strong>
          {offerAdjacentPlace ? (
            <>
              <p>Pridať susedné miesto pre sprievod (R1 M3)?</p>
              <Button
                full
                onClick={() => {
                  setCompanionSeat("R1 M3");
                  continueToDetails();
                }}
              >
                Áno, pridať
              </Button>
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
          ) : (
            <>
              <Notice tone="warning">
                Susedné miesto pre sprievod (R1 M3) je obsadené. Sprievod môžete vybrať na inom
                voľnom mieste v sále.
              </Notice>
              <Button full disabled={!companionSeat} onClick={continueToDetails}>
                Pokračovať so sprievodom
              </Button>
              <Button full tone="secondary" onClick={() => setCompanionSeat(null)}>
                Zrušiť sprievod
              </Button>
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
          onSelect={
            offerAdjacentPlace
              ? undefined
              : (id) => setCompanionSeat(id === companionSeat ? null : id)
          }
          canSelect={(seat) => seat.type === "standard"}
          showAction={false}
        />
      </main>
    </>
  );
}
