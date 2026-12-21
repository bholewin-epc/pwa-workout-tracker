import { lerpPose, lerpVec, pelvisFromAnchor, type Pose, type Vec } from './rig';
import type { Clip } from './clips';

const ease = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t);

export function clipDuration(c: Clip): number {
  return c.frames.reduce((s, f) => s + f.hold + f.move, 0);
}

/** Pose + pelvis position at time ms (looping). */
export function sampleClip(c: Clip, ms: number): { pose: Pose; pelvis: Vec } {
  const total = clipDuration(c);
  let t = ((ms % total) + total) % total;
  for (let i = 0; i < c.frames.length; i++) {
    const a = c.frames[i];
    const b = c.frames[(i + 1) % c.frames.length];
    const pa = pelvisFromAnchor(a.pose, a.anchor ?? c.anchor);
    if (t < a.hold) return { pose: a.pose, pelvis: pa };
    t -= a.hold;
    if (t < a.move) {
      const k = ease(t / a.move);
      const pb = pelvisFromAnchor(b.pose, b.anchor ?? c.anchor);
      return { pose: lerpPose(a.pose, b.pose, k), pelvis: lerpVec(pa, pb, k) };
    }
    t -= a.move;
  }
  const f = c.frames[0];
  return { pose: f.pose, pelvis: pelvisFromAnchor(f.pose, f.anchor ?? c.anchor) };
}

/** Time of the keyframe with the most motion from the first (for static thumbnails). */
export function peakTime(c: Clip): number {
  if (c.frames.length < 2) return 0;
  const f0 = c.frames[0];
  return f0.hold + f0.move + 1;
}
