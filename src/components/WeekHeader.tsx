import { DAY_KEYS, DAY_LABELS, weekDates, type ISODate } from '../logic/dates';
import type { WeekDays, WeekSummary } from '../logic/progress';

export function Ring({ value, target }: { value: number; target: number }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, value / target);
  return (
    <svg viewBox="0 0 64 64" class="ring" aria-label={`${value} of ${target} days this week`}>
      <circle cx="32" cy="32" r={r} class="ring-bg" />
      {frac > 0 && <circle cx="32" cy="32" r={r} class={frac >= 1 ? 'ring-fg met' : 'ring-fg'}
        stroke-dasharray={`${c * frac} ${c}`} transform="rotate(-90 32 32)" />}
      <text x="32" y="37" text-anchor="middle" class="ring-text">{value}/{target}</text>
    </svg>
  );
}

export function WeekHeader({ summary, days, todayISO }: { summary: WeekSummary; days: WeekDays; todayISO: ISODate }) {
  const dates = weekDates(summary.weekStart);
  return (
    <div class="week-header">
      <Ring value={summary.stretchDays.length} target={summary.target} />
      <div class="week-header-right">
        <div class="dots">
          {dates.map((d, i) => {
            const k = DAY_KEYS[i];
            const done = summary.stretchDays.includes(d);
            const rest = !days[k].active;
            const cls = ['dot', done ? 'done' : '', rest && !done ? 'rest' : '', d === todayISO ? 'today' : ''].join(' ');
            return (
              <div key={d} class="dot-col">
                <span class={cls}>{summary.essentialsDays.includes(d) ? '★' : ''}</span>
                <span class="dot-label">{DAY_LABELS[k][0]}</span>
              </div>
            );
          })}
        </div>
        <div class="chips">
          <span class={summary.essentialsDays.length >= 1 ? 'chip ok' : 'chip'}>
            Essentials {summary.essentialsDays.length} · goal 1–2
          </span>
        </div>
      </div>
    </div>
  );
}
