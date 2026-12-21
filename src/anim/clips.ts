import type { Anchor, Pose } from './rig';

export type Prop =
  | { kind: 'floor'; y: number }
  | { kind: 'rect'; x: number; y: number; w: number; h: number; r?: number; rot?: number; tone?: 'pad' | 'frame' | 'box' }
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number; w?: number }
  | { kind: 'circle'; x: number; y: number; r: number; tone?: 'pad' | 'frame' };

export type HandProp = 'none' | 'dumbbell' | 'barbell' | 'backbar';

export interface Keyframe {
  pose: Pose;
  anchor?: Anchor;
  hold: number; // ms to stay on this pose
  move: number; // ms to move to the next keyframe
}

export interface Clip {
  id: string;
  view: 'side' | 'front';
  anchor: Anchor;
  props: Prop[];
  hand: HandProp;
  frames: Keyframe[];
  caption?: string;
}

const STAND: Pose = {
  torsoLow: 180, torsoUp: 180, head: 180,
  thighL: 0, shinL: 0, thighR: 0, shinR: 0,
  upperArmL: 0, forearmL: 0, upperArmR: 4, forearmR: 6
};

const pose = (over: Partial<Pose>): Pose => ({ ...STAND, ...over });
const FLOOR: Prop = { kind: 'floor', y: 200 };

// ---------- Couch stretch ----------
const couchA = pose({
  torsoLow: 160, torsoUp: 150, head: 160,
  thighL: -32, shinL: 180, footL: 0,
  thighR: 90, shinR: 0,
  upperArmL: 40, forearmL: 70, upperArmR: 36, forearmR: 66
});
const couchB = pose({
  torsoLow: 182, torsoUp: 180, head: 180,
  thighL: -12, shinL: 180, footL: 0,
  thighR: 86, shinR: 0,
  upperArmL: 22, forearmL: 55, upperArmR: 18, forearmR: 52
});

// ---------- Hyperextension (45° bench) ----------
const hyperLeg = { thighL: -45, shinL: -45, thighR: -45, shinR: -45 };
const hyperTop = pose({ ...hyperLeg, torsoLow: 135, torsoUp: 135, head: 140, armsCrossed: true });
const hyperBottom = pose({ ...hyperLeg, torsoLow: 25, torsoUp: 10, head: 5, armsCrossed: true });
const benchProps = (): Prop[] => [
  FLOOR,
  { kind: 'rect', x: 136, y: 118, w: 40, h: 14, r: 6, rot: -45, tone: 'pad' },
  { kind: 'circle', x: 72, y: 177, r: 7, tone: 'pad' },
  { kind: 'line', x1: 152, y1: 138, x2: 152, y2: 200, w: 5 },
  { kind: 'line', x1: 70, y1: 190, x2: 70, y2: 200, w: 5 },
  { kind: 'line', x1: 70, y1: 196, x2: 152, y2: 196, w: 5 },
  { kind: 'line', x1: 80, y1: 194, x2: 98, y2: 176, w: 5 }
];

// ---------- QL raise (front view, side-lying on the same bench) ----------
const qlTop = pose({ ...hyperLeg, torsoLow: 135, torsoUp: 137, head: 140, armsCrossed: true });
const qlBottom = pose({ ...hyperLeg, torsoLow: 60, torsoUp: 45, head: 45, armsCrossed: true });

// ---------- L-sit ----------
const lsitDown = pose({
  torsoLow: 180, torsoUp: 180, head: 180,
  thighL: 90, shinL: 90, footL: 100, thighR: 90, shinR: 90, footR: 100,
  upperArmL: -25, forearmL: 40, upperArmR: -25, forearmR: 40
});
const lsitUp = pose({
  torsoLow: 172, torsoUp: 178, head: 180,
  thighL: 92, shinL: 92, footL: 100, thighR: 92, shinR: 92, footR: 100,
  upperArmL: -2, forearmL: 2, upperArmR: -2, forearmR: 2
});

// ---------- Garhammer raise (hanging) ----------
const hangArms = { upperArmL: 180, forearmL: 180, upperArmR: 180, forearmR: 180 };
const garDown = pose({ ...hangArms, thighL: 4, shinL: 0, thighR: 2, shinR: -2, footL: 70, footR: 70 });
const garUp = pose({ ...hangArms, torsoLow: 205, torsoUp: 192, head: 182, thighL: 160, shinL: 40, thighR: 156, shinR: 36, footL: 60, footR: 60 });

// ---------- Reverse squat (supine knee drive) ----------
const supine = { torsoLow: -90, torsoUp: -90, head: -90, upperArmL: 95, forearmL: 92, upperArmR: 95, forearmR: 92 };
const revOut = pose({ ...supine, thighL: 90, shinL: 90, footL: 170, thighR: 92, shinR: 92, footR: 170 });
const revIn = pose({ ...supine, thighL: 200, shinL: 100, footL: 160, thighR: 196, shinR: 96, footR: 160 });

// ---------- Jefferson curl (on a box) ----------
const jcTop = pose({ upperArmL: 0, forearmL: 0, upperArmR: 2, forearmR: 2 });
const jcMid = pose({ torsoLow: 170, torsoUp: 120, head: 70, upperArmL: 20, forearmL: 10, upperArmR: 22, forearmR: 12 });
const jcBottom = pose({
  torsoLow: 70, torsoUp: 12, head: -10, thighL: 8, shinL: -4, thighR: 8, shinR: -4,
  upperArmL: 2, forearmL: 0, upperArmR: 4, forearmR: 2
});

// ---------- Seated good morning ----------
const barArms = (t: number) => ({ upperArmL: t - 210, forearmL: t - 15, upperArmR: t - 205, forearmR: t - 12 });
const sgmUp = pose({ thighL: 90, shinL: 0, thighR: 88, shinR: -2, ...barArms(180) });
const sgmDown = pose({ thighL: 90, shinL: 0, thighR: 88, shinR: -2, torsoLow: 100, torsoUp: 100, head: 105, ...barArms(100) });

// ---------- RDL ----------
const rdlTop = pose({ upperArmL: 0, forearmL: 0, upperArmR: 2, forearmR: 2 });
const rdlBottom = pose({
  torsoLow: 100, torsoUp: 98, head: 100,
  thighL: 22, shinL: -8, thighR: 22, shinR: -8,
  upperArmL: 2, forearmL: 0, upperArmR: 4, forearmR: 2
});

export const CLIPS: Record<string, Clip> = {
  'couch-stretch': {
    id: 'couch-stretch', view: 'side', hand: 'none',
    anchor: { joint: 'kneeL', x: 110, y: 190 },
    props: [
      FLOOR,
      { kind: 'rect', x: 84, y: 60, w: 12, h: 140, tone: 'frame' },
      { kind: 'rect', x: 96, y: 192, w: 28, h: 8, r: 3, tone: 'pad' }
    ],
    frames: [
      { pose: couchA, hold: 500, move: 1100 },
      { pose: couchB, hold: 1800, move: 1100 }
    ]
  },
  hyperextension: {
    id: 'hyperextension', view: 'side', hand: 'none',
    anchor: { joint: 'ankleL', x: 80, y: 182 },
    props: benchProps(),
    frames: [
      { pose: hyperTop, hold: 500, move: 1300 },
      { pose: hyperBottom, hold: 300, move: 1300 }
    ]
  },
  'ql-raise': {
    id: 'ql-raise', view: 'front', hand: 'none',
    anchor: { joint: 'ankleL', x: 80, y: 182 },
    props: benchProps(),
    caption: 'Front view: lying on your side',
    frames: [
      { pose: qlTop, hold: 500, move: 1300 },
      { pose: qlBottom, hold: 300, move: 1300 }
    ]
  },
  'l-sit': {
    id: 'l-sit', view: 'side', hand: 'none',
    anchor: { joint: 'pelvis', x: 120, y: 186 },
    props: [
      FLOOR,
      { kind: 'rect', x: 106, y: 186, w: 20, h: 8, r: 2, tone: 'frame' },
      { kind: 'line', x1: 108, y1: 194, x2: 108, y2: 200, w: 4 },
      { kind: 'line', x1: 124, y1: 194, x2: 124, y2: 200, w: 4 }
    ],
    frames: [
      { pose: lsitDown, hold: 400, move: 700 },
      { pose: lsitUp, anchor: { joint: 'pelvis', x: 120, y: 172 }, hold: 900, move: 700 }
    ]
  },
  'garhammer-raise': {
    id: 'garhammer-raise', view: 'side', hand: 'none',
    anchor: { joint: 'wristL', x: 150, y: 16 },
    props: [{ kind: 'line', x1: 90, y1: 14, x2: 210, y2: 14, w: 6 }],
    frames: [
      { pose: garDown, hold: 400, move: 900 },
      { pose: garUp, hold: 400, move: 1100 }
    ]
  },
  'reverse-squat': {
    id: 'reverse-squat', view: 'side', hand: 'none',
    anchor: { joint: 'pelvis', x: 150, y: 186 },
    props: [FLOOR, { kind: 'rect', x: 60, y: 194, w: 200, h: 6, r: 2, tone: 'pad' }],
    frames: [
      { pose: revOut, hold: 300, move: 800 },
      { pose: revIn, hold: 300, move: 900 }
    ]
  },
  'jefferson-curl': {
    id: 'jefferson-curl', view: 'side', hand: 'dumbbell',
    anchor: { joint: 'ankleL', x: 150, y: 156 },
    props: [FLOOR, { kind: 'rect', x: 128, y: 160, w: 56, h: 40, r: 3, tone: 'box' }],
    frames: [
      { pose: jcTop, hold: 500, move: 1100 },
      { pose: jcMid, hold: 0, move: 1100 },
      { pose: jcBottom, hold: 600, move: 1100 },
      { pose: jcMid, hold: 0, move: 1100 }
    ]
  },
  'seated-gm': {
    id: 'seated-gm', view: 'side', hand: 'backbar',
    anchor: { joint: 'pelvis', x: 130, y: 150 },
    props: [
      FLOOR,
      { kind: 'rect', x: 92, y: 154, w: 80, h: 9, r: 3, tone: 'pad' },
      { kind: 'line', x1: 100, y1: 163, x2: 100, y2: 200, w: 5 },
      { kind: 'line', x1: 164, y1: 163, x2: 164, y2: 200, w: 5 }
    ],
    frames: [
      { pose: sgmUp, hold: 500, move: 1300 },
      { pose: sgmDown, hold: 300, move: 1300 }
    ]
  },
  rdl: {
    id: 'rdl', view: 'side', hand: 'barbell',
    anchor: { joint: 'ankleL', x: 150, y: 194 },
    props: [FLOOR],
    frames: [
      { pose: rdlTop, hold: 500, move: 1300 },
      { pose: rdlBottom, hold: 300, move: 1300 }
    ]
  }
};
