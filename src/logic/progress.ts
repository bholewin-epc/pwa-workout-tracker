import { EXERCISES, checkpoints, workoutExerciseIds, type WorkoutId } from '../data/routine';
import { DAY_KEYS, weekDates, addDays, type DayKey, type ISODate } from './dates';

export interface DayPlan {
  active: boolean;
  essentials: boolean;
}
export type WeekDays = Record<DayKey, DayPlan>;

export const DEFAULT_TEMPLATE: WeekDays = {
  mon: { active: true, essentials: true },
  tue: { active: true, essentials: false },
  wed: { active: true, essentials: false },
  thu: { active: true, essentials: true },
  fri: { active: true, essentials: false },
  sat: { active: false, essentials: false },
  sun: { active: false, essentials: false }
};

export function cloneDays(d: WeekDays): WeekDays {
  return Object.fromEntries(DAY_KEYS.map((k) => [k, { ...d[k] }])) as WeekDays;
}

/** Workouts shown for a day, in display order. */
export function workoutsForDay(plan: DayPlan): WorkoutId[] {
  if (!plan.active) return [];
  const list: WorkoutId[] = ['daily-stretch'];
  if (plan.essentials) list.push('back-essentials');
  list.push('bulletproof');
  return list;
}

export function workoutKeys(id: WorkoutId, hipFlexorPick: string): string[] {
  return workoutExerciseIds(id, hipFlexorPick).flatMap((e) => checkpoints(EXERCISES[e]).map((c) => c.key));
}

export function isWorkoutDone(id: WorkoutId, done: Set<string>, hipFlexorPick: string): boolean {
  return workoutKeys(id, hipFlexorPick).every((k) => done.has(k));
}

export interface WeekSummary {
  weekStart: ISODate;
  stretchDays: ISODate[];
  essentialsDays: ISODate[];
  target: number;
  met: boolean;
}

/** checksByDate: date -> set of checkpoint keys completed that day. */
export function summarizeWeek(
  weekStart: ISODate,
  checksByDate: Map<ISODate, Set<string>>,
  target: number,
  hipFlexorPick: string
): WeekSummary {
  const stretchDays: ISODate[] = [];
  const essentialsDays: ISODate[] = [];
  for (const d of weekDates(weekStart)) {
    const done = checksByDate.get(d) ?? new Set<string>();
    if (isWorkoutDone('daily-stretch', done, hipFlexorPick)) stretchDays.push(d);
    if (isWorkoutDone('back-essentials', done, hipFlexorPick)) essentialsDays.push(d);
  }
  return { weekStart, stretchDays, essentialsDays, target, met: stretchDays.length >= target };
}

/**
 * Consecutive weeks meeting the target, counting back from the current week.
 * The current week counts only once it has been met (it isn't over yet).
 */
export function weekStreak(
  currentWeekStart: ISODate,
  checksByDate: Map<ISODate, Set<string>>,
  target: number,
  hipFlexorPick: string,
  maxWeeks = 520
): number {
  let streak = 0;
  if (summarizeWeek(currentWeekStart, checksByDate, target, hipFlexorPick).met) streak++;
  let ws = addDays(currentWeekStart, -7);
  for (let i = 0; i < maxWeeks; i++) {
    if (!summarizeWeek(ws, checksByDate, target, hipFlexorPick).met) break;
    streak++;
    ws = addDays(ws, -7);
  }
  return streak;
}
