"use client";

import { useMemo, useState } from "react";
import { isSend } from "@/lib/filters";
import type { Tick, TickFilters } from "@/lib/types";

const MAX_ROWS = 300;

interface Props {
  ticks: Tick[];
  filters: TickFilters;
}

export default function TickTable({ ticks, filters }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ticks;
    return ticks.filter(
      (t) =>
        t.route.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.rating.toLowerCase().includes(q),
    );
  }, [ticks, query]);

  const shown = filtered.slice(0, MAX_ROWS);

  return (
    <section className="panel">
      <div className="row spread">
        <h2>
          Ticks <span className="muted">({filtered.length})</span>
        </h2>
        <input
          type="search"
          placeholder="Search route, area, grade…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Route</th>
              <th>Grade</th>
              <th>Type</th>
              <th>Style</th>
              <th>Lead</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((t) => {
              const send = isSend(t, filters);
              return (
                <tr key={t.id} className={send ? "" : "nonsend"}>
                  <td className="nowrap">{t.date}</td>
                  <td>
                    {t.url ? (
                      <a href={t.url} target="_blank" rel="noreferrer">
                        {t.route}
                      </a>
                    ) : (
                      t.route
                    )}
                  </td>
                  <td className="nowrap">{t.rating}</td>
                  <td>{t.routeType}</td>
                  <td>{t.style}</td>
                  <td>{t.leadStyle}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {filtered.length > shown.length && (
        <p className="muted small">
          Showing {shown.length} of {filtered.length} — refine the search or filters to see more.
        </p>
      )}
      <p className="muted small">Dimmed rows are not counted as sends with the current toggles.</p>
    </section>
  );
}
