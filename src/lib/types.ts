export type GradeScale = "yds" | "v" | "other";

export interface TickRow {
  date: string;
  route: string;
  rating: string;
  notes: string;
  url: string;
  pitches: string;
  location: string;
  avgStars: string;
  yourStars: string;
  style: string;
  leadStyle: string;
  routeType: string;
  yourRating: string;
  length: string;
  ratingCode: string;
}

export interface Tick extends TickRow {
  id: number;
  gradeScore: number | null;
  scale: GradeScale;
}

export interface TickFilters {
  types: string[];
  dateFrom: string;
  dateTo: string;
  discipline: "yds" | "v";
  targetScore: number | null;
  includeTR: boolean;
  includeFellHung: boolean;
  includeAttempts: boolean;
}
