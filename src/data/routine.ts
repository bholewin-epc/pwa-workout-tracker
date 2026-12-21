// Routine from r/backpain "My guide to completely eliminate low back pain".
// Edit prescriptions and cues here; the UI reads everything from this file.

export type Side = 'L' | 'R';

export interface Prescription {
  sets: number;
  reps?: number;
  durationSec?: number;
  perSide?: boolean;
  note?: string;
}

export type Tier = 'essential' | 'bulletproof';

export interface Exercise {
  id: string;
  name: string;
  targets: string;
  cues: string[];
  prescription: Prescription;
  tier: Tier;
  clip: string;
  videoUrl?: string;
  supersetWith?: string;
  hipFlexorOption?: boolean;
}

export const EXERCISES: Record<string, Exercise> = {
  'couch-stretch': {
    id: 'couch-stretch',
    name: 'Couch stretch',
    targets: 'Hip flexors (stretch)',
    cues: [
      'Back knee on a pad against the wall or couch, shin up the wall',
      'Front foot flat, knee over ankle',
      'Squeeze the glute of the back leg and tuck your pelvis',
      'Bring your torso upright to deepen the stretch'
    ],
    prescription: { sets: 1, durationSec: 60, perSide: true },
    tier: 'essential',
    clip: 'couch-stretch'
  },
  hyperextension: {
    id: 'hyperextension',
    name: 'Hyperextension',
    targets: 'Low back',
    cues: [
      'Hips on the pad, heels under the roller',
      'Lower with control until you feel a stretch',
      'Raise until your body is in a straight line',
      'Squeeze glutes at the top; don\'t arch past neutral'
    ],
    prescription: { sets: 2, reps: 10 },
    tier: 'essential',
    clip: 'hyperextension',
    videoUrl: 'https://youtu.be/zLpaCMJMSnc',
    supersetWith: 'ql-raise'
  },
  'ql-raise': {
    id: 'ql-raise',
    name: 'QL raise',
    targets: 'Quadratus lumborum',
    cues: [
      'Lie on your side on the hyperextension bench, hip on the pad',
      'Arms crossed on your chest',
      'Lower sideways toward the floor',
      'Raise sideways until your body is straight'
    ],
    prescription: { sets: 2, reps: 10, perSide: true },
    tier: 'essential',
    clip: 'ql-raise',
    videoUrl: 'https://youtu.be/zLpaCMJMSnc',
    supersetWith: 'hyperextension'
  },
  'l-sit': {
    id: 'l-sit',
    name: 'L-sit',
    targets: 'Hip flexors (strength)',
    cues: [
      'Hands beside your hips on the floor or parallettes',
      'Lock your arms and push your shoulders down',
      'Lift your hips and keep your legs straight out in front',
      '20 lift-and-lower reps, or build up to a 20 s hold'
    ],
    prescription: { sets: 3, reps: 20 },
    tier: 'bulletproof',
    clip: 'l-sit',
    hipFlexorOption: true
  },
  'garhammer-raise': {
    id: 'garhammer-raise',
    name: 'Garhammer raise',
    targets: 'Hip flexors (strength)',
    cues: [
      'Hang from a bar with straight arms',
      'Drive your knees up to your chest',
      'Curl your pelvis up at the top',
      'Lower slowly without swinging'
    ],
    prescription: { sets: 3, reps: 20 },
    tier: 'bulletproof',
    clip: 'garhammer-raise',
    videoUrl: 'https://youtu.be/sOiTluQE5mM',
    hipFlexorOption: true
  },
  'reverse-squat': {
    id: 'reverse-squat',
    name: 'Reverse squat',
    targets: 'Hip flexors (strength)',
    cues: [
      'Lie on your back, legs straight',
      'Pull your knees toward your chest against resistance',
      'Extend back out under control',
      'Check the reference video for setup'
    ],
    prescription: { sets: 3, reps: 20 },
    tier: 'bulletproof',
    clip: 'reverse-squat',
    videoUrl: 'https://youtu.be/uOUAqlFA1b8',
    hipFlexorOption: true
  },
  'jefferson-curl': {
    id: 'jefferson-curl',
    name: 'Jefferson curl',
    targets: 'Low back',
    cues: [
      'Stand on a box with a light weight, legs straight',
      'Tuck your chin and roll down one vertebra at a time',
      'Reach below your toes',
      'Roll back up slowly, head comes up last'
    ],
    prescription: { sets: 3, reps: 10 },
    tier: 'bulletproof',
    clip: 'jefferson-curl',
    videoUrl: 'https://youtu.be/f8A1NTXd4PM'
  },
  'seated-gm': {
    id: 'seated-gm',
    name: 'Seated good morning',
    targets: 'Low back',
    cues: [
      'Sit on a bench, bar on your upper back',
      'Keep your back flat and chest proud',
      'Hinge forward from the hips',
      'Return to upright by squeezing your low back and glutes'
    ],
    prescription: { sets: 2, reps: 15, note: '12-20 reps' },
    tier: 'bulletproof',
    clip: 'seated-gm',
    videoUrl: 'https://youtu.be/30zDk-JGz3c'
  },
  rdl: {
    id: 'rdl',
    name: 'Romanian deadlift',
    targets: 'Low back, hamstrings',
    cues: [
      'Soft knees, bar close to your legs',
      'Push your hips back with a flat back',
      'Lower until you feel your hamstrings stretch',
      'Drive your hips forward to stand tall'
    ],
    prescription: { sets: 3, reps: 10, note: '8-10 reps' },
    tier: 'bulletproof',
    clip: 'rdl',
    videoUrl: 'https://youtu.be/8O9Zzb7pskw'
  }
};

export const HIP_FLEXOR_OPTIONS = ['l-sit', 'garhammer-raise', 'reverse-squat'];

export type WorkoutId = 'daily-stretch' | 'back-essentials' | 'bulletproof';

export interface Workout {
  id: WorkoutId;
  name: string;
  blurb: string;
  optional: boolean;
}

export const WORKOUTS: Record<WorkoutId, Workout> = {
  'daily-stretch': {
    id: 'daily-stretch',
    name: 'Daily stretch',
    blurb: 'Counts toward your weekly target',
    optional: false
  },
  'back-essentials': {
    id: 'back-essentials',
    name: 'Back essentials',
    blurb: 'Superset: hyperextension then QL raise, 2 rounds',
    optional: false
  },
  bulletproof: {
    id: 'bulletproof',
    name: 'Bulletproof',
    blurb: 'Optional extras',
    optional: true
  }
};

export function workoutExerciseIds(id: WorkoutId, hipFlexorPick: string): string[] {
  switch (id) {
    case 'daily-stretch':
      return ['couch-stretch'];
    case 'back-essentials':
      return ['hyperextension', 'ql-raise'];
    case 'bulletproof':
      return [hipFlexorPick, 'jefferson-curl', 'seated-gm', 'rdl'];
  }
}

export function prescriptionLabel(p: Prescription): string {
  const amount = p.durationSec
    ? p.durationSec >= 60 && p.durationSec % 60 === 0
      ? `${p.durationSec / 60} min`
      : `${p.durationSec} s`
    : `${p.reps}`;
  const base = p.sets > 1 ? `${p.sets} × ${amount}` : amount;
  return p.perSide ? `${base} each side` : base;
}

export interface Checkpoint {
  key: string;
  label: string;
}

/** One checkbox per set (and per side when the exercise is done each side). */
export function checkpoints(ex: Exercise): Checkpoint[] {
  const out: Checkpoint[] = [];
  const { sets, perSide } = ex.prescription;
  for (let s = 1; s <= sets; s++) {
    const sides: (Side | null)[] = perSide ? ['L', 'R'] : [null];
    for (const side of sides) {
      const label = sets === 1 ? (side ?? '✓') : `${s}${side ?? ''}`;
      out.push({ key: `${ex.id}|${s}|${side ?? '-'}`, label });
    }
  }
  return out;
}
