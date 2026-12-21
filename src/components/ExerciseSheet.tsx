import { useEffect, useRef } from 'preact/hooks';
import { EXERCISES, prescriptionLabel } from '../data/routine';
import { CLIPS } from '../anim/clips';
import { Dummy } from './Dummy';

export function ExerciseSheet({ ids, index, onIndex, onClose }: {
  ids: string[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ex = EXERCISES[ids[index]];
  const startY = useRef<number | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [onClose]);
  if (!ex) return null;
  const caption = CLIPS[ex.clip]?.caption;
  return (
    <div class="sheet-backdrop" onClick={onClose}>
      <div class="sheet" role="dialog" aria-label={ex.name} onClick={(e) => e.stopPropagation()}
        onTouchStart={(e) => (startY.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          if (startY.current !== null && e.changedTouches[0].clientY - startY.current > 80) onClose();
          startY.current = null;
        }}>
        <div class="sheet-grab" />
        <div class="sheet-head">
          <h2>{ex.name}</h2>
          <button class="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div class="sheet-anim"><Dummy clipId={ex.clip} /></div>
        {caption && <p class="caption">{caption}</p>}
        <p class="rx">{prescriptionLabel(ex.prescription)}{ex.prescription.note ? ` (${ex.prescription.note})` : ''} · {ex.targets}</p>
        {ex.supersetWith && <p class="muted">Superset with {EXERCISES[ex.supersetWith].name}</p>}
        <ul class="cues">{ex.cues.map((c) => <li key={c}>{c}</li>)}</ul>
        {ex.videoUrl && (
          <a class="video-link" href={ex.videoUrl} target="_blank" rel="noopener noreferrer">▶ Watch reference video</a>
        )}
        {ids.length > 1 && (
          <div class="sheet-nav">
            <button class="btn" disabled={index === 0} onClick={() => onIndex(index - 1)}>‹ Prev</button>
            <span class="muted">{index + 1} / {ids.length}</span>
            <button class="btn" disabled={index === ids.length - 1} onClick={() => onIndex(index + 1)}>Next ›</button>
          </div>
        )}
      </div>
    </div>
  );
}
