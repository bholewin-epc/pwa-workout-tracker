import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'preact/hooks';
import { db, loadSettings, DEFAULT_SETTINGS, type Settings } from './db/db';
import { cloneDays } from './logic/progress';
import { today, type ISODate } from './logic/dates';

export function useSettings(): Settings {
  return useLiveQuery(() => loadSettings(), [], { ...DEFAULT_SETTINGS, template: cloneDays(DEFAULT_SETTINGS.template) });
}

export function useChecks(from: ISODate, to: ISODate): Map<ISODate, Set<string>> {
  return useLiveQuery(
    async () => {
      const rows = await db.checks.where('date').between(from, to, true, true).toArray();
      const m = new Map<ISODate, Set<string>>();
      for (const r of rows) {
        if (!m.has(r.date)) m.set(r.date, new Set());
        m.get(r.date)!.add(r.key);
      }
      return m;
    },
    [from, to],
    new Map()
  );
}

/** Current local date, refreshed when the app returns to the foreground or the day rolls over. */
export function useToday(): ISODate {
  const [d, setD] = useState(today());
  useEffect(() => {
    const update = () => setD(today());
    const id = setInterval(update, 60_000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return d;
}

export function useHashRoute(): string {
  const get = () => location.hash.replace(/^#\/?/, '') || 'today';
  const [r, setR] = useState(get());
  useEffect(() => {
    const on = () => setR(get());
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return r;
}
