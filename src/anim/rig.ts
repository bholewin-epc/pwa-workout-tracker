// 2D crash-test-dummy rig.
// Angles are absolute, in degrees: 0 = pointing down, 90 = forward (+x), 180 = up, -90 = backward.
// Each angle is the direction of a segment from its parent joint to its child joint.

export type Vec = { x: number; y: number };

export interface Pose {
  torsoLow: number; // pelvis -> mid spine
  torsoUp: number; // mid spine -> neck
  head: number; // neck -> head
  thighL: number; shinL: number; footL?: number; // foot is relative to shin, default 90
  thighR: number; shinR: number; footR?: number;
  upperArmL: number; forearmL: number;
  upperArmR: number; forearmR: number;
  armsCrossed?: boolean; // 0/1 when interpolating
}

export type AnchorJoint = 'pelvis' | 'ankleL' | 'kneeL' | 'wristL';
export interface Anchor { joint: AnchorJoint; x: number; y: number }

export const LEN = {
  torsoLow: 26, torsoUp: 26, neck: 18, headR: 11,
  shoulderDrop: 6, upperArm: 30, forearm: 28, thigh: 44, shin: 44, foot: 14
};

export const dir = (deg: number): Vec => {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r), y: Math.cos(r) };
};
const add = (a: Vec, b: Vec, k = 1): Vec => ({ x: a.x + b.x * k, y: a.y + b.y * k });

export interface Skeleton {
  pelvis: Vec; mid: Vec; neck: Vec; head: Vec; shoulder: Vec;
  kneeL: Vec; ankleL: Vec; toeL: Vec; kneeR: Vec; ankleR: Vec; toeR: Vec;
  elbowL: Vec; wristL: Vec; elbowR: Vec; wristR: Vec;
}

export function pelvisFromAnchor(p: Pose, a: Anchor): Vec {
  const at = { x: a.x, y: a.y };
  switch (a.joint) {
    case 'pelvis':
      return at;
    case 'kneeL':
      return add(at, dir(p.thighL), -LEN.thigh);
    case 'ankleL':
      return add(add(at, dir(p.shinL), -LEN.shin), dir(p.thighL), -LEN.thigh);
    case 'wristL': {
      const shoulder = add(add(at, dir(p.forearmL), -LEN.forearm), dir(p.upperArmL), -LEN.upperArm);
      const neck = add(shoulder, dir(p.torsoUp), LEN.shoulderDrop);
      return add(add(neck, dir(p.torsoUp), -LEN.torsoUp), dir(p.torsoLow), -LEN.torsoLow);
    }
  }
}

export function solve(p: Pose, pelvis: Vec): Skeleton {
  const mid = add(pelvis, dir(p.torsoLow), LEN.torsoLow);
  const neck = add(mid, dir(p.torsoUp), LEN.torsoUp);
  const head = add(neck, dir(p.head), LEN.neck);
  const shoulder = add(neck, dir(p.torsoUp), -LEN.shoulderDrop);
  const kneeL = add(pelvis, dir(p.thighL), LEN.thigh);
  const ankleL = add(kneeL, dir(p.shinL), LEN.shin);
  const toeL = add(ankleL, dir(p.shinL + (p.footL ?? 90)), LEN.foot);
  const kneeR = add(pelvis, dir(p.thighR), LEN.thigh);
  const ankleR = add(kneeR, dir(p.shinR), LEN.shin);
  const toeR = add(ankleR, dir(p.shinR + (p.footR ?? 90)), LEN.foot);
  const elbowL = add(shoulder, dir(p.upperArmL), LEN.upperArm);
  const wristL = add(elbowL, dir(p.forearmL), LEN.forearm);
  const elbowR = add(shoulder, dir(p.upperArmR), LEN.upperArm);
  const wristR = add(elbowR, dir(p.forearmR), LEN.forearm);
  return { pelvis, mid, neck, head, shoulder, kneeL, ankleL, toeL, kneeR, ankleR, toeR, elbowL, wristL, elbowR, wristR };
}

const POSE_KEYS: (keyof Pose)[] = [
  'torsoLow', 'torsoUp', 'head', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
  'upperArmL', 'forearmL', 'upperArmR', 'forearmR'
];

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const out = { ...a } as Pose;
  for (const k of POSE_KEYS) {
    const av = (a[k] as number | undefined) ?? 90;
    const bv = (b[k] as number | undefined) ?? 90;
    (out as unknown as Record<string, number>)[k] = av + (bv - av) * t;
  }
  out.armsCrossed = t < 0.5 ? a.armsCrossed : b.armsCrossed;
  return out;
}

export const lerpVec = (a: Vec, b: Vec, t: number): Vec => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
