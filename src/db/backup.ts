import { db } from './db';

export interface Backup {
  app: 'pwa-workout-tracker';
  version: 1;
  exportedAt: string;
  checks: unknown[];
  dayLogs: unknown[];
  weekPlans: unknown[];
  settings: unknown[];
}

export async function exportData(): Promise<Backup> {
  const [checks, dayLogs, weekPlans, settings] = await Promise.all([
    db.checks.toArray(), db.dayLogs.toArray(), db.weekPlans.toArray(), db.settings.toArray()
  ]);
  return { app: 'pwa-workout-tracker', version: 1, exportedAt: new Date().toISOString(), checks, dayLogs, weekPlans, settings };
}

export async function importData(data: Backup) {
  if (data?.app !== 'pwa-workout-tracker' || data.version !== 1) throw new Error('Not a Back Routine backup file');
  await db.transaction('rw', [db.checks, db.dayLogs, db.weekPlans, db.settings], async () => {
    await Promise.all([db.checks.clear(), db.dayLogs.clear(), db.weekPlans.clear(), db.settings.clear()]);
    await db.checks.bulkPut(data.checks as never[]);
    await db.dayLogs.bulkPut(data.dayLogs as never[]);
    await db.weekPlans.bulkPut(data.weekPlans as never[]);
    await db.settings.bulkPut(data.settings as never[]);
  });
}

export async function resetAll() {
  await db.transaction('rw', [db.checks, db.dayLogs, db.weekPlans, db.settings], async () => {
    await Promise.all([db.checks.clear(), db.dayLogs.clear(), db.weekPlans.clear(), db.settings.clear()]);
  });
}

export async function shareOrDownload(data: Backup) {
  const json = JSON.stringify(data, null, 2);
  const name = `back-routine-backup-${data.exportedAt.slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: name });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
