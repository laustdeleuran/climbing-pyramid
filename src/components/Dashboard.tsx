"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import FilterBar from "./FilterBar";
import PyramidChart from "./PyramidChart";
import TickTable from "./TickTable";
import { ladderFor } from "@/lib/grades";
import { clearTicks, countTicks, listTypes, maxScores, queryTicks } from "@/lib/db";
import { buildPyramid } from "@/lib/pyramid";
import type { Tick, TickFilters } from "@/lib/types";

export default function Dashboard({ onCleared }: { onCleared: () => void }) {
  const [filters, setFilters] = useState<TickFilters>({
    types: [],
    dateFrom: "",
    dateTo: "",
    discipline: "yds",
    targetScore: null,
    includeTR: false,
    includeFellHung: false,
    includeAttempts: false,
  });
  const [ticks, setTicks] = useState<Tick[]>([]);
  const [stored, setStored] = useState(0);
  const [types, setTypes] = useState<string[]>([]);
  const [maxes, setMaxes] = useState<{ yds: number | null; v: number | null }>({
    yds: null,
    v: null,
  });

  useEffect(() => {
    void countTicks().then(setStored);
    void listTypes().then(setTypes);
    void maxScores().then(setMaxes);
  }, []);

  useEffect(() => {
    void queryTicks(filters).then(setTicks);
  }, [filters]);

  const pyramid = useMemo(() => buildPyramid(ticks, filters), [ticks, filters]);
  const ladder = useMemo(() => ladderFor(filters.discipline), [filters.discipline]);

  const patch = useCallback((p: Partial<TickFilters>) => {
    setFilters((f) => ({ ...f, ...p }));
  }, []);

  const handleClear = useCallback(async () => {
    await clearTicks();
    onCleared();
  }, [onCleared]);

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <h1>Climbing Pyramid</h1>
          <p className="muted">
            {stored} ticks stored locally · {pyramid.stats.total} shown · {pyramid.stats.sends} counted as sends
          </p>
        </div>
        <button className="secondary" onClick={handleClear}>
          Replace CSV / clear data
        </button>
      </header>

      <FilterBar
        filters={filters}
        types={types}
        ladder={ladder}
        maxScore={maxes[filters.discipline]}
        onChange={patch}
      />

      <section className="stats">
        <div className="stat">
          <span className="stat-num">{pyramid.stats.total}</span>
          <span className="stat-label">ticks (filtered)</span>
        </div>
        <div className="stat">
          <span className="stat-num">{pyramid.stats.sends}</span>
          <span className="stat-label">sends</span>
        </div>
        <div className="stat">
          <span className="stat-num">{pyramid.stats.uniqueSends}</span>
          <span className="stat-label">unique routes</span>
        </div>
        <div className="stat">
          <span className="stat-num">{pyramid.stats.hardestLabel ?? "—"}</span>
          <span className="stat-label">hardest send</span>
        </div>
        <div className="stat">
          <span className="stat-num">{pyramid.stats.atTarget}</span>
          <span className="stat-label">at {pyramid.targetLabel}</span>
        </div>
      </section>

      <PyramidChart rows={pyramid.rows} targetLabel={pyramid.targetLabel} />
      <TickTable ticks={ticks} filters={filters} />
    </main>
  );
}
