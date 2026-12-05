import React, { useEffect, useRef } from "react";

export interface IKResult {
  jx: number;
  jy: number;
  ex: number;
  ey: number;
}

/**
 * 2-bone IK preferring horizontal joint side (left vs right),
 * used for front-facing arms and wide-stance legs.
 * Keeps a tiny minimum bend so SVG strokes never collapse to zero-bbox lines.
 */
export function solveTwoBoneIK(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  preferLeft: boolean,
): IKResult {
  const dx = tx - ox;
  const dy = ty - oy;
  const rawDist = Math.hypot(dx, dy);
  const minD = Math.abs(l1 - l2) + 0.35;
  const maxD = l1 + l2 - 0.35;
  const d = Math.min(Math.max(rawDist, minD), maxD);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const delta = Math.acos(cosA);

  const a1 = baseAngle + delta;
  const a2 = baseAngle - delta;
  const jx1 = ox + l1 * Math.cos(a1);
  const jx2 = ox + l1 * Math.cos(a2);

  const useFirst = preferLeft ? jx1 < jx2 : jx1 > jx2;
  const chosenAngle = useFirst ? a1 : a2;

  return {
    jx: ox + l1 * Math.cos(chosenAngle),
    jy: oy + l1 * Math.sin(chosenAngle),
    ex: ox + d * Math.cos(baseAngle),
    ey: oy + d * Math.sin(baseAngle),
  };
}

/**
 * 2-bone IK preferring joint bending UPWARD (smaller y) or DOWNWARD (larger y).
 * Ideal for horizontal/prone/supine poses where knee/elbow bends vertically.
 */
export function solveTwoBoneIKVertical(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  preferUp: boolean,
): IKResult {
  const dx = tx - ox;
  const dy = ty - oy;
  const rawDist = Math.hypot(dx, dy);
  const minD = Math.abs(l1 - l2) + 0.35;
  const maxD = l1 + l2 - 0.35;
  const d = Math.min(Math.max(rawDist, minD), maxD);

  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.min(1, Math.max(-1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)));
  const delta = Math.acos(cosA);

  const a1 = baseAngle + delta;
  const a2 = baseAngle - delta;
  const jy1 = oy + l1 * Math.sin(a1);
  const jy2 = oy + l1 * Math.sin(a2);

  const useFirst = preferUp ? jy1 < jy2 : jy1 > jy2;
  const chosenAngle = useFirst ? a1 : a2;

  return {
    jx: ox + l1 * Math.cos(chosenAngle),
    jy: oy + l1 * Math.sin(chosenAngle),
    ex: ox + d * Math.cos(baseAngle),
    ey: oy + d * Math.sin(baseAngle),
  };
}

/**
 * Side-view knee IK: guarantees the knee bends anatomically FORWARD
 * (larger x when facing right, smaller x when facing left), avoiding
 * backward-bending "flamingo" joints when the foot moves behind the hip.
 */
export function solveKneeForwardIK(
  hipX: number,
  hipY: number,
  footX: number,
  footY: number,
  l1: number,
  l2: number,
  facingRight = true,
): IKResult {
  return solveTwoBoneIK(hipX, hipY, footX, footY, l1, l2, !facingRight);
}

/**
 * Forward kinematics helper: returns world endpoint from origin, angle (deg), and length.
 */
export function forwardPoint(
  ox: number,
  oy: number,
  angleDeg: number,
  length: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: ox + length * Math.cos(rad),
    y: oy + length * Math.sin(rad),
  };
}

/**
 * Rotates local offset (lx, ly) around pivot (px, py) by angleDeg clockwise.
 */
export function rotateAround(
  px: number,
  py: number,
  lx: number,
  ly: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const dx = lx - px;
  const dy = ly - py;
  return {
    x: px + dx * cos - dy * sin,
    y: py + dx * sin + dy * cos,
  };
}

/**
 * Computes exact ankle coordinates when a shoe pivots around its planted toe-tip.
 * Assumes default right-facing shoe has toe-tip bottom at (+toeOffsetX, +soleBottomY)
 * relative to the ankle (0, 0). Lifting the heel rotates clockwise (+angleDeg).
 */
export function ankleFromPlantedToe(
  toeX: number,
  toeY: number,
  heelLiftDeg: number,
  toeOffsetX = 11,
  soleBottomY = 6.5,
): { ankleX: number; ankleY: number } {
  const rad = (heelLiftDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const localAx = -toeOffsetX;
  const localAy = -soleBottomY;
  return {
    ankleX: toeX + localAx * cos - localAy * sin,
    ankleY: toeY + localAx * sin + localAy * cos,
  };
}

/**
 * Formats a 2-segment limb path string from origin -> joint -> end.
 */
export function limbPath(
  ox: number,
  oy: number,
  jx: number,
  jy: number,
  ex: number,
  ey: number,
): string {
  return `M ${ox.toFixed(2)} ${oy.toFixed(2)} L ${jx.toFixed(2)} ${jy.toFixed(2)} L ${ex.toFixed(2)} ${ey.toFixed(2)}`;
}

/**
 * Organic cubic-bezier curve solver matching CSS cubic-bezier(x1, y1, x2, y2).
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number, t: number): number {
  const c = clamp(t, 0, 1);
  if (c === 0 || c === 1) return c;

  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  let u = c;
  for (let i = 0; i < 6; i++) {
    const x = ((ax * u + bx) * u + cx) * u - c;
    const dx = (3 * ax * u + 2 * bx) * u + cx;
    if (Math.abs(x) < 1e-5 || Math.abs(dx) < 1e-6) break;
    u = clamp(u - x / dx, 0, 1);
  }
  return ((ay * u + by) * u + cy) * u;
}

/** Standard organic ease cubic-bezier(0.4, 0.0, 0.2, 1) */
export function easeOrganic(t: number): number {
  return cubicBezier(0.4, 0.0, 0.2, 1.0, t);
}

/** Smooth emphasized deceleration cubic-bezier(0.2, 0.0, 0.0, 1) */
export function easeEmphasized(t: number): number {
  return cubicBezier(0.2, 0.0, 0.0, 1.0, t);
}

/**
 * Normalized phase curve with natural entry, isometric hold at peak (1.0),
 * controlled return, and resting pause at 0.0.
 */
export function holdCycle(p: number, enterEnd: number, holdEnd: number, exitEnd: number): number {
  if (p < enterEnd) {
    return easeOrganic(p / enterEnd);
  }
  if (p < holdEnd) {
    return 1;
  }
  if (p < exitEnd) {
    return 1 - easeOrganic((p - holdEnd) / (exitEnd - holdEnd));
  }
  return 0;
}

/**
 * Second-order damped spring integrator for secondary motion (ponytail, balance lag).
 */
export function stepSpring(
  state: { value: number; velocity: number },
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): number {
  const safeDt = dt > 0 ? Math.min(dt, 0.033) : 0.016;
  const force = (target - state.value) * stiffness;
  state.velocity = (state.velocity + force * safeDt) * Math.exp(-damping * safeDt);
  state.value += state.velocity * safeDt;
  return state.value;
}

export function easeInOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeInOutSine(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Shared 60fps requestAnimationFrame phase loop with zero React re-renders.
 */
export function usePhaseAnimation(
  isPlaying: boolean,
  cycleDuration: number,
  onFrame: (phase: number, dt: number) => void,
) {
  const phaseRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    let rafId: number;
    onFrameRef.current(phaseRef.current, 0);

    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;
      phaseRef.current = (phaseRef.current + dt / cycleDuration) % 1;
      onFrameRef.current(phaseRef.current, dt);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, cycleDuration]);
}

export function AvatarDefs() {
  return (
    <defs>
      <linearGradient
        id="skinGrad"
        gradientUnits="userSpaceOnUse"
        x1="60"
        y1="40"
        x2="180"
        y2="180"
      >
        <stop offset="0%" stopColor="#F8CBAE" />
        <stop offset="100%" stopColor="#E5A684" />
      </linearGradient>

      <linearGradient
        id="skinShadowGrad"
        gradientUnits="userSpaceOnUse"
        x1="60"
        y1="40"
        x2="180"
        y2="180"
      >
        <stop offset="0%" stopColor="#E8B494" />
        <stop offset="100%" stopColor="#D3916E" />
      </linearGradient>

      <linearGradient
        id="hairGrad"
        gradientUnits="userSpaceOnUse"
        x1="90"
        y1="30"
        x2="130"
        y2="140"
      >
        <stop offset="0%" stopColor="#5A3520" />
        <stop offset="100%" stopColor="#381E10" />
      </linearGradient>

      <linearGradient id="braGrad" gradientUnits="userSpaceOnUse" x1="80" y1="60" x2="160" y2="140">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>

      <linearGradient
        id="leggingsGrad"
        gradientUnits="userSpaceOnUse"
        x1="70"
        y1="100"
        x2="180"
        y2="195"
      >
        <stop offset="0%" stopColor="#3F3F46" />
        <stop offset="100%" stopColor="#18181B" />
      </linearGradient>

      <linearGradient
        id="leggingsBackGrad"
        gradientUnits="userSpaceOnUse"
        x1="70"
        y1="100"
        x2="180"
        y2="195"
      >
        <stop offset="0%" stopColor="#27272A" />
        <stop offset="100%" stopColor="#09090B" />
      </linearGradient>

      <linearGradient
        id="matGrad"
        gradientUnits="userSpaceOnUse"
        x1="20"
        y1="146"
        x2="260"
        y2="146"
      >
        <stop offset="0%" stopColor="#A5B4FC" />
        <stop offset="50%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>

      <radialGradient id="floorShadowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.65" />
        <stop offset="70%" stopColor="#CBD5E1" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#CBD5E1" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="matShadowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#312E81" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
}
