import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'preact/hooks';
import { db } from '../db/db';
import { useChecks, useSettings, useToday } from '../hooks';
import { addDays, formatShort, fromISO, toISO, weekStartOf, type ISODate } from '../logic/dates';
import { isWorkoutDone, summarizeWeek, weekStreak } from '../logic/progress';

export function HistoryScreen() {
  const todayISO = useToday();
  const settings = useSettings();
  const [month, setMonth] = useState(() => todayISO.slice(0, 7));
  const first = `${month}-01`;
  const firstDate = fromISO(first);
  const last = toISO(new Date(firstDate.getFullYear(), firstDate.getMonth() + 1, 0));
  const gridStart = weekStartOf(first);
  const gridEnd = addDays(weekStartOf(last), 6);
  const history = useChecks('0000-00-00', '9999-99-99');
  const pains = useLiveQuery(() => db.dayLogs.where('date').between(gridStart, gridEnd, true, true).toArray(), [gridStart, gridEnd], []);
  const painBy = new Map(pains.map((p) => [p.date, p]));
  const thisWeek = weekStartOf(todayISO);
  const streak = weekStreak(thisWeek, history, settings.weeklyTarget, settings.hipFlexorPick);

  const cells: ISODate[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) cells.push(d);
  const shift = (n: number) => {
    const m = new Date(firstDate.getFullYear(), firstDate.getMonth() + n, 1);
    setMonth(toISO(m).slice(0, 7));
  };
  const weeks = Array.from({ length: 8 }, (_, i) => summarizeWeek(addDays(thisWeek, -7 * i), history, settings.weeklyTarget, settings.hipFlexorPick));

  return (
    <div class="screen">
      <div class="stat-row">
        <div class="stat"><b>{streak}</b><span>week streak at {settings.weeklyTarget}/{settings.weeklyTarget}</span></div>
        <div class="stat"><b>{[...history.values()].filter((s) => isWorkoutDone('daily-stretch', s, settings.hipFlexorPick)).length}</b><span>total stretch days</span></div>
      </div>

      <div class="week-nav">
        <button class="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
        <h1>{firstDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h1>
        <button class="icon-btn" onClick={() => shift(1)} aria-label="Next month">›</button>
      </div>
      <div class="cal">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} class="cal-h">{d}</span>)}
        {cells.map((d) => {
          const s = history.get(d) ?? new Set<string>();
          const stretch = isWorkoutDone('daily-stretch', s, settings.hipFlexorPick);
          const ess = isWorkoutDone('back-essentials', s, settings.hipFlexorPick);
          const pain = painBy.get(d)?.pain;
          const cls = ['cal-d', d.slice(0, 7) !== month ? 'out' : '', stretch ? 'done' : s.size ? 'partial' : '', d === todayISO ? 'today' : ''].join(' ');
          return (
            <div key={d} class={cls} title={pain !== undefined ? `Pain ${pain}/10` : undefined}>
              <span>{Number(d.slice(8))}</span>
              <span class="cal-marks">
                {ess && <i class="star">★</i>}
                {pain !== undefined && <i class={`pain-dot p${Math.min(3, Math.floor(pain / 3))}`}>{pain}</i>}
              </span>
            </div>
          );
        })}
      </div>
      <p class="muted small">Green = daily stretch done · ★ = back essentials · number = pain rating</p>

      <h2 class="section-title">Last 8 weeks</h2>
      <div class="weeks">
        {weeks.map((w) => (
          <div key={w.weekStart} class="week-bar">
            <span class="muted">{formatShort(w.weekStart)}</span>
            <div class="bar"><div class={w.met ? 'fill met' : 'fill'} style={{ width: `${Math.min(100, (w.stretchDays.length / w.target) * 100)}%` }} /></div>
            <span>{w.stretchDays.length}/{w.target}{w.essentialsDays.length ? ` ★${w.essentialsDays.length}` : ''}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
