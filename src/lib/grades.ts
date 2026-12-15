export type GradeScale = "yds" | "v" | "other";

export interface ParsedGrade {
  score: number | null;
  scale: GradeScale;
  label: string;
}

const LETTER_SCORE: Record<string, number> = { A: 0, B: 10, C: 20, D: 30 };
const YDS_RE = /^5\.(\d{1,2})(?:([A-D])(?:\/([A-D]))?)?([+-])?$/i;
const V_RE = /^V(B|\d{1,2})([+-])?$/i;

export function parseGrade(raw: string): ParsedGrade {
  const token = (raw.trim().split(/\s+/)[0] ?? "").toUpperCase();
  const ym = token.match(YDS_RE);
  if (ym) {
    const minor = parseInt(ym[1], 10);
    const l1 = ym[2]?.toUpperCase();
    const l2 = ym[3]?.toUpperCase();
    const adj = ym[4] ?? "";
    let letterScore: number;
    if (l1 && l2) {
      letterScore = (LETTER_SCORE[l1] + LETTER_SCORE[l2]) / 2;
    } else if (l1) {
      letterScore = LETTER_SCORE[l1] + (adj === "+" ? 5 : adj === "-" ? -5 : 0);
    } else {
      letterScore = adj === "+" ? 30 : adj === "-" ? -5 : 0;
    }
    return { score: 5 * 10000 + minor * 100 + letterScore, scale: "yds", label: token.toLowerCase() };
  }
  const vm = token.match(V_RE);
  if (vm) {
    const n = vm[1].toUpperCase() === "B" ? 0 : parseInt(vm[1], 10);
    const adj = vm[2] ?? "";
    const label = (vm[1].toUpperCase() === "B" ? "VB" : `V${n}`) + adj;
    return { score: 100000 + n * 100 + (adj === "+" ? 50 : adj === "-" ? -50 : 0), scale: "v", label };
  }
  return { score: null, scale: "other", label: raw.trim() };
}

export interface LadderEntry {
  label: string;
  score: number;
}

const YDS_STEPS: [string, number][] = [
  ["a", 0],
  ["a/b", 5],
  ["b", 10],
  ["b/c", 15],
  ["c", 20],
  ["c/d", 25],
  ["d", 30],
];

export function ydsLadder(minMinor = 5, maxMinor = 16): LadderEntry[] {
  const out: LadderEntry[] = [];
  for (let minor = minMinor; minor <= maxMinor; minor++) {
    for (const [suffix, ls] of YDS_STEPS) {
      out.push({ label: `5.${minor}${suffix}`, score: 5 * 10000 + minor * 100 + ls });
    }
  }
  return out;
}

export function vLadder(max = 17): LadderEntry[] {
  const out: LadderEntry[] = [{ label: "VB", score: 100000 }];
  for (let n = 0; n <= max; n++) {
    out.push({ label: `V${n}`, score: 100000 + n * 100 });
  }
  return out;
}

export function ladderFor(scale: "yds" | "v"): LadderEntry[] {
  return scale === "v" ? vLadder() : ydsLadder();
}
