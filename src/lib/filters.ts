import type { Tick, TickFilters } from "./types";

type SendRules = Pick<TickFilters, "includeTR" | "includeFellHung" | "includeAttempts">;

export function typeTokens(routeType: string): string[] {
  return routeType
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isSend(
  t: Pick<Tick, "style" | "leadStyle" | "routeType">,
  f: SendRules,
): boolean {
  if (!f.includeTR && (t.style === "TR" || typeTokens(t.routeType).includes("TR"))) return false;
  if (!f.includeFellHung && t.leadStyle === "Fell/Hung") return false;
  if (!f.includeAttempts && t.style === "Attempt") return false;
  return true;
}

export function routeKey(t: Pick<Tick, "url" | "route" | "location">): string {
  return t.url || `${t.route}|${t.location}`;
}
