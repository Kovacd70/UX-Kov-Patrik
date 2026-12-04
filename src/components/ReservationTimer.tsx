export default function ReservationTimer({ summary = false }: { summary?: boolean }) {
  return (
    <p className="muted small" aria-live="off">
      {summary
        ? "Podržanie vybraných miest vyprší o 08:30"
        : "Miesto je pre vás podržané 10:00 min"}
    </p>
  );
}
