import 'fake-indexeddb/auto';
import { describe, expect, it, beforeEach } from 'vitest';
import { WorkoutDB, useDatabase, toggleCheck, checksForRange, loadSettings, saveSetting, getWeekDays, saveWeekDays } from '../src/db/db';
import { exportData, importData, resetAll } from '../src/db/backup';
import { DEFAULT_TEMPLATE, cloneDays } from '../src/logic/progress';

let n = 0;
beforeEach(() => useDatabase(new WorkoutDB(`test-${n++}`)));

describe('db', () => {
  it('toggles checks per day', async () => {
    await toggleCheck('2026-12-21', 'couch-stretch|1|L', true);
    await toggleCheck('2026-12-21', 'couch-stretch|1|R', true);
    await toggleCheck('2026-12-21', 'couch-stretch|1|R', false);
    await toggleCheck('2026-12-22', 'rdl|1|-', true);
    const m = await checksForRange('2026-12-21', '2026-12-27');
    expect([...m.get('2026-12-21')!]).toEqual(['couch-stretch|1|L']);
    expect(m.get('2026-12-22')!.has('rdl|1|-')).toBe(true);
  });
  it('defaults settings and persists changes', async () => {
    expect((await loadSettings()).weeklyTarget).toBe(5);
    expect((await loadSettings()).hipFlexorPick).toBe('l-sit');
    await saveSetting('weeklyTarget', 4);
    expect((await loadSettings()).weeklyTarget).toBe(4);
  });
  it('uses the template until a week is edited', async () => {
    const t = cloneDays(DEFAULT_TEMPLATE);
    expect((await getWeekDays('2026-12-21', t)).sat.active).toBe(false);
    const edited = cloneDays(t);
    edited.sat.active = true;
    edited.wed.active = false;
    await saveWeekDays('2026-12-21', edited);
    const got = await getWeekDays('2026-12-21', t);
    expect(got.sat.active).toBe(true);
    expect(got.wed.active).toBe(false);
    expect((await getWeekDays('2026-12-28', t)).sat.active).toBe(false);
  });
  it('round-trips a backup', async () => {
    await toggleCheck('2026-12-21', 'couch-stretch|1|L', true);
    await saveSetting('weeklyTarget', 6);
    const backup = JSON.parse(JSON.stringify(await exportData()));
    await resetAll();
    expect((await checksForRange('2026-12-01', '2026-12-31')).size).toBe(0);
    await importData(backup);
    expect((await checksForRange('2026-12-01', '2026-12-31')).get('2026-12-21')!.size).toBe(1);
    expect((await loadSettings()).weeklyTarget).toBe(6);
  });
  it('rejects non-backup files', async () => {
    await expect(importData({} as never)).rejects.toThrow();
  });
});
