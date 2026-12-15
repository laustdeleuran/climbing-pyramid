"use client";

import type { PyramidRow } from "@/lib/pyramid";

interface Props {
  rows: PyramidRow[];
  targetLabel: string;
}

export default function PyramidChart({ rows, targetLabel }: Props) {
  const max = rows.reduce((m, r) => Math.max(m, r.count), 0);
  const display = [...rows].reverse();

  return (
    <section className="panel">
      <h2>
        Pyramid <span className="muted">— target {targetLabel}</span>
      </h2>
      {rows.length === 0 ? (
        <p className="muted">No climbs in this discipline yet.</p>
      ) : (
        <>
          <div className="pyramid">
            {display.map((r) => (
              <div key={r.label} className={`pyr-row${r.isTarget ? " target" : ""}`}>
                <span className="pyr-label">{r.label}</span>
                <span className="pyr-bar-track">
                  <span
                    className="pyr-bar"
                    style={{ width: max > 0 ? `${Math.max((r.count / max) * 100, r.count > 0 ? 2 : 0)}%` : 0 }}
                  />
                </span>
                <span className="pyr-count">{r.count}</span>
                <span className={`pyr-mark${r.healthy === true ? " ok" : ""}`}>
                  {r.healthy === true ? "✓" : r.healthy === false ? "·" : ""}
                </span>
              </div>
            ))}
          </div>
          <p className="muted small">
            Distinct routes sent per grade at or below the target. ✓ marks grades with at least
            twice as many sends as the next grade up — the pyramid shape.
          </p>
        </>
      )}
    </section>
  );
}
