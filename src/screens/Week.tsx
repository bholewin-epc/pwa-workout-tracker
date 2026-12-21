import { useState } from 'preact/hooks';
import { saveWeekDays } from '../db/db';
import { useChecks, useSettings, useToday } from '../hooks';
import { DAY_KEYS, DAY_LABELS, addDays, formatShort, weekDates, weekStartOf } from '../logic/dates';
import { cloneDays, isWorkoutDone, summarizeWeek } from '../logic/progress';
import { useWeekDays } from './Today';
import { Ring } from '../components/WeekHeader';

export function WeekScreen() {
  const todayISO = useToday();
  const settings = useSettings();
  const [ws, setWs] = useState(weekStartOf(todayISO));
  const days = useWeekDays(ws, settings.template);
  const checks = useChecks(ws, addDays(ws, 6));
  const summary = summarizeWeek(ws, checks, settings.weeklyTarget, settings.hipFlexorPick);
  const dates = weekDates(ws);
  const activeCount = DAY_KEYS.filter((k) => days[k].active).length;

  const update = (k: (typeof DAY_KEYS)[number], patch: Partial<{ active: boolean; essentials: boolean }>) => {
    const next = cloneDays(days);
    next[k] = { ...next[k], ...patch };
    saveWeekDays(ws, next);
  };

  return (
    <div class="screen">
      <div class="week-nav">
        <button class="icon-btn" onClick={() => setWs(addDays(ws, -7))} aria-label="Previous week">‹</button>
        <h1>{formatShort(ws)} – {formatShort(addDays(ws, 6))}</h1>
        <button class="icon-btn" onClick={() => setWs(addDays(ws, 7))} aria-label="Next week">›</button>
      </div>
      <div class="week-summary">
        <Ring value={summary.stretchDays.length} target={settings.weeklyTarget} />
        <div>
          <p><b>{activeCount}</b> active days planned{activeCount < settings.weeklyTarget && <span class="warn"> (below your target of {settings.weeklyTarget})</span>}</p>
          <p class="muted">Back essentials done {summary.essentialsDays.length}× · goal 1–2</p>
        </div>
      </div>
      <div class="week-list">
        {DAY_KEYS.map((k, i) => {
          const d = dates[i];
          const done = checks.get(d) ?? new Set<string>();
          const stretchDone = isWorkoutDone('daily-stretch', done, settings.hipFlexorPick);
          const essDone = isWorkoutDone('back-essentials', done, settings.hipFlexorPick);
          const isPast = d < todayISO;
          const p = days[k];
          return (
            <div key={k} class={`week-row ${d === todayISO ? 'today' : ''}`}>
              <div class="week-day">
                <b>{DAY_LABELS[k]}</b>
                <span class="muted">{formatShort(d)}</span>
              </div>
              <div class="week-status">
                {stretchDone ? <span class="tag ok">Stretch ✓</span> : isPast && p.active ? <span class="tag miss">Missed</span> : null}
                {essDone && <span class="tag ok">Essentials ✓</span>}
              </div>
              <div class="week-toggles">
                <button class={p.active ? 'seg on' : 'seg'} onClick={() => update(k, { active: !p.active })}>
                  {p.active ? 'Active' : 'Rest'}
                </button>
                <button class={p.essentials && p.active ? 'seg on' : 'seg'} disabled={!p.active}
                  onClick={() => update(k, { essentials: !p.essentials })}>
                  Essentials
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <button class="btn ghost" onClick={() => saveWeekDays(ws, cloneDays(settings.template))}>Reset this week to my default template</button>
      <p class="muted small">Change the default template in Settings.</p>
    </div>
  );
}
