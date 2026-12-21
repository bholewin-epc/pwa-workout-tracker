import { describe, expect, it } from 'vitest';
import { addDays, dayKeyOf, weekStartOf } from '../src/logic/dates';
import { summarizeWeek, weekStreak, workoutKeys, workoutsForDay, DEFAULT_TEMPLATE } from '../src/logic/progress';
import { checkpoints, EXERCISES, prescriptionLabel } from '../src/data/routine';

const PICK = 'l-sit';
const stretchKeys = workoutKeys('daily-stretch', PICK);
const essKeys = workoutKeys('back-essentials', PICK);

function checks(entries: Record<string, string[]>) {
  return new Map(Object.entries(entries).map(([d, k]) => [d, new Set(k)]));
}

describe('dates', () => {
  it('weeks start on Monday', () => {
    expect(weekStartOf('2026-12-21')).toBe('2026-12-21'); // Monday
    expect(weekStartOf('2026-12-27')).toBe('2026-12-21'); // Sunday
    expect(weekStartOf('2026-12-28')).toBe('2026-12-28');
    expect(dayKeyOf('2026-12-27')).toBe('sun');
  });
  it('crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(weekStartOf('2027-01-01')).toBe('2026-12-28');
  });
});

describe('routine', () => {
  it('builds per-side checkpoints', () => {
    expect(checkpoints(EXERCISES['couch-stretch']).map((c) => c.label)).toEqual(['L', 'R']);
    expect(checkpoints(EXERCISES['ql-raise']).map((c) => c.label)).toEqual(['1L', '1R', '2L', '2R']);
    expect(checkpoints(EXERCISES['hyperextension']).map((c) => c.label)).toEqual(['1', '2']);
  });
  it('labels prescriptions', () => {
    expect(prescriptionLabel(EXERCISES['couch-stretch'].prescription)).toBe('1 min each side');
    expect(prescriptionLabel(EXERCISES['rdl'].prescription)).toBe('3 × 10');
  });
  it('default template: weekdays active, essentials Mon and Thu', () => {
    expect(workoutsForDay(DEFAULT_TEMPLATE.mon)).toEqual(['daily-stretch', 'back-essentials', 'bulletproof']);
    expect(workoutsForDay(DEFAULT_TEMPLATE.tue)).toEqual(['daily-stretch', 'bulletproof']);
    expect(workoutsForDay(DEFAULT_TEMPLATE.sat)).toEqual([]);
  });
});

describe('weekly target', () => {
  const ws = '2026-12-21';
  it('counts a day only when both stretch sides are done', () => {
    const c = checks({
      '2026-12-21': stretchKeys,
      '2026-12-22': [stretchKeys[0]],
      '2026-12-23': [...stretchKeys, ...essKeys]
    });
    const s = summarizeWeek(ws, c, 5, PICK);
    expect(s.stretchDays).toEqual(['2026-12-21', '2026-12-23']);
    expect(s.essentialsDays).toEqual(['2026-12-23']);
    expect(s.met).toBe(false);
  });
  it('meets the target with any 5 days, rest days included', () => {
    const days = ['2026-12-21', '2026-12-22', '2026-12-24', '2026-12-26', '2026-12-27'];
    const s = summarizeWeek(ws, checks(Object.fromEntries(days.map((d) => [d, stretchKeys]))), 5, PICK);
    expect(s.met).toBe(true);
  });
  it('streak counts consecutive met weeks, current week only once met', () => {
    const entries: Record<string, string[]> = {};
    for (const w of ['2026-12-07', '2026-12-14']) for (let i = 0; i < 5; i++) entries[addDays(w, i)] = stretchKeys;
    entries['2026-12-21'] = stretchKeys; // current week in progress
    expect(weekStreak(ws, checks(entries), 5, PICK)).toBe(2);
    for (let i = 1; i < 5; i++) entries[addDays(ws, i)] = stretchKeys;
    expect(weekStreak(ws, checks(entries), 5, PICK)).toBe(3);
  });
});
