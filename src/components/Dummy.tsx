import { useEffect, useRef, useState } from 'preact/hooks';
import { CLIPS, type Clip, type Prop } from '../anim/clips';
import { dir, solve, LEN, type Pose, type Skeleton, type Vec } from '../anim/rig';
import { peakTime, sampleClip } from '../anim/player';

const YELLOW = '#f5c518';
const YELLOW_FAR = '#c99a10';
const OUTLINE = '#3a2f05';
const JOINT = '#151515';

function Seg({ a, b, w, color }: { a: Vec; b: Vec; w: number; color: string }) {
  return (
    <g>
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={OUTLINE} stroke-width={w + 2.5} stroke-linecap="round" />
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} stroke-width={w} stroke-linecap="round" />
    </g>
  );
}

function Joint({ p, r = 3 }: { p: Vec; r?: number }) {
  return <circle cx={p.x} cy={p.y} r={r} fill={JOINT} />;
}

/** Black/yellow quadrant crash-test marker. */
function Target({ c, r, rot = 0 }: { c: Vec; r: number; rot?: number }) {
  const q = (a0: number) => {
    const p0 = { x: c.x + r * Math.cos(((a0 + rot) * Math.PI) / 180), y: c.y + r * Math.sin(((a0 + rot) * Math.PI) / 180) };
    const p1 = { x: c.x + r * Math.cos(((a0 + 90 + rot) * Math.PI) / 180), y: c.y + r * Math.sin(((a0 + 90 + rot) * Math.PI) / 180) };
    return `M${c.x},${c.y} L${p0.x},${p0.y} A${r},${r} 0 0 1 ${p1.x},${p1.y} Z`;
  };
  return (
    <g>
      <circle cx={c.x} cy={c.y} r={r} fill={YELLOW} stroke={JOINT} stroke-width={0.8} />
      <path d={q(0)} fill={JOINT} />
      <path d={q(180)} fill={JOINT} />
    </g>
  );
}

function PropShape({ p }: { p: Prop }) {
  switch (p.kind) {
    case 'floor':
      return <line x1={0} y1={p.y} x2={300} y2={p.y} stroke="#5b6270" stroke-width={2} />;
    case 'line':
      return <line x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} stroke="#5b6270" stroke-width={p.w ?? 3} stroke-linecap="round" />;
    case 'circle':
      return <circle cx={p.x} cy={p.y} r={p.r} fill={p.tone === 'pad' ? '#2f3542' : '#5b6270'} />;
    case 'rect': {
      const fill = p.tone === 'pad' ? '#2f3542' : p.tone === 'box' ? '#4a5262' : '#5b6270';
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      return (
        <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={p.r ?? 0} fill={fill}
          transform={p.rot ? `rotate(${p.rot} ${cx} ${cy})` : undefined} />
      );
    }
  }
}

function perp(deg: number, k: number): Vec {
  const d = dir(deg + 90);
  return { x: d.x * k, y: d.y * k };
}
const off = (a: Vec, o: Vec, s: number): Vec => ({ x: a.x + o.x * s, y: a.y + o.y * s });

function Figure({ s, pose, clip }: { s: Skeleton; pose: Pose; clip: Clip }) {
  const front = clip.view === 'front';
  // In front view, legs and shoulders spread across the body.
  const hipO = front ? perp(pose.thighL, 7) : { x: 0, y: 0 };
  const shO = front ? perp(pose.torsoUp, 12) : { x: 0, y: 0 };
  const torsoW = front ? 26 : 20;

  const legs = (side: 'L' | 'R', sign: number, color: string) => {
    const knee = side === 'L' ? s.kneeL : s.kneeR;
    const ankle = side === 'L' ? s.ankleL : s.ankleR;
    const toe = side === 'L' ? s.toeL : s.toeR;
    const hip = off(s.pelvis, hipO, sign);
    const k = off(knee, hipO, sign);
    const an = off(ankle, hipO, sign);
    const t = off(toe, hipO, sign);
    return (
      <g>
        <Seg a={hip} b={k} w={12} color={color} />
        <Seg a={k} b={an} w={10} color={color} />
        <Seg a={an} b={t} w={7} color={color} />
        <Joint p={k} r={3.2} />
        <Joint p={an} r={2.4} />
      </g>
    );
  };

  const arms = (side: 'L' | 'R', sign: number, color: string) => {
    const sh = off(s.shoulder, shO, sign);
    let el = side === 'L' ? s.elbowL : s.elbowR;
    let wr = side === 'L' ? s.wristL : s.wristR;
    if (pose.armsCrossed) {
      const down = dir(pose.torsoUp + 180);
      const fwd = dir(pose.torsoUp - 90 + 180); // body front
      if (front) {
        el = { x: sh.x + down.x * 20, y: sh.y + down.y * 20 };
        const other = off(s.shoulder, shO, -sign);
        wr = { x: other.x + down.x * 4, y: other.y + down.y * 4 };
      } else {
        el = { x: sh.x + down.x * 18 + fwd.x * 9, y: sh.y + down.y * 18 + fwd.y * 9 };
        wr = { x: sh.x + down.x * 3 + fwd.x * 10, y: sh.y + down.y * 3 + fwd.y * 10 };
      }
    } else if (front) {
      el = off(el, shO, sign);
      wr = off(wr, shO, sign);
    }
    return (
      <g>
        <Seg a={sh} b={el} w={9} color={color} />
        <Seg a={el} b={wr} w={8} color={color} />
        <Joint p={el} r={2.8} />
        <circle cx={wr.x} cy={wr.y} r={4.2} fill={color} stroke={OUTLINE} stroke-width={1.2} />
      </g>
    );
  };

  const hand = clip.hand;
  const wr = s.wristL;
  return (
    <g>
      {legs('R', -1, YELLOW_FAR)}
      {arms('R', -1, YELLOW_FAR)}
      {hand === 'backbar' && (
        <g>
          <circle cx={s.neck.x + dir(pose.torsoUp - 90).x * 9} cy={s.neck.y + dir(pose.torsoUp - 90).y * 9} r={4} fill="#222" />
        </g>
      )}
      <Seg a={s.pelvis} b={s.mid} w={torsoW} color={YELLOW} />
      <Seg a={s.mid} b={s.neck} w={torsoW + 2} color={YELLOW} />
      <Seg a={s.neck} b={s.head} w={7} color={YELLOW} />
      <circle cx={s.head.x} cy={s.head.y} r={LEN.headR} fill={YELLOW} stroke={OUTLINE} stroke-width={1.5} />
      {front ? (
        <Target c={s.mid} r={5} rot={-pose.torsoUp} />
      ) : (
        <Target c={s.head} r={5} rot={-pose.head} />
      )}
      <Target c={s.pelvis} r={5.5} rot={-pose.torsoLow} />
      {legs('L', 1, YELLOW)}
      {arms('L', 1, YELLOW)}
      {hand === 'dumbbell' && (
        <g>
          <rect x={wr.x - 9} y={wr.y + 1} width={18} height={5} rx={1} fill="#222" />
          <rect x={wr.x - 11} y={wr.y - 3} width={5} height={13} rx={1.5} fill="#222" />
          <rect x={wr.x + 6} y={wr.y - 3} width={5} height={13} rx={1.5} fill="#222" />
        </g>
      )}
      {hand === 'barbell' && <circle cx={wr.x} cy={wr.y + 2} r={16} fill="#222" stroke="#444" stroke-width={2} />}
      {hand === 'barbell' && <circle cx={wr.x} cy={wr.y + 2} r={3} fill="#777" />}
    </g>
  );
}

function prefersReducedMotion() {
  return typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Dummy({ clipId, animate = true, size, at }: { clipId: string; animate?: boolean; size?: number; at?: number }) {
  const clip = CLIPS[clipId];
  const [t, setT] = useState(() => at ?? (animate ? 0 : peakTime(clip)));
  const raf = useRef(0);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (at !== undefined) {
      setT(at);
      return;
    }
    if (!animate || reduced) {
      setT(peakTime(clip));
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      setT(now - start);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [clipId, animate, reduced, at]);

  if (!clip) return null;
  const { pose, pelvis } = sampleClip(clip, t);
  const s = solve(pose, pelvis);
  return (
    <svg viewBox="0 0 300 220" width={size} height={size ? (size * 220) / 300 : undefined}
      class="dummy" role="img" aria-label={`${clipId} animation`}>
      {clip.props.map((p, i) => <PropShape key={i} p={p} />)}
      <Figure s={s} pose={pose} clip={clip} />
    </svg>
  );
}
