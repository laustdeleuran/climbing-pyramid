import { isSend, routeKey } from "./filters";
import { ladderFor } from "./grades";
import type { Tick, TickFilters } from "./types";

export interface PyramidRow {
  label: string;
  score: number;
  count: number;
  isTarget: boolean;
  healthy: boolean | null;
}

export interface PyramidResult {
  rows: PyramidRow[];
  targetLabel: string;
  stats: {
    total: number;
    sends: number;
    uniqueSends: number;
    hardestLabel: string | null;
    atTarget: number;
  };
}

export function buildPyramid(ticks: Tick[], f: TickFilters): PyramidResult {
  const sends = ticks.filter((t) => isSend(t, f));
  const pool = sends.filter((t) => t.scale === f.discipline && t.gradeScore !== null);
  const maxScore = pool.reduce<number | null>(
    (m, t) => (t.gradeScore !== null && t.gradeScore > (m ?? -Infinity) ? t.gradeScore : m),
    null,
  );
  const target = f.targetScore ?? maxScore;

  const byScore = new Map<number, { count: number; keys: Set<string> }>();
  for (const t of pool) {
    if (t.gradeScore === null || (target !== null && t.gradeScore > target)) continue;
    const score = t.gradeScore;
    let e = byScore.get(score);
    if (!e) {
      e = { count: 0, keys: new Set() };
      byScore.set(score, e);
    }
    const key = routeKey(t);
    if (!e.keys.has(key)) {
      e.keys.add(key);
      e.count++;
    }
  }

  const minScore = byScore.size ? Math.min(...byScore.keys()) : null;
  const ladder = ladderFor(f.discipline).filter(
    (l) => (target === null || l.score <= target) && (minScore === null || l.score >= minScore),
  );
  const rows: PyramidRow[] = ladder.map((l) => ({
    label: l.label,
    score: l.score,
    count: byScore.get(l.score)?.count ?? 0,
    isTarget: l.score === target,
    healthy: null,
  }));
  for (let i = 0; i < rows.length; i++) {
    const nextNonZero = rows.slice(i + 1).find((r) => r.count > 0);
    rows[i].healthy = nextNonZero ? rows[i].count >= 2 * nextNonZero.count : null;
  }

  const allSendKeys = new Set(sends.map(routeKey));
  let hardest: Tick | null = null;
  for (const t of sends) {
    if (t.gradeScore !== null && (hardest === null || t.gradeScore > (hardest.gradeScore ?? -Infinity))) {
      hardest = t;
    }
  }
  const targetRow = rows.find((r) => r.isTarget);

  return {
    rows,
    targetLabel: targetRow?.label ?? "—",
    stats: {
      total: ticks.length,
      sends: sends.length,
      uniqueSends: allSendKeys.size,
      hardestLabel: hardest?.rating ?? null,
      atTarget: targetRow?.count ?? 0,
    },
  };
}
