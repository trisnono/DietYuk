import React, { useEffect, useRef } from "react";

export function solveTwoBoneIK(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  preferLeft: boolean
): { jx: number; jy: number; ex: number; ey: number } {
  const dx = tx - ox;
  const dy = ty - oy;
  const rawDist = Math.hypot(dx, dy);
  const minD = Math.abs(l1 - l2) + 0.05;
  const maxD = l1 + l2 - 0.05;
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
 * 2-bone IK that prefers the joint bending UPWARD (smaller y) or DOWNWARD (larger y),
 * ideal for side-view poses (knees bending forward/up, elbows bending back/down).
 */
export function solveTwoBoneIKVertical(
  ox: number,
  oy: number,
  tx: number,
  ty: number,
  l1: number,
  l2: number,
  preferUp: boolean
): { jx: number; jy: number; ex: number; ey: number } {
  const dx = tx - ox;
  const dy = ty - oy;
  const rawDist = Math.hypot(dx, dy);
  const minD = Math.abs(l1 - l2) + 0.05;
  const maxD = l1 + l2 - 0.05;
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
  onFrame: (phase: number, dt: number) => void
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
      <linearGradient id="skinGrad" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="180" y2="180">
        <stop offset="0%" stopColor="#F8CBAE" />
        <stop offset="100%" stopColor="#E5A684" />
      </linearGradient>

      <linearGradient id="skinShadowGrad" gradientUnits="userSpaceOnUse" x1="60" y1="40" x2="180" y2="180">
        <stop offset="0%" stopColor="#E8B494" />
        <stop offset="100%" stopColor="#D3916E" />
      </linearGradient>

      <linearGradient id="hairGrad" gradientUnits="userSpaceOnUse" x1="110" y1="30" x2="110" y2="140">
        <stop offset="0%" stopColor="#5A3520" />
        <stop offset="100%" stopColor="#381E10" />
      </linearGradient>

      <linearGradient id="braGrad" gradientUnits="userSpaceOnUse" x1="110" y1="60" x2="110" y2="140">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>

      <linearGradient id="leggingsGrad" gradientUnits="userSpaceOnUse" x1="70" y1="100" x2="180" y2="195">
        <stop offset="0%" stopColor="#3F3F46" />
        <stop offset="100%" stopColor="#18181B" />
      </linearGradient>

      <linearGradient id="leggingsBackGrad" gradientUnits="userSpaceOnUse" x1="70" y1="100" x2="180" y2="195">
        <stop offset="0%" stopColor="#27272A" />
        <stop offset="100%" stopColor="#09090B" />
      </linearGradient>

      <linearGradient id="matGrad" gradientUnits="userSpaceOnUse" x1="20" y1="146" x2="260" y2="146">
        <stop offset="0%" stopColor="#A5B4FC" />
        <stop offset="50%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
  );
}
