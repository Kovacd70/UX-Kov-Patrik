export type SeatType = "accessible" | "companion" | "standard";
export type SeatFilter = SeatType | "all";

export type SeatData = {
  id: string;
  row: number;
  number: number;
  type: SeatType;
  occupied: boolean;
};

const seatLayout: Omit<SeatData, "occupied">[] = Array.from({ length: 24 }, (_, index) => {
  const row = index < 20 ? Math.floor(index / 5) + 1 : 5;
  const number = index < 20 ? (index % 5) + 1 : index - 19;
  const id = `R${row} M${number}`;
  const type: SeatType =
    row === 1 && number !== 3 ? "accessible" : row === 1 && number === 3 ? "companion" : "standard";

  return { id, row, number, type };
});

export const eventDates = [
  { value: "12. 11. 2026, 19:00", status: "Voľné miesta" },
  { value: "14. 11. 2026, 19:00", status: "Vypredané" },
  { value: "19. 11. 2026, 19:00", status: "Voľné miesta" },
  { value: "26. 11. 2026, 19:00", status: "Posledné voľné miesta" },
  { value: "03. 12. 2026, 17:00", status: "Voľné miesta" },
] as const;

export const soldOutDate = eventDates[1].value;

// Obsadenosť sály závisí od termínu (prototyp ju simuluje pevnými údajmi).
// 26. 11. ukazuje pravidlo sprievodu: voľné je len R1 M2 a susedné miesto pre
// sprievod R1 M3 je už obsadené, takže sprievod sa vyberá na inom mieste.
const occupiedByDate: Record<string, readonly string[]> = {
  "12. 11. 2026, 19:00": ["R1 M1", "R1 M4", "R1 M5", "R2 M3", "R4 M4"],
  "14. 11. 2026, 19:00": ["R1 M1", "R1 M2", "R1 M3", "R1 M4", "R1 M5", "R2 M3", "R4 M4"],
  "19. 11. 2026, 19:00": ["R1 M1", "R1 M5", "R2 M3", "R3 M2"],
  "26. 11. 2026, 19:00": ["R1 M1", "R1 M3", "R1 M4", "R1 M5", "R2 M3", "R2 M4", "R4 M4"],
  "03. 12. 2026, 17:00": ["R1 M2", "R1 M3", "R2 M1", "R4 M4"],
};

export function getSeatsForDate(date: string): SeatData[] {
  const occupied = new Set(occupiedByDate[date] ?? occupiedByDate[eventDates[0].value]);
  return seatLayout.map((seat) => ({ ...seat, occupied: occupied.has(seat.id) }));
}

export function getSeat(id: string) {
  return seatLayout.find((seat) => seat.id === id);
}

export function formatSeatLabel(id: string) {
  const type = getSeat(id)?.type;
  const description =
    type === "accessible" ? "bezbariérové" : type === "companion" ? "pre sprievod" : "štandardné";
  return `${id} (${description})`;
}

const alternativeDateValues = [
  "19. 11. 2026, 19:00",
  "26. 11. 2026, 19:00",
  "03. 12. 2026, 17:00",
] as const;

export const alternativeDates = alternativeDateValues.map((date) => {
  const freeAccessibleSeats = getSeatsForDate(date).filter(
    (seat) => seat.type === "accessible" && !seat.occupied,
  ).length;
  return `${date} – voľné: ${freeAccessibleSeats}`;
});
