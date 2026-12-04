import { useReservation } from "../context/ReservationContext";
import {
  formatSeatLabel,
  getSeatsForDate,
  type SeatData,
  type SeatFilter,
} from "../data/reservation";
import Button from "./Button";
import Seat from "./Seat";

export default function SeatMap({
  selected,
  companionSeat = null,
  filter = "all",
  onSelect,
  canSelect,
  showAction = true,
  onContinue,
}: {
  selected: string | null;
  companionSeat?: string | null;
  filter?: SeatFilter;
  onSelect?: (id: string) => void;
  canSelect?: (seat: SeatData) => boolean;
  showAction?: boolean;
  onContinue?: () => void;
}) {
  const { date } = useReservation();
  const seats = getSeatsForDate(date);
  const selection = [selected, companionSeat].filter(Boolean) as string[];

  return (
    <section className="seat-map card" aria-label="Plán sály">
      <p className="stage">Javisko</p>
      <div className="seat-scroll">
        <div className="seat-grid">
          {[1, 2, 3, 4, 5].map((row) => (
            <div className="seat-row" key={row}>
              <span className="row-label">R{row}</span>
              {seats
                .filter((seat) => seat.row === row)
                .map((seat) => (
                  <Seat
                    key={seat.id}
                    seat={seat}
                    filter={filter}
                    selected={selection.includes(seat.id)}
                    selectable={Boolean(onSelect) && (canSelect?.(seat) ?? true)}
                    onSelect={onSelect}
                  />
                ))}
            </div>
          ))}
        </div>
      </div>
      <p className="seat-help">
        Širšie tlačidlá sú bezbariérové miesta, užšie sú štandardné miesta a miesto pre sprievod.
      </p>
      {showAction && (
        <div className="seat-action" aria-live="polite" aria-atomic="true">
          <strong>
            Vybrané: {selection.length ? selection.map(formatSeatLabel).join(", ") : "–"}
          </strong>
          <Button disabled={!selected} onClick={onContinue}>
            Pokračovať
          </Button>
        </div>
      )}
    </section>
  );
}
