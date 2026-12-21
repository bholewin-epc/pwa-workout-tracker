import Dexie, { type Table } from 'dexie';
import type { ISODate } from '../logic/dates';
import { DEFAULT_TEMPLATE, cloneDays, type WeekDays } from '../logic/progress';

export interface CheckRow { date: ISODate; key: string; doneAt: number }
export interface DayLog { date: ISODate; pain?: number; note?: string }
export interface WeekPlanRow { weekStart: ISODate; days: WeekDays }
export interface SettingRow { key: string; value: unknown }

export interface Settings {
  weeklyTarget: number;
  hipFlexorPick: string;
  template: WeekDays;
}

export const DEFAULT_SETTINGS: Settings = {
  weeklyTarget: 5,
  hipFlexorPick: 'l-sit',
  template: DEFAULT_TEMPLATE
};

export class WorkoutDB extends Dexie {
  checks!: Table<CheckRow, [ISODate, string]>;
  dayLogs!: Table<DayLog, ISODate>;
  weekPlans!: Table<WeekPlanRow, ISODate>;
  settings!: Table<SettingRow, string>;

  constructor(name = 'workout-tracker') {
    super(name);
    this.version(1).stores({
      checks: '[date+key], date',
      dayLogs: 'date',
      weekPlans: 'weekStart',
      settings: 'key'
    });
  }
}

export let db = new WorkoutDB();

/** For tests. */
export function useDatabase(d: WorkoutDB) {
  db = d;
}

export async function loadSettings(): Promise<Settings> {
  const rows = await db.settings.toArray();
  const s: Record<string, unknown> = { ...DEFAULT_SETTINGS, template: cloneDays(DEFAULT_TEMPLATE) };
  for (const r of rows) s[r.key] = r.value;
  return s as unknown as Settings;
}

export async function saveSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  await db.settings.put({ key, value });
}

export async function toggleCheck(date: ISODate, key: string, done: boolean) {
  if (done) await db.checks.put({ date, key, doneAt: Date.now() });
  else await db.checks.delete([date, key]);
}

export async function checksForRange(from: ISODate, to: ISODate): Promise<Map<ISODate, Set<string>>> {
  const rows = await db.checks.where('date').between(from, to, true, true).toArray();
  const m = new Map<ISODate, Set<string>>();
  for (const r of rows) {
    if (!m.has(r.date)) m.set(r.date, new Set());
    m.get(r.date)!.add(r.key);
  }
  return m;
}

export async function getWeekDays(weekStart: ISODate, template: WeekDays): Promise<WeekDays> {
  const row = await db.weekPlans.get(weekStart);
  return row ? row.days : cloneDays(template);
}

export async function saveWeekDays(weekStart: ISODate, days: WeekDays) {
  await db.weekPlans.put({ weekStart, days });
}

export async function saveDayLog(log: DayLog) {
  await db.dayLogs.put(log);
}
