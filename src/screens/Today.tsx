import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'preact/hooks';
import { EXERCISES, WORKOUTS, workoutExerciseIds, type WorkoutId } from '../data/routine';
import { db, saveDayLog, saveWeekDays, toggleCheck } from '../db/db';
import { useChecks, useSettings, useToday } from '../hooks';
import { addDays, dayKeyOf, formatLong, weekStartOf } from '../logic/dates';
import { cloneDays, isWorkoutDone, summarizeWeek, workoutsForDay, type WeekDays } from '../logic/progress';
import { WeekHeader } from '../components/WeekHeader';
import { StepRow } from '../components/StepRow';
import { ExerciseSheet } from '../components/ExerciseSheet';

export function useWeekDays(weekStart: string, template: WeekDays): WeekDays {
  const row = useLiveQuery(() => db.weekPlans.get(weekStart), [weekStart]);
  return row?.days ?? cloneDays(template);
}

export function TodayScreen() {
  const date = useToday();
  const settings = useSettings();
  const ws = weekStartOf(date);
  const days = useWeekDays(ws, settings.template);
  const checks = useChecks(ws, addDays(ws, 6));
  const dayLog = useLiveQuery(() => db.dayLogs.get(date), [date]);
  const [sheet, setSheet] = useState<{ ids: string[]; index: number } | null>(null);
  const [showOptional, setShowOptional] = useState(false);

  const done = checks.get(date) ?? new Set<string>();
  const summary = summarizeWeek(ws, checks, settings.weeklyTarget, settings.hipFlexorPick);
  const dk = dayKeyOf(date);
  const plan = days[dk];
  const workouts = workoutsForDay(plan);
  const allIds = workouts.flatMap((w) => workoutExerciseIds(w, settings.hipFlexorPick));

  const setPlan = (patch: Partial<typeof plan>) => {
    const next = cloneDays(days);
    next[dk] = { ...next[dk], ...patch };
    saveWeekDays(ws, next);
  };

  const card = (w: WorkoutId) => {
    const ids = workoutExerciseIds(w, settings.hipFlexorPick);
    const complete = isWorkoutDone(w, done, settings.hipFlexorPick);
    const optional = WORKOUTS[w].optional;
    const collapsed = optional && !showOptional;
    return (
      <section key={w} class={`card ${complete ? 'complete' : ''} ${optional ? 'optional' : ''}`}>
        <header class="card-head" onClick={optional ? () => setShowOptional(!showOptional) : undefined}>
          <div>
            <h3>{WORKOUTS[w].name}{optional && <span class="badge soft">optional</span>}</h3>
            <p class="muted">{WORKOUTS[w].blurb}</p>
          </div>
          {complete ? <span class="done-pill">Done</span> : optional && <span class="chev">{collapsed ? '▸' : '▾'}</span>}
        </header>
        {!collapsed && ids.map((id) => (
          <StepRow key={id} ex={EXERCISES[id]} done={done}
            badge={w === 'back-essentials' ? 'superset' : undefined}
            onToggle={(k, v) => toggleCheck(date, k, v)}
            onOpen={() => setSheet({ ids: allIds, index: allIds.indexOf(id) })} />
        ))}
      </section>
    );
  };

  return (
    <div class="screen">
      <h1 class="date-title">{formatLong(date)}</h1>
      <WeekHeader summary={summary} days={days} todayISO={date} />

      {!plan.active ? (
        <section class="card rest">
          <h3>Rest day</h3>
          <p class="muted">Feeling good? You can still train today and it will count.</p>
          <button class="btn primary" onClick={() => setPlan({ active: true })}>Make today an active day</button>
        </section>
      ) : (
        <>
          {workouts.map(card)}
          <div class="row-actions">
            {!plan.essentials ? (
              <button class="btn" onClick={() => setPlan({ essentials: true })}>+ Add back essentials today</button>
            ) : (
              <button class="btn ghost" onClick={() => setPlan({ essentials: false })}>Remove back essentials</button>
            )}
            <button class="btn ghost" onClick={() => setPlan({ active: false })}>Make today a rest day</button>
          </div>
        </>
      )}

      <section class="card">
        <h3>How's your back today?</h3>
        <div class="pain">
          <input type="range" min={0} max={10} step={1} value={dayLog?.pain ?? 0}
            class={dayLog?.pain === undefined ? 'unset' : ''}
            onInput={(e) => saveDayLog({ ...(dayLog ?? { date }), date, pain: Number((e.target as HTMLInputElement).value) })} />
          <span class="pain-value">{dayLog?.pain ?? '–'}<small>/10</small></span>
        </div>
        <div class="pain-scale muted"><span>No pain</span><span>Worst</span></div>
        <textarea placeholder="Notes (optional)" value={dayLog?.note ?? ''} rows={2}
          onChange={(e) => saveDayLog({ ...(dayLog ?? { date }), date, note: (e.target as HTMLTextAreaElement).value })} />
      </section>

      {sheet && (
        <ExerciseSheet ids={sheet.ids} index={sheet.index}
          onIndex={(i) => setSheet({ ...sheet, index: i })} onClose={() => setSheet(null)} />
      )}
    </div>
  );
}
