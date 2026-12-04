import type { SeatFilter } from "../data/reservation";
import Card from "./Card";

const filters: [SeatFilter, string][] = [
  ["accessible", "Bezbariérové miesta"],
  ["companion", "Miesto pre sprievod"],
  ["standard", "Štandardné miesta"],
  ["all", "Všetky miesta"],
];

export default function FilterPanel({
  value,
  onChange,
}: {
  value: SeatFilter;
  onChange: (filter: SeatFilter) => void;
}) {
  return (
    <Card className="filter-panel">
      <fieldset>
        <legend>Filter</legend>
        {filters.map(([filter, label]) => (
          <label key={filter}>
            <input
              type="radio"
              name="filter"
              value={filter}
              checked={value === filter}
              onChange={() => onChange(filter)}
            />
            {label}
          </label>
        ))}
      </fieldset>
      <p className="muted small">
        Zvýraznené sú miesta podľa filtra. Vybrať sa dajú všetky voľné miesta.
      </p>
    </Card>
  );
}
