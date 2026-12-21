import { useRef, useState } from 'preact/hooks';
import { saveSetting } from '../db/db';
import { exportData, importData, resetAll, shareOrDownload } from '../db/backup';
import { useSettings } from '../hooks';
import { DAY_KEYS, DAY_LABELS } from '../logic/dates';
import { cloneDays, DEFAULT_TEMPLATE } from '../logic/progress';

export function SettingsScreen() {
  const s = useSettings();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  const setTemplate = (k: (typeof DAY_KEYS)[number], patch: Partial<{ active: boolean; essentials: boolean }>) => {
    const t = cloneDays(s.template);
    t[k] = { ...t[k], ...patch };
    saveSetting('template', t);
  };

  return (
    <div class="screen">
      <h1>Settings</h1>

      <section class="card">
        <h3>Weekly target</h3>
        <div class="stepper">
          <button class="icon-btn" onClick={() => saveSetting('weeklyTarget', Math.max(1, s.weeklyTarget - 1))}>−</button>
          <b>{s.weeklyTarget} days / week</b>
          <button class="icon-btn" onClick={() => saveSetting('weeklyTarget', Math.min(7, s.weeklyTarget + 1))}>+</button>
        </div>
        <p class="muted small">A day counts when the daily couch stretch is done on both sides. Weeks run Monday to Sunday.</p>
      </section>

      <section class="card">
        <h3>Default week template</h3>
        <p class="muted small">New weeks start from this. You can still change any day on the Week tab.</p>
        {DAY_KEYS.map((k) => (
          <div key={k} class="tmpl-row">
            <b>{DAY_LABELS[k]}</b>
            <button class={s.template[k].active ? 'seg on' : 'seg'} onClick={() => setTemplate(k, { active: !s.template[k].active })}>
              {s.template[k].active ? 'Active' : 'Rest'}
            </button>
            <button class={s.template[k].essentials && s.template[k].active ? 'seg on' : 'seg'} disabled={!s.template[k].active}
              onClick={() => setTemplate(k, { essentials: !s.template[k].essentials })}>Essentials</button>
          </div>
        ))}
        <button class="btn ghost" onClick={() => saveSetting('template', cloneDays(DEFAULT_TEMPLATE))}>Restore default</button>
      </section>

      <section class="card">
        <h3>Backup</h3>
        <p class="muted small">Your data lives only on this phone. Export a backup now and then (save it to Files or iCloud Drive).</p>
        <div class="row-actions">
          <button class="btn primary" onClick={async () => shareOrDownload(await exportData())}>Export backup</button>
          <button class="btn" onClick={() => file.current?.click()}>Import backup</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = (e.target as HTMLInputElement).files?.[0];
          if (!f) return;
          try {
            const data = JSON.parse(await f.text());
            if (!confirm('Replace all data on this phone with this backup?')) return;
            await importData(data);
            setMsg('Backup restored.');
          } catch (err) {
            setMsg(`Import failed: ${(err as Error).message}`);
          } finally {
            (e.target as HTMLInputElement).value = '';
          }
        }} />
        {msg && <p class="small">{msg}</p>}
      </section>

      <section class="card">
        <h3>Reset</h3>
        <button class="btn danger" onClick={async () => {
          if (confirm('Delete all workout history and settings on this phone? This cannot be undone.')) {
            await resetAll();
            setMsg('All data deleted.');
          }
        }}>Delete all data</button>
      </section>
      <p class="muted small center">Back Routine v{__APP_VERSION__}</p>
    </div>
  );
}
