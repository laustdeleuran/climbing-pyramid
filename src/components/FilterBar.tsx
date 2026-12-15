"use client";

import type { LadderEntry } from "@/lib/grades";
import type { TickFilters } from "@/lib/types";

interface Props {
  filters: TickFilters;
  types: string[];
  ladder: LadderEntry[];
  maxScore: number | null;
  onChange: (p: Partial<TickFilters>) => void;
}

export default function FilterBar({ filters, types, ladder, maxScore, onChange }: Props) {
  const toggleType = (t: string) => {
    const has = filters.types.includes(t);
    onChange({ types: has ? filters.types.filter((x) => x !== t) : [...filters.types, t] });
  };

  const targetOptions = ladder.filter(
    (l) => maxScore === null || l.score <= maxScore + 30 || l.score === filters.targetScore,
  );

  return (
    <section className="panel filters">
      <div className="filter-group">
        <h3>Type</h3>
        <div className="chips">
          {types.map((t) => (
            <label key={t} className={`chip${filters.types.includes(t) ? " on" : ""}`}>
              <input
                type="checkbox"
                checked={filters.types.includes(t)}
                onChange={() => toggleType(t)}
              />
              {t}
            </label>
          ))}
          {types.length === 0 && <span className="muted">—</span>}
        </div>
      </div>

      <div className="filter-group">
        <h3>Date range</h3>
        <div className="row">
          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ dateFrom: e.target.value })}
            aria-label="From date"
          />
          <span className="muted">to</span>
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange({ dateTo: e.target.value })}
            aria-label="To date"
          />
        </div>
      </div>

      <div className="filter-group">
        <h3>Pyramid</h3>
        <div className="row">
          <select
            value={filters.discipline}
            onChange={(e) =>
              onChange({ discipline: e.target.value as "yds" | "v", targetScore: null })
            }
            aria-label="Discipline"
          >
            <option value="yds">Ropes — YDS (5.x)</option>
            <option value="v">Boulder — V-scale</option>
          </select>
          <select
            value={filters.targetScore === null ? "" : String(filters.targetScore)}
            onChange={(e) =>
              onChange({ targetScore: e.target.value === "" ? null : Number(e.target.value) })
            }
            aria-label="Target grade"
          >
            <option value="">Target: hardest climbed</option>
            {targetOptions.map((l) => (
              <option key={l.label} value={String(l.score)}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="filter-group">
        <h3>Count as sends</h3>
        <label className="toggle">
          <input
            type="checkbox"
            checked={filters.includeTR}
            onChange={(e) => onChange({ includeTR: e.target.checked })}
          />
          TR ticks
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={filters.includeFellHung}
            onChange={(e) => onChange({ includeFellHung: e.target.checked })}
          />
          Fell/Hung
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={filters.includeAttempts}
            onChange={(e) => onChange({ includeAttempts: e.target.checked })}
          />
          Attempts
        </label>
      </div>
    </section>
  );
}
