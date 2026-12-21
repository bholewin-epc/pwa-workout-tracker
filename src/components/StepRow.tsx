import { checkpoints, prescriptionLabel, type Exercise } from '../data/routine';
import { Dummy } from './Dummy';

export function StepRow({ ex, done, onToggle, onOpen, badge }: {
  ex: Exercise;
  done: Set<string>;
  onToggle: (key: string, value: boolean) => void;
  onOpen: () => void;
  badge?: string;
}) {
  const cps = checkpoints(ex);
  const all = cps.every((c) => done.has(c.key));
  return (
    <div class={all ? 'step done' : 'step'}>
      <button class="step-main" onClick={onOpen} aria-label={`Show ${ex.name} animation`}>
        <span class="step-thumb"><Dummy clipId={ex.clip} animate={false} /></span>
        <span class="step-text">
          <span class="step-name">{ex.name}</span>
          <span class="step-rx">{prescriptionLabel(ex.prescription)}{badge && <span class="badge">{badge}</span>}</span>
        </span>
      </button>
      <div class="checks">
        {cps.map((c) => {
          const on = done.has(c.key);
          return (
            <button key={c.key} class={on ? 'check on' : 'check'} aria-pressed={on}
              onClick={() => onToggle(c.key, !on)}>
              {on ? '✓' : c.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
