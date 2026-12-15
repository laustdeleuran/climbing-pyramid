import type { Database } from "sql.js";
import { BASE_PATH } from "./base";
import { parseGrade } from "./grades";
import type { Tick, TickFilters, TickRow } from "./types";

const STORAGE_KEY = "climbing-pyramid.db.v1";

let dbPromise: Promise<Database> | null = null;

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const { default: initSqlJs } = await import("sql.js");
      const SQL = await initSqlJs({
        locateFile: (file) => `${BASE_PATH}/${file}`,
      });
      const saved = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
      let db: Database;
      if (saved) {
        try {
          db = new SQL.Database(base64ToBytes(saved));
        } catch {
          db = new SQL.Database();
        }
      } else {
        db = new SQL.Database();
      }
      db.run(`CREATE TABLE IF NOT EXISTS ticks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        route TEXT NOT NULL DEFAULT '',
        rating TEXT NOT NULL DEFAULT '',
        notes TEXT NOT NULL DEFAULT '',
        url TEXT NOT NULL DEFAULT '',
        location TEXT NOT NULL DEFAULT '',
        style TEXT NOT NULL DEFAULT '',
        lead_style TEXT NOT NULL DEFAULT '',
        route_type TEXT NOT NULL DEFAULT '',
        grade_score REAL,
        scale TEXT NOT NULL DEFAULT 'other'
      )`);
      db.run("CREATE INDEX IF NOT EXISTS idx_ticks_date ON ticks(date)");
      return db;
    })();
  }
  return dbPromise;
}

function persist(db: Database): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, bytesToBase64(db.export()));
  } catch {
    // storage full or unavailable; data still lives in memory for this session
  }
}

export async function importTicks(rows: TickRow[]): Promise<number> {
  const db = await getDb();
  db.run("BEGIN");
  const stmt = db.prepare(
    `INSERT INTO ticks (date, route, rating, notes, url, location, style, lead_style, route_type, grade_score, scale)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  for (const r of rows) {
    const g = parseGrade(r.rating);
    stmt.run([
      r.date,
      r.route,
      r.rating,
      r.notes,
      r.url,
      r.location,
      r.style,
      r.leadStyle,
      r.routeType,
      g.score,
      g.scale,
    ]);
  }
  stmt.free();
  db.run("COMMIT");
  persist(db);
  return rows.length;
}

export async function countTicks(): Promise<number> {
  const db = await getDb();
  const res = db.exec("SELECT COUNT(*) FROM ticks");
  return res.length ? Number(res[0].values[0][0]) : 0;
}

export async function clearTicks(): Promise<void> {
  const db = await getDb();
  db.run("DELETE FROM ticks");
  persist(db);
}

export async function listTypes(): Promise<string[]> {
  const db = await getDb();
  const res = db.exec("SELECT DISTINCT route_type FROM ticks");
  const set = new Set<string>();
  for (const row of res[0]?.values ?? []) {
    for (const t of String(row[0]).split(",")) {
      const tok = t.trim();
      if (tok) set.add(tok);
    }
  }
  return [...set].sort();
}

export async function maxScores(): Promise<{ yds: number | null; v: number | null }> {
  const db = await getDb();
  const res = db.exec(
    "SELECT scale, MAX(grade_score) FROM ticks WHERE grade_score IS NOT NULL GROUP BY scale",
  );
  const out: { yds: number | null; v: number | null } = { yds: null, v: null };
  for (const row of res[0]?.values ?? []) {
    const scale = String(row[0]);
    if (scale === "yds" || scale === "v") {
      out[scale] = Number(row[1]);
    }
  }
  return out;
}

export async function queryTicks(f: TickFilters): Promise<Tick[]> {
  const db = await getDb();
  const where: string[] = [];
  const params: (string | number | null)[] = [];
  if (f.types.length > 0) {
    where.push("(" + f.types.map(() => "route_type LIKE ?").join(" OR ") + ")");
    for (const t of f.types) params.push(`%${t}%`);
  }
  if (f.dateFrom) {
    where.push("date >= ?");
    params.push(f.dateFrom);
  }
  if (f.dateTo) {
    where.push("date <= ?");
    params.push(f.dateTo);
  }
  const sql = `SELECT id, date, route, rating, notes, url, location, style, lead_style, route_type, grade_score, scale
    FROM ticks ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY date DESC, id DESC`;
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const ticks: Tick[] = [];
  while (stmt.step()) {
    const o = stmt.getAsObject() as Record<string, unknown>;
    ticks.push({
      id: Number(o.id),
      date: String(o.date),
      route: String(o.route),
      rating: String(o.rating),
      notes: String(o.notes),
      url: String(o.url),
      location: String(o.location),
      style: String(o.style),
      leadStyle: String(o.lead_style),
      routeType: String(o.route_type),
      gradeScore:
        o.grade_score === null || o.grade_score === undefined ? null : Number(o.grade_score),
      scale: String(o.scale) as Tick["scale"],
      pitches: "",
      avgStars: "",
      yourStars: "",
      yourRating: "",
      length: "",
      ratingCode: "",
    });
  }
  stmt.free();
  return ticks;
}
