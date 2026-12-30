import * as fs from 'fs';
import * as path from 'path';
import { DailyReport, DailyReportSchema, TrendingProject } from './schema';

const DAILY_DIR = path.join(process.cwd(), 'data', 'daily');
const AGY_CATALOG_PATH = path.join(process.cwd(), 'data', 'antigravity', 'recommendations.json');

export function getAvailableDates(): string[] {
  if (!fs.existsSync(DAILY_DIR)) return [];
  return fs
    .readdirSync(DAILY_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .map((f) => f.replace(/\.json$/, ''))
    .sort((a, b) => b.localeCompare(a)); // newest first
}

export function getDailyReportByDate(date: string): DailyReport | null {
  const filePath = path.join(DAILY_DIR, `${date}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  return DailyReportSchema.parse(raw);
}

export function getLatestDailyReport(): DailyReport | null {
  const dates = getAvailableDates();
  if (dates.length === 0) return null;
  return getDailyReportByDate(dates[0]);
}

export interface CatalogProject extends TrendingProject {
  firstSeenDate: string;
  lastUpdatedDate: string;
}

export function getAntigravityCatalog(): CatalogProject[] {
  if (fs.existsSync(AGY_CATALOG_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(AGY_CATALOG_PATH, 'utf-8')) as CatalogProject[];
    } catch {
      // fallback to scanning daily reports
    }
  }
  const dates = getAvailableDates();
  const map = new Map<string, CatalogProject>();
  for (const d of [...dates].reverse()) {
    const rep = getDailyReportByDate(d);
    if (!rep) continue;
    for (const p of rep.projects) {
      if (p.antigravity?.isRecommended) {
        const prev = map.get(p.id);
        map.set(p.id, {
          ...p,
          firstSeenDate: prev?.firstSeenDate || d,
          lastUpdatedDate: d,
        });
      }
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0)
  );
}
