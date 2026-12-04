import { useState } from "react";
import { useNavigate } from "react-router";
import FilterPanel from "../components/FilterPanel";
import PageTitle from "../components/PageTitle";
import SeatMap from "../components/SeatMap";
import { useReservation } from "../context/ReservationContext";
import { getSeat, type SeatFilter } from "../data/reservation";

export default function SeatMapPage() {
  const navigate = useNavigate();
  const { selectedSeat, setSelectedSeat, setCompanionSeat, loggedIn } = useReservation();
  const [filter, setFilter] = useState<SeatFilter>("accessible");

  const continueReservation = () => {
    if (selectedSeat && getSeat(selectedSeat)?.type === "accessible") navigate("/ponuka-sprievodu");
    else navigate(loggedIn ? "/zhrnutie" : "/udaje-divaka");
  };

  return (
    <>
      <PageTitle title="Plán sály s filtrom" />
      <main id="main-content" className="map-layout" tabIndex={-1}>
        <h1 className="sr-only">Plán sály s filtrom</h1>
        <FilterPanel value={filter} onChange={setFilter} />
        <SeatMap
          selected={selectedSeat}
          filter={filter}
          onSelect={(id) => {
            setSelectedSeat(id === selectedSeat ? null : id);
            setCompanionSeat(null);
          }}
          onContinue={continueReservation}
        />
      </main>
    </>
  );
}
