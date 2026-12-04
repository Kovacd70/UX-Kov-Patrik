import type { SeatData, SeatFilter } from "../data/reservation";

const typeLabels = {
  accessible: "bezbariérové",
  companion: "miesto pre sprievod",
  standard: "štandardné",
} as const;

export default function Seat({
  seat,
  filter,
  selected,
  onSelect,
  selectable = true,
}: {
  seat: SeatData;
  filter: SeatFilter;
  selected: boolean;
  onSelect?: (id: string) => void;
  selectable?: boolean;
}) {
  const matches = filter === "all" || filter === seat.type;
  const status = seat.occupied ? "obsadené" : "voľné";
  const typeLabel = typeLabels[seat.type];
  const ariaLabel = [`Rad ${seat.row}`, `miesto ${seat.number}`, typeLabel, status]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      className={`seat seat--${seat.type} ${matches ? "seat--match" : "seat--dim"} ${selected ? "seat--selected" : ""} ${seat.occupied ? "seat--occupied" : ""} ${!selectable && !seat.occupied ? "seat--unavailable" : ""}`}
      disabled={seat.occupied || !selectable}
      aria-pressed={selected}
      aria-label={ariaLabel}
      onClick={() => !seat.occupied && selectable && onSelect?.(seat.id)}
    >
      {seat.id.replace(" ", " · ")}
      {seat.occupied && <span className="sr-only">, obsadené</span>}
    </button>
  );
}
