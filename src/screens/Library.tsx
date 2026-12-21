import { useState } from 'preact/hooks';
import { EXERCISES, HIP_FLEXOR_OPTIONS, prescriptionLabel } from '../data/routine';
import { saveSetting } from '../db/db';
import { useSettings } from '../hooks';
import { Dummy } from '../components/Dummy';
import { ExerciseSheet } from '../components/ExerciseSheet';

const GROUPS: { title: string; ids: string[]; note?: string }[] = [
  { title: 'Essentials', ids: ['couch-stretch', 'hyperextension', 'ql-raise'], note: 'Couch stretch 5×/week. Hyperextension + QL raise superset 1-2×/week.' },
  { title: 'Hip flexor strength (pick 1)', ids: HIP_FLEXOR_OPTIONS },
  { title: 'Bulletproof extras', ids: ['jefferson-curl', 'seated-gm', 'rdl'] }
];

export function LibraryScreen() {
  const settings = useSettings();
  const all = GROUPS.flatMap((g) => g.ids);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div class="screen">
      <h1>Exercise library</h1>
      {GROUPS.map((g) => (
        <section key={g.title}>
          <h2 class="section-title">{g.title}</h2>
          {g.note && <p class="muted small">{g.note}</p>}
          <div class="lib-grid">
            {g.ids.map((id) => {
              const ex = EXERCISES[id];
              const picked = settings.hipFlexorPick === id;
              return (
                <div key={id} class="lib-card">
                  <button class="lib-main" onClick={() => setOpen(all.indexOf(id))}>
                    <Dummy clipId={ex.clip} animate={false} />
                    <b>{ex.name}</b>
                    <span class="muted small">{prescriptionLabel(ex.prescription)}</span>
                  </button>
                  {ex.hipFlexorOption && (
                    <button class={picked ? 'seg on' : 'seg'} onClick={() => saveSetting('hipFlexorPick', id)}>
                      {picked ? 'In my routine' : 'Use this one'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
      <p class="muted small">Source: r/backpain "My guide to completely eliminate low back pain". Not medical advice; stop if anything causes sharp or radiating pain.</p>
      {open !== null && <ExerciseSheet ids={all} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
