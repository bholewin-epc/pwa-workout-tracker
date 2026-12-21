import { CLIPS } from '../anim/clips';
import { clipDuration } from '../anim/player';
import { Dummy } from '../components/Dummy';

/** Dev page (#/dev-clips): every clip at evenly spaced times, for checking poses. */
export function ClipGallery() {
  return (
    <div class="screen">
      {Object.values(CLIPS).map((c) => {
        const d = clipDuration(c);
        return (
          <div key={c.id}>
            <h3>{c.id}</h3>
            <div class="gallery-row">
              {[0, 0.25, 0.5, 0.75].map((f) => <Dummy key={f} clipId={c.id} at={Math.round(d * f)} />)}
            </div>
          </div>
        );
      })}
    </div>
  );
}
