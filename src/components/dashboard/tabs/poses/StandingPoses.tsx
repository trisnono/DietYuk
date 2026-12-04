import React, { useRef } from "react";
import {
  AvatarDefs,
  clamp,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  solveTwoBoneIK,
  solveTwoBoneIKVertical,
  usePhaseAnimation,
} from "./poseUtils";

// =============================================================================
// 1. JUMPING JACKS POSE
// =============================================================================
export function JumpingJackPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const ponytailAngleRef = useRef(0);
  const prevBodyYRef = useRef(0);

  const shadowRef = useRef<SVGEllipseElement>(null);
  const bodyGroupRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<SVGCircleElement>(null);
  const rightHandRef = useRef<SVGCircleElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftShoeRef = useRef<SVGGElement>(null);
  const rightShoeRef = useRef<SVGGElement>(null);
  const clapBurstRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 2.2 : 1.15, (p, dt) => {
    let bodyX = 0;
    let bodyY = 0;
    let airArc = 0;
    let leftFootOpen = 0;
    let rightFootOpen = 0;
    let armProgress = 0;
    let clapStrength = 0;

    if (isLowImpact) {
      const half = p < 0.5 ? 0 : 1;
      const local = (p - half * 0.5) * 2;
      const outAndBack = Math.sin(local * Math.PI);
      const stepEase = easeInOutCubic(outAndBack);

      bodyY = 3.5 * stepEase;
      bodyX = (half === 0 ? 5 : -5) * stepEase;
      if (half === 0) rightFootOpen = stepEase;
      else leftFootOpen = stepEase;
      armProgress = stepEase;
      if (local > 0.42 && local < 0.58) {
        clapStrength = Math.sin(((local - 0.42) / 0.16) * Math.PI);
      }
    } else {
      if (p < 0.14) {
        const dip = Math.sin((p / 0.14) * Math.PI);
        bodyY = 5.5 * dip;
        armProgress = 0.03 * dip;
      } else if (p < 0.48) {
        const u = (p - 0.14) / 0.34;
        airArc = Math.sin(u * Math.PI);
        bodyY = -16 * airArc;
        const openEase = easeInOutCubic(u);
        leftFootOpen = openEase;
        rightFootOpen = openEase;
        armProgress = easeInOutCubic(Math.min(1, u * 1.04));
        if (u > 0.85) clapStrength = (u - 0.85) / 0.15;
      } else if (p < 0.58) {
        const u = (p - 0.48) / 0.1;
        bodyY = 5 * Math.sin(u * Math.PI);
        leftFootOpen = 1;
        rightFootOpen = 1;
        armProgress = 1;
        clapStrength = Math.max(0, 1 - u * 1.3);
      } else if (p < 0.9) {
        const u = (p - 0.58) / 0.32;
        airArc = Math.sin(u * Math.PI);
        bodyY = -14 * airArc;
        const closeEase = 1 - easeInOutCubic(u);
        leftFootOpen = closeEase;
        rightFootOpen = closeEase;
        armProgress = closeEase;
      } else {
        const u = (p - 0.9) / 0.1;
        bodyY = 4 * Math.sin(u * Math.PI);
      }
    }

    const velY = dt > 0 ? (bodyY - prevBodyYRef.current) / Math.max(dt, 0.008) : 0;
    prevBodyYRef.current = bodyY;
    const targetHairAngle = clamp(-velY * 0.14, -18, 16);
    ponytailAngleRef.current += (targetHairAngle - ponytailAngleRef.current) * 0.2;

    bodyGroupRef.current?.setAttribute(
      "transform",
      `translate(${bodyX.toFixed(2)}, ${bodyY.toFixed(2)})`
    );
    ponytailRef.current?.setAttribute(
      "transform",
      `rotate(${ponytailAngleRef.current.toFixed(2)} 115 40)`
    );

    if (shadowRef.current) {
      const avgOpen = (leftFootOpen + rightFootOpen) * 0.5;
      shadowRef.current.setAttribute("rx", (24 + avgOpen * 20 - airArc * 7).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.62 - airArc * 0.25).toFixed(2));
    }

    const lShoulderX = 99;
    const rShoulderX = 121;
    const shoulderY = 71;
    const armAngle = (7 + armProgress * 182) * (Math.PI / 180);
    const armRadius = 42 + Math.sin(armProgress * Math.PI * 0.5) * 7.5;

    const lHandX = lShoulderX - armRadius * Math.sin(armAngle);
    const lHandY = shoulderY + armRadius * Math.cos(armAngle);
    const rHandX = rShoulderX + armRadius * Math.sin(armAngle);
    const rHandY = shoulderY + armRadius * Math.cos(armAngle);

    const lArmIK = solveTwoBoneIK(lShoulderX, shoulderY, lHandX, lHandY, 26, 25, true);
    const rArmIK = solveTwoBoneIK(rShoulderX, shoulderY, rHandX, rHandY, 26, 25, false);

    leftArmRef.current?.setAttribute(
      "d",
      `M ${lShoulderX} ${shoulderY} L ${lArmIK.jx.toFixed(2)} ${lArmIK.jy.toFixed(2)} L ${lArmIK.ex.toFixed(2)} ${lArmIK.ey.toFixed(2)}`
    );
    rightArmRef.current?.setAttribute(
      "d",
      `M ${rShoulderX} ${shoulderY} L ${rArmIK.jx.toFixed(2)} ${rArmIK.jy.toFixed(2)} L ${rArmIK.ex.toFixed(2)} ${rArmIK.ey.toFixed(2)}`
    );
    leftHandRef.current?.setAttribute("cx", lArmIK.ex.toFixed(2));
    leftHandRef.current?.setAttribute("cy", lArmIK.ey.toFixed(2));
    rightHandRef.current?.setAttribute("cx", rArmIK.ex.toFixed(2));
    rightHandRef.current?.setAttribute("cy", rArmIK.ey.toFixed(2));

    if (clapBurstRef.current) {
      const scale = 0.75 + clapStrength * 0.45;
      clapBurstRef.current.setAttribute("opacity", (clapStrength * 0.95).toFixed(2));
      clapBurstRef.current.setAttribute("transform", `translate(110, 15) scale(${scale.toFixed(2)})`);
    }

    const worldLeftAnkleX = 104 - leftFootOpen * 28;
    const worldRightAnkleX = 116 + rightFootOpen * 28;
    const worldAnkleY = 190 - airArc * 14;

    const lLegIK = solveTwoBoneIK(104, 106, worldLeftAnkleX - bodyX, worldAnkleY - bodyY, 43, 42, true);
    const rLegIK = solveTwoBoneIK(116, 106, worldRightAnkleX - bodyX, worldAnkleY - bodyY, 43, 42, false);

    leftLegRef.current?.setAttribute(
      "d",
      `M 104 106 L ${lLegIK.jx.toFixed(2)} ${lLegIK.jy.toFixed(2)} L ${lLegIK.ex.toFixed(2)} ${lLegIK.ey.toFixed(2)}`
    );
    rightLegRef.current?.setAttribute(
      "d",
      `M 116 106 L ${rLegIK.jx.toFixed(2)} ${rLegIK.jy.toFixed(2)} L ${rLegIK.ex.toFixed(2)} ${rLegIK.ey.toFixed(2)}`
    );

    const lShoeTilt = -airArc * 10 - leftFootOpen * 4;
    const rShoeTilt = airArc * 10 + rightFootOpen * 4;
    leftShoeRef.current?.setAttribute(
      "transform",
      `translate(${lLegIK.ex.toFixed(2)}, ${lLegIK.ey.toFixed(2)}) rotate(${lShoeTilt.toFixed(2)})`
    );
    rightShoeRef.current?.setAttribute(
      "transform",
      `translate(${rLegIK.ex.toFixed(2)}, ${rLegIK.ey.toFixed(2)}) rotate(${rShoeTilt.toFixed(2)})`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse ref={shadowRef} cx="110" cy="199" rx="24" ry="6.5" fill="#CBD5E1" opacity="0.62" />
        <g ref={bodyGroupRef}>
          <g ref={clapBurstRef} opacity="0">
            <line x1="0" y1="-4" x2="0" y2="-11" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
            <line x1="-8" y1="-1" x2="-13" y2="-6" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="-1" x2="13" y2="-6" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
          </g>
          <path ref={leftLegRef} d="M 104 106 L 103 149 L 104 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <path ref={rightLegRef} d="M 116 106 L 117 149 L 116 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={leftShoeRef} transform="translate(104, 190)">
            <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
            <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g ref={rightShoeRef} transform="translate(116, 190)">
            <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path ref={ponytailRef} d="M 113 36 C 123 36, 131 44, 128 56 C 123 51, 118 44, 113 36 Z" fill="url(#hairGrad)" />
          <path ref={leftArmRef} d="M 99 71 L 94 94 L 94 113" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path ref={rightArmRef} d="M 121 71 L 126 94 L 126 113" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle ref={leftHandRef} cx="94" cy="113" r="4" fill="url(#skinGrad)" />
          <circle ref={rightHandRef} cx="126" cy="113" r="4" fill="url(#skinGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Langkah Kaki Samping Mantap" : "Buka Tutup Kaki & Tepuk Tangan di Atas"}
      </span>
    </div>
  );
}

// =============================================================================
// 2. HIGH KNEES & JOGGING DI TEMPAT (Side-3/4 Athletic Running)
// =============================================================================
export function HighKneesPose({
  isPlaying,
  isLowImpact,
  isJogging = false,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
  isJogging?: boolean;
}) {
  const bodyRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);

  const duration = isLowImpact ? 1.25 : isJogging ? 0.85 : 0.72;

  usePhaseAnimation(isPlaying, duration, (p) => {
    const theta = p * Math.PI * 2;
    const stride = Math.sin(theta); // +1 = front leg up, -1 = back leg up
    const bounce = isLowImpact ? Math.abs(stride) * 2.5 : Math.abs(Math.sin(theta)) * -8;

    bodyRef.current?.setAttribute("transform", `translate(0, ${bounce.toFixed(2)})`);
    ponytailRef.current?.setAttribute(
      "transform",
      `rotate(${(-6 + Math.sin(theta * 2) * 8).toFixed(2)} 96 42)`
    );
    if (shadowRef.current) {
      const air = isLowImpact ? 0 : Math.abs(Math.sin(theta));
      shadowRef.current.setAttribute("rx", (34 - air * 7).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.6 - air * 0.2).toFixed(2));
    }

    const hipX = 110;
    const hipY = 108;
    const liftHeight = isJogging ? 28 : 50; // High knees lifts much higher!

    // Front leg (facing right, +x is forward)
    const fLift = Math.max(0, stride);
    const fBack = Math.max(0, -stride);
    const fFootX = hipX + fLift * (isJogging ? 16 : 24) - fBack * (isJogging ? 22 : 10);
    const fFootY = 190 - fLift * liftHeight - fBack * (isJogging ? 14 : 4);
    const fLeg = solveTwoBoneIKVertical(hipX, hipY, fFootX, fFootY, 43, 42, true);

    // Back leg
    const bLift = Math.max(0, -stride);
    const bBack = Math.max(0, stride);
    const bFootX = hipX + bLift * (isJogging ? 16 : 24) - bBack * (isJogging ? 22 : 10);
    const bFootY = 190 - bLift * liftHeight - bBack * (isJogging ? 14 : 4);
    const bLeg = solveTwoBoneIKVertical(hipX - 2, hipY, bFootX, bFootY, 43, 42, true);

    backLegRef.current?.setAttribute(
      "d",
      `M ${hipX - 2} ${hipY} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
    );
    frontLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
    );

    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${(-bBack * 25 + bLift * 12).toFixed(2)})`
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(${(-fBack * 25 + fLift * 12).toFixed(2)})`
    );

    // Opposite arm swing (bent at ~90 deg)
    const shX = 110;
    const shY = 72;
    const fArmSwing = -stride * 22; // swings forward when back leg lifts
    const bArmSwing = stride * 22;

    const fArm = solveTwoBoneIKVertical(shX, shY, shX + 14 + fArmSwing * 0.7, shY + 20 - fArmSwing * 0.45, 22, 20, false);
    const bArm = solveTwoBoneIKVertical(shX - 2, shY, shX + 14 + bArmSwing * 0.7, shY + 20 - bArmSwing * 0.45, 22, 20, false);

    backArmRef.current?.setAttribute(
      "d",
      `M ${shX - 2} ${shY} L ${bArm.jx.toFixed(2)} ${bArm.jy.toFixed(2)} L ${bArm.ex.toFixed(2)} ${bArm.ey.toFixed(2)}`
    );
    frontArmRef.current?.setAttribute(
      "d",
      `M ${shX} ${shY} L ${fArm.jx.toFixed(2)} ${fArm.jy.toFixed(2)} L ${fArm.ex.toFixed(2)} ${fArm.ey.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse ref={shadowRef} cx="110" cy="199" rx="34" ry="6" fill="#CBD5E1" opacity="0.6" />
        <g ref={bodyRef}>
          {/* Back Arm & Back Leg */}
          <path ref={backArmRef} d="M 108 72 L 100 90 L 118 96" fill="none" stroke="url(#skinShadowGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path ref={backLegRef} d="M 108 108 L 110 148 L 108 190" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={backShoeRef} transform="translate(108, 190)">
            <rect x="-5" y="0" width="16" height="6" rx="3" fill="#E11D48" />
            <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#F1F5F9" />
          </g>

          {/* Torso */}
          <rect x="102" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />

          {/* Head & Ponytail */}
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path ref={ponytailRef} d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z" fill="url(#hairGrad)" />

          {/* Front Leg & Front Arm */}
          <path ref={frontLegRef} d="M 110 108 L 122 142 L 114 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={frontShoeRef} transform="translate(114, 190)">
            <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <path ref={frontArmRef} d="M 110 72 L 114 92 L 128 88" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-rose-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Jalan Cepat Angkat Lutut Tanpa Lompat"
          : isJogging
          ? "Lari Santai di Tempat • Ayun Lengan"
          : "Tarik Lutut Setinggi Pinggang Bergantian"}
      </span>
    </div>
  );
}

// =============================================================================
// 3. BODYWEIGHT SQUATS & SUMO SQUATS
// =============================================================================
export function SquatPose({
  isPlaying,
  isSumo,
  isLowImpact,
}: {
  isPlaying: boolean;
  isSumo?: boolean;
  isLowImpact?: boolean;
}) {
  const upperBodyRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 2.4, (p) => {
    // 0..0.40 descend, 0.40..0.55 hold at bottom, 0.55..0.95 stand up, 0.95..1.00 pause
    let depth = 0;
    if (p < 0.4) depth = easeInOutCubic(p / 0.4);
    else if (p < 0.55) depth = 1;
    else if (p < 0.95) depth = 1 - easeInOutCubic((p - 0.55) / 0.4);
    if (isLowImpact) depth *= 0.58;

    if (isSumo) {
      // Front wide-stance Sumo Squat, hands clasped in front of chest
      const hipDrop = depth * 36;
      const lean = depth * 6;
      upperBodyRef.current?.setAttribute(
        "transform",
        `translate(0, ${hipDrop.toFixed(2)}) rotate(${lean.toFixed(2)} 110 106)`
      );
      shadowRef.current?.setAttribute("rx", (46 + depth * 6).toFixed(2));

      const hipY = 106 + hipDrop;
      const lLeg = solveTwoBoneIK(102, hipY, 64, 190, 44, 43, true);
      const rLeg = solveTwoBoneIK(118, hipY, 156, 190, 44, 43, false);

      leftLegRef.current?.setAttribute(
        "d",
        `M 102 ${hipY.toFixed(2)} L ${lLeg.jx.toFixed(2)} ${lLeg.jy.toFixed(2)} L ${lLeg.ex.toFixed(2)} ${lLeg.ey.toFixed(2)}`
      );
      rightLegRef.current?.setAttribute(
        "d",
        `M 118 ${hipY.toFixed(2)} L ${rLeg.jx.toFixed(2)} ${rLeg.jy.toFixed(2)} L ${rLeg.ex.toFixed(2)} ${rLeg.ey.toFixed(2)}`
      );

      // Hands clasped in front of chest
      const lArm = solveTwoBoneIK(99, 72, 108, 86, 22, 20, true);
      const rArm = solveTwoBoneIK(121, 72, 112, 86, 22, 20, false);
      leftArmRef.current?.setAttribute(
        "d",
        `M 99 72 L ${lArm.jx.toFixed(2)} ${lArm.jy.toFixed(2)} L ${lArm.ex.toFixed(2)} ${lArm.ey.toFixed(2)}`
      );
      rightArmRef.current?.setAttribute(
        "d",
        `M 121 72 L ${rArm.jx.toFixed(2)} ${rArm.jy.toFixed(2)} L ${rArm.ex.toFixed(2)} ${rArm.ey.toFixed(2)}`
      );
    } else {
      // Side-3/4 Bodyweight Squat: hips push BACK (-x) & DOWN (+y), arms reach forward (+x)
      const hipX = 110 - depth * 20;
      const hipY = 108 + depth * 36;
      const torsoLean = depth * 18;

      upperBodyRef.current?.setAttribute(
        "transform",
        `translate(${(-depth * 20).toFixed(2)}, ${(depth * 36).toFixed(2)}) rotate(${torsoLean.toFixed(2)} 110 108)`
      );
      shadowRef.current?.setAttribute("rx", (32 + depth * 10).toFixed(2));

      const fLeg = solveTwoBoneIKVertical(hipX + 2, hipY, 122, 190, 43, 42, true);
      const bLeg = solveTwoBoneIKVertical(hipX - 3, hipY, 112, 190, 43, 42, true);

      rightLegRef.current?.setAttribute(
        "d",
        `M ${(hipX + 2).toFixed(2)} ${hipY.toFixed(2)} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
      );
      leftLegRef.current?.setAttribute(
        "d",
        `M ${(hipX - 3).toFixed(2)} ${hipY.toFixed(2)} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
      );

      // Arms swing forward for counterbalance
      const handX = lerp(114, 152, depth);
      const handY = lerp(112, 66, depth);
      const arm = solveTwoBoneIKVertical(110, 72, handX, handY, 24, 22, false);
      rightArmRef.current?.setAttribute(
        "d",
        `M 110 72 L ${arm.jx.toFixed(2)} ${arm.jy.toFixed(2)} L ${arm.ex.toFixed(2)} ${arm.ey.toFixed(2)}`
      );
    }
  });

  if (isSumo) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
        <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
          <AvatarDefs />
          <ellipse ref={shadowRef} cx="110" cy="199" rx="46" ry="6.5" fill="#CBD5E1" opacity="0.6" />
          <path ref={leftLegRef} d="M 102 106 L 82 148 L 64 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
          <path ref={rightLegRef} d="M 118 106 L 138 148 L 156 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
          <g transform="translate(64, 190) rotate(-14)">
            <rect x="-12" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-12" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g transform="translate(156, 190) rotate(14)">
            <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g ref={upperBodyRef}>
            <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
            <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
            <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
            <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
            <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
            <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
            <path d="M 113 36 C 123 36, 130 44, 127 55 Z" fill="url(#hairGrad)" />
            <path ref={leftArmRef} d="M 99 72 L 94 86 L 108 86" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <path ref={rightArmRef} d="M 121 72 L 126 86 L 112 86" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
        <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
          {isLowImpact ? "Sumo Squat Setengah Kedalaman" : "Kaki Lebar 45° • Tangan di Depan Dada"}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse ref={shadowRef} cx="112" cy="199" rx="32" ry="6" fill="#CBD5E1" opacity="0.6" />
        <path ref={leftLegRef} d="M 107 108 L 110 148 L 112 190" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(112, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <path ref={rightLegRef} d="M 112 108 L 118 148 L 122 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(122, 190)">
          <rect x="-5" y="0" width="18" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="18" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={upperBodyRef}>
          <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="101" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z" fill="url(#hairGrad)" />
          <path ref={rightArmRef} d="M 110 72 L 112 92 L 114 112" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Jongkok Setengah • Punggung Tegak" : "Dorong Pinggul ke Belakang • Paha Sejajar"}
      </span>
    </div>
  );
}

// =============================================================================
// 4. ALTERNATING LUNGES
// =============================================================================
export function LungePose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const upperBodyRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 2.8, (p) => {
    // 0..0.5 right leg forward lunge, 0.5..1.0 left leg forward lunge
    const half = p < 0.5 ? 0 : 1;
    const local = (p - half * 0.5) * 2;
    // Smooth step out (0..0.35), dip & hold (0.35..0.60), push back (0.60..0.95)
    let lunge = 0;
    if (local < 0.38) lunge = easeInOutCubic(local / 0.38);
    else if (local < 0.58) lunge = 1;
    else if (local < 0.95) lunge = 1 - easeInOutCubic((local - 0.58) / 0.37);

    const depthScale = isLowImpact ? 0.65 : 1;
    const hipDrop = lunge * 28 * depthScale;
    const hipShift = lunge * (half === 0 ? 6 : -6);

    upperBodyRef.current?.setAttribute(
      "transform",
      `translate(${hipShift.toFixed(2)}, ${hipDrop.toFixed(2)})`
    );

    const hipX = 110 + hipShift;
    const hipY = 108 + hipDrop;

    // Front foot steps forward (+34), back foot steps back (-32)
    const fFootX = lerp(114, 146, lunge);
    const bFootX = lerp(106, 74, lunge);
    const bFootY = 190 - lunge * 4;

    const fLeg = solveTwoBoneIKVertical(hipX + 2, hipY, fFootX, 190, 43, 42, true);
    const bLeg = solveTwoBoneIKVertical(hipX - 2, hipY, bFootX, bFootY, 43, 42, true);

    if (half === 0) {
      frontLegRef.current?.setAttribute(
        "d",
        `M ${(hipX + 2).toFixed(2)} ${hipY.toFixed(2)} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
      );
      backLegRef.current?.setAttribute(
        "d",
        `M ${(hipX - 2).toFixed(2)} ${hipY.toFixed(2)} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
      );
      frontShoeRef.current?.setAttribute("transform", `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)})`);
      backShoeRef.current?.setAttribute("transform", `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${(lunge * 22).toFixed(2)})`);
    } else {
      frontLegRef.current?.setAttribute(
        "d",
        `M ${(hipX - 2).toFixed(2)} ${hipY.toFixed(2)} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
      );
      backLegRef.current?.setAttribute(
        "d",
        `M ${(hipX + 2).toFixed(2)} ${hipY.toFixed(2)} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
      );
      frontShoeRef.current?.setAttribute("transform", `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${(lunge * 22).toFixed(2)})`);
      backShoeRef.current?.setAttribute("transform", `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)})`);
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="110" cy="199" rx="48" ry="6" fill="#CBD5E1" opacity="0.6" />
        <path ref={backLegRef} d="M 108 108 L 108 148 L 106 190" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={backShoeRef} transform="translate(106, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <path ref={frontLegRef} d="M 112 108 L 114 148 L 114 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={frontShoeRef} transform="translate(114, 190)">
          <rect x="-5" y="0" width="18" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="18" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={upperBodyRef}>
          <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="101" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z" fill="url(#hairGrad)" />
          {/* Hand on hip */}
          <path d="M 111 72 L 102 90 L 110 101" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Lunge Dangkal • Kontrol Seimbang" : "Langkahkan Kaki Bergantian • Lutut 90°"}
      </span>
    </div>
  );
}

// =============================================================================
// 5. BURPEES PEMULA (Stand -> Squat Hands Down -> Plank -> Forward -> Reach Up)
// =============================================================================
export function BurpeePose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const headRef = useRef<SVGGElement>(null);
  const torsoRef = useRef<SVGGElement>(null);
  const armRef = useRef<SVGPathElement>(null);
  const legRef = useRef<SVGPathElement>(null);
  const shoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 4.2 : 3.4, (p) => {
    // Keyframes:
    // 0.00 - 0.22: Stand -> Squat hands on mat
    // 0.22 - 0.45: Squat -> Plank (feet extend back)
    // 0.45 - 0.58: Hold plank
    // 0.58 - 0.78: Plank -> Squat
    // 0.78 - 0.92: Squat -> Stand & reach arms overhead
    // 0.92 - 1.00: Lower arms to stand
    let shX = 165;
    let shY = 74;
    let hipX = 165;
    let hipY = 114;
    let footX = 165;
    let footY = 186;
    let handX = 165;
    let handY = 116;

    if (p < 0.22) {
      const u = easeInOutCubic(p / 0.22);
      shX = lerp(165, 152, u);
      shY = lerp(74, 134, u);
      hipX = lerp(165, 136, u);
      hipY = lerp(114, 156, u);
      handX = lerp(165, 162, u);
      handY = lerp(116, 186, u);
    } else if (p < 0.45) {
      const u = easeInOutCubic((p - 0.22) / 0.23);
      shX = lerp(152, 160, u);
      shY = lerp(134, 140, u);
      hipX = lerp(136, 120, u);
      hipY = lerp(156, 158, u);
      footX = lerp(165, 62, u);
      footY = lerp(186, 184, u);
      handX = 162;
      handY = 186;
    } else if (p < 0.58) {
      shX = 160;
      shY = 140;
      hipX = 120;
      hipY = 158;
      footX = 62;
      footY = 184;
      handX = 162;
      handY = 186;
    } else if (p < 0.78) {
      const u = easeInOutCubic((p - 0.58) / 0.2);
      shX = lerp(160, 152, u);
      shY = lerp(140, 134, u);
      hipX = lerp(120, 136, u);
      hipY = lerp(158, 156, u);
      footX = lerp(62, 165, u);
      footY = lerp(184, 186, u);
      handX = 162;
      handY = 186;
    } else if (p < 0.92) {
      const u = easeInOutCubic((p - 0.78) / 0.14);
      shX = lerp(152, 165, u);
      shY = lerp(134, 74, u);
      hipX = lerp(136, 165, u);
      hipY = lerp(156, 114, u);
      handX = lerp(162, 165, u);
      handY = lerp(186, 26, u);
    } else {
      const u = easeInOutCubic((p - 0.92) / 0.08);
      handX = 165;
      handY = lerp(26, 116, u);
    }

    const torsoAngle = (Math.atan2(shY - hipY, shX - hipX) * 180) / Math.PI + 90;
    torsoRef.current?.setAttribute(
      "transform",
      `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${torsoAngle.toFixed(2)})`
    );

    const headX = shX + (shX - hipX) * 0.42;
    const headY = shY + (shY - hipY) * 0.42 - 6;
    headRef.current?.setAttribute("transform", `translate(${headX.toFixed(2)}, ${headY.toFixed(2)})`);

    const arm = solveTwoBoneIKVertical(shX, shY, handX, handY, 26, 25, false);
    armRef.current?.setAttribute(
      "d",
      `M ${shX.toFixed(2)} ${shY.toFixed(2)} L ${arm.jx.toFixed(2)} ${arm.jy.toFixed(2)} L ${arm.ex.toFixed(2)} ${arm.ey.toFixed(2)}`
    );

    const leg = solveTwoBoneIKVertical(hipX, hipY, footX, footY, 39, 38, true);
    legRef.current?.setAttribute(
      "d",
      `M ${hipX.toFixed(2)} ${hipY.toFixed(2)} L ${leg.jx.toFixed(2)} ${leg.jy.toFixed(2)} L ${leg.ex.toFixed(2)} ${leg.ey.toFixed(2)}`
    );
    shoeRef.current?.setAttribute("transform", `translate(${leg.ex.toFixed(2)}, ${leg.ey.toFixed(2)})`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 240 210" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="25" y="188" width="190" height="8" rx="4" fill="url(#matGrad)" opacity="0.85" />
        <path ref={legRef} d="M 165 114 L 165 150 L 165 186" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={shoeRef} transform="translate(165, 186)">
          <rect x="-5" y="-2" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="2.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={torsoRef} transform="translate(165, 114)">
          <rect x="-9" y="-42" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="-9" y="-42" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="-9" y="-6" width="18" height="5" rx="2.5" fill="#FB7185" />
        </g>
        <g ref={headRef} transform="translate(165, 52)">
          <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
          <path d="M -10 -2 C -10 -12, 10 -12, 10 -2 Z" fill="url(#hairGrad)" />
          <path d="M -9 -6 C -18 -8, -24 0, -20 10 Z" fill="url(#hairGrad)" />
        </g>
        <path ref={armRef} d="M 165 74 L 165 96 L 165 116" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Langkah Kaki ke Plank Tanpa Lompat" : "Jongkok • Plank • Berdiri Rentang Tangan"}
      </span>
    </div>
  );
}

// =============================================================================
// 6. CALF RAISES (Jinjit & Turun Tumit Perlahan)
// =============================================================================
export function CalfRaisePose({ isPlaying }: { isPlaying: boolean }) {
  const bodyRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const leftShoeRef = useRef<SVGGElement>(null);
  const rightShoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 2.2, (p) => {
    // 0..0.38 rise onto tiptoes, 0.38..0.60 hold 1s at peak, 0.60..0.95 lower slowly
    let lift = 0;
    if (p < 0.38) lift = easeInOutCubic(p / 0.38);
    else if (p < 0.62) lift = 1;
    else if (p < 0.95) lift = 1 - easeInOutCubic((p - 0.62) / 0.33);

    const riseY = -lift * 12;
    bodyRef.current?.setAttribute("transform", `translate(0, ${riseY.toFixed(2)})`);
    shadowRef.current?.setAttribute("rx", (28 - lift * 5).toFixed(2));
    leftShoeRef.current?.setAttribute("transform", `translate(103, 190) rotate(${(-lift * 24).toFixed(2)})`);
    rightShoeRef.current?.setAttribute("transform", `translate(117, 190) rotate(${(lift * 24).toFixed(2)})`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse ref={shadowRef} cx="110" cy="199" rx="28" ry="6" fill="#CBD5E1" opacity="0.6" />
        <g ref={bodyRef}>
          <line x1="103" y1="106" x2="103" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <line x1="117" y1="106" x2="117" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <g ref={leftShoeRef} transform="translate(103, 190)">
            <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
            <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g ref={rightShoeRef} transform="translate(117, 190)">
            <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path d="M 113 36 C 123 36, 130 44, 127 55 Z" fill="url(#hairGrad)" />
          {/* Hands on hips */}
          <path d="M 99 71 L 90 88 L 100 99" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 121 71 L 130 88 L 120 99" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Jinjit Tinggi • Tahan 1 Detik • Turun Perlahan
      </span>
    </div>
  );
}

// =============================================================================
// 7. ARM CIRCLES & TORSO TWISTS
// =============================================================================
export function ArmCirclesTorsoTwistPose({ isPlaying }: { isPlaying: boolean }) {
  const torsoRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 2.6, (p) => {
    const theta = p * Math.PI * 2;
    const twist = Math.sin(theta); // -1..1 left/right twist
    const scaleX = 1 - Math.abs(twist) * 0.14;
    const rot = twist * 10;

    torsoRef.current?.setAttribute(
      "transform",
      `translate(110, 88) rotate(${rot.toFixed(2)}) scale(${scaleX.toFixed(3)}, 1) translate(-110, -88)`
    );

    // Small circular arm orbit + foreshortening from twist
    const orbX = Math.cos(theta * 2) * 3.5;
    const orbY = Math.sin(theta * 2) * 4.5;
    const lReach = 46 - twist * 12;
    const rReach = 46 + twist * 12;

    const lEndX = 99 - lReach + orbX;
    const lEndY = 72 + orbY;
    const rEndX = 121 + rReach + orbX;
    const rEndY = 72 + orbY;

    leftArmRef.current?.setAttribute(
      "d",
      `M 99 72 Q ${(99 - lReach * 0.5).toFixed(2)} ${(72 + orbY * 0.6).toFixed(2)} ${lEndX.toFixed(2)} ${lEndY.toFixed(2)}`
    );
    rightArmRef.current?.setAttribute(
      "d",
      `M 121 72 Q ${(121 + rReach * 0.5).toFixed(2)} ${(72 + orbY * 0.6).toFixed(2)} ${rEndX.toFixed(2)} ${rEndY.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="110" cy="199" rx="36" ry="6" fill="#CBD5E1" opacity="0.6" />
        {/* Grounded shoulder-width legs */}
        <line x1="103" y1="106" x2="94" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
        <line x1="117" y1="106" x2="126" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
        <g transform="translate(94, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g transform="translate(126, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={torsoRef}>
          <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path d="M 113 36 C 123 36, 130 44, 127 55 Z" fill="url(#hairGrad)" />
          <path ref={leftArmRef} d="M 99 72 Q 76 72 53 72" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" />
          <path ref={rightArmRef} d="M 121 72 Q 144 72 167 72" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Rentang Lengan Putar Kecil • Putar Pinggang Kiri Kanan
      </span>
    </div>
  );
}

// =============================================================================
// 8. SHADOW BOXING
// =============================================================================
export function ShadowBoxingPose({ isPlaying }: { isPlaying: boolean }) {
  const bodyRef = useRef<SVGGElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 0.9, (p) => {
    const theta = p * Math.PI * 2;
    const punchL = Math.max(0, Math.sin(theta));
    const punchR = Math.max(0, -Math.sin(theta));
    const bounce = Math.abs(Math.sin(theta)) * -3;

    bodyRef.current?.setAttribute("transform", `translate(0, ${bounce.toFixed(2)})`);

    const fTargetX = lerp(124, 168, easeInOutSine(punchL));
    const fTargetY = lerp(68, 62, punchL);
    const bTargetX = lerp(122, 164, easeInOutSine(punchR));
    const bTargetY = lerp(70, 64, punchR);

    const fArm = solveTwoBoneIKVertical(110, 72, fTargetX, fTargetY, 24, 23, false);
    const bArm = solveTwoBoneIKVertical(108, 72, bTargetX, bTargetY, 24, 23, false);

    frontArmRef.current?.setAttribute(
      "d",
      `M 110 72 L ${fArm.jx.toFixed(2)} ${fArm.jy.toFixed(2)} L ${fArm.ex.toFixed(2)} ${fArm.ey.toFixed(2)}`
    );
    backArmRef.current?.setAttribute(
      "d",
      `M 108 72 L ${bArm.jx.toFixed(2)} ${bArm.jy.toFixed(2)} L ${bArm.ex.toFixed(2)} ${bArm.ey.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="108" cy="199" rx="38" ry="6" fill="#CBD5E1" opacity="0.6" />
        <g ref={bodyRef}>
          <path d="M 104 108 L 96 148 L 88 190" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" />
          <path d="M 114 108 L 122 148 L 126 190" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" />
          <g transform="translate(88, 190)">
            <rect x="-5" y="0" width="16" height="6" rx="3" fill="#E11D48" />
            <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#F1F5F9" />
          </g>
          <g transform="translate(126, 190)">
            <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <path ref={backArmRef} d="M 108 72 L 116 88 L 122 70" fill="none" stroke="url(#skinShadowGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="105" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path d="M 101 40 C 90 38, 82 46, 85 58 Z" fill="url(#hairGrad)" />
          <path ref={frontArmRef} d="M 110 72 L 118 86 L 124 68" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-rose-500 tracking-wider uppercase mt-1">
        Tinju Cepat Bergantian • Kuda-Kuda Stabil
      </span>
    </div>
  );
}
