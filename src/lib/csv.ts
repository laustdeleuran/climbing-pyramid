import type { TickRow } from "./types";

export function parseCsv(text: string): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const rows: string[][] = [];
  let field = "";
  let row: string[] = [];
  let inQuotes = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const HEADER_ALIASES: Record<string, keyof TickRow> = {
  date: "date",
  route: "route",
  rating: "rating",
  notes: "notes",
  url: "url",
  pitches: "pitches",
  location: "location",
  avgstars: "avgStars",
  yourstars: "yourStars",
  style: "style",
  leadstyle: "leadStyle",
  routetype: "routeType",
  yourrating: "yourRating",
  length: "length",
  ratingcode: "ratingCode",
};

export function mapTickRows(rows: string[][]): TickRow[] {
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ""));
  const cols = new Map<keyof TickRow, number>();
  header.forEach((h, i) => {
    const key = HEADER_ALIASES[h];
    if (key && !cols.has(key)) cols.set(key, i);
  });
  const get = (row: string[], key: keyof TickRow): string => {
    const i = cols.get(key);
    return i === undefined ? "" : (row[i] ?? "");
  };
  const out: TickRow[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (!row.some((c) => c.trim() !== "")) continue;
    out.push({
      date: get(row, "date").trim(),
      route: get(row, "route"),
      rating: get(row, "rating"),
      notes: get(row, "notes"),
      url: get(row, "url"),
      pitches: get(row, "pitches"),
      location: get(row, "location"),
      avgStars: get(row, "avgStars"),
      yourStars: get(row, "yourStars"),
      style: get(row, "style").trim(),
      leadStyle: get(row, "leadStyle").trim(),
      routeType: get(row, "routeType"),
      yourRating: get(row, "yourRating"),
      length: get(row, "length"),
      ratingCode: get(row, "ratingCode"),
    });
  }
  return out;
}
