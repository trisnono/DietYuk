import React, { useRef } from "react";
import {
  ankleFromPlantedToe,
  AvatarDefs,
  clamp,
  easeInOutSine,
  easeOrganic,
  forwardPoint,
  holdCycle,
  lerp,
  limbPath,
  rotateAround,
  solveKneeForwardIK,
  solveTwoBoneIK,
  solveTwoBoneIKVertical,
  stepSpring,
  usePhaseAnimation,
} from "./poseUtils";

// =============================================================================
// 1. JUMPING JACKS POSE (Standard Jump + Low-Impact Step Jacks)
// =============================================================================
export function JumpingJackPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const hairSpring = useRef({ value: 0, velocity: 0 });
  const prevBodyYRef = useRef(0);

  const shadowRef = useRef<SVGEllipseElement>(null);
  const upperGroupRef = useRef<SVGGElement>(null);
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
    let leftStepLift = 0;
    let rightStepLift = 0;
    let armProgress = 0;
    let clapStrength = 0;

    if (isLowImpact) {
      // Step Jacks: no jumping; weight transfers to planted leg while other steps out
      const half = p < 0.5 ? 0 : 1;
      const local = (p - half * 0.5) * 2;
      const outAndBack = Math.sin(local * Math.PI);
      const stepEase = easeOrganic(outAndBack);

      bodyY = 3.2 * stepEase;
      bodyX = (half === 0 ? 4.5 : -4.5) * stepEase;

      // Subtle step-glide lift only mid-transition so foot lands firmly at peak & center
      const glideArc = Math.sin(local * Math.PI * 2);
      const footHop = Math.max(0, Math.abs(glideArc)) * 2.5;

      if (half === 0) {
        rightFootOpen = stepEase;
        rightStepLift = footHop;
      } else {
        leftFootOpen = stepEase;
        leftStepLift = footHop;
      }
      armProgress = stepEase;
      if (local > 0.4 && local < 0.6) {
        clapStrength = Math.sin(((local - 0.4) / 0.2) * Math.PI);
      }
    } else {
      if (p < 0.14) {
        const dip = Math.sin((p / 0.14) * Math.PI);
        bodyY = 5.0 * dip;
        armProgress = 0.03 * dip;
      } else if (p < 0.48) {
        const u = (p - 0.14) / 0.34;
        airArc = Math.sin(u * Math.PI);
        bodyY = -14 * airArc;
        const openEase = easeOrganic(u);
        leftFootOpen = openEase;
        rightFootOpen = openEase;
        armProgress = easeOrganic(Math.min(1, u * 1.04));
        if (u > 0.84) clapStrength = (u - 0.84) / 0.16;
      } else if (p < 0.58) {
        const u = (p - 0.48) / 0.1;
        bodyY = 4.5 * Math.sin(u * Math.PI);
        leftFootOpen = 1;
        rightFootOpen = 1;
        armProgress = 1;
        clapStrength = Math.max(0, 1 - u * 1.3);
      } else if (p < 0.9) {
        const u = (p - 0.58) / 0.32;
        airArc = Math.sin(u * Math.PI);
        bodyY = -12.5 * airArc;
        const closeEase = 1 - easeOrganic(u);
        leftFootOpen = closeEase;
        rightFootOpen = closeEase;
        armProgress = closeEase;
      } else {
        const u = (p - 0.9) / 0.1;
        bodyY = 3.5 * Math.sin(u * Math.PI);
      }
    }

    const velY = dt > 0 ? (bodyY - prevBodyYRef.current) / Math.max(dt, 0.008) : 0;
    prevBodyYRef.current = bodyY;
    const hairAngle = stepSpring(hairSpring.current, clamp(-velY * 0.14, -18, 16), 140, 12, dt);

    upperGroupRef.current?.setAttribute(
      "transform",
      `translate(${bodyX.toFixed(2)}, ${bodyY.toFixed(2)})`,
    );
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 113 38)`);

    if (shadowRef.current) {
      const avgOpen = (leftFootOpen + rightFootOpen) * 0.5;
      shadowRef.current.setAttribute("cx", (110 + bodyX * 0.6).toFixed(2));
      shadowRef.current.setAttribute("rx", (24 + avgOpen * 18 - airArc * 7).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - airArc * 0.35).toFixed(2));
    }

    // World shoulders
    const lShoulderX = 99 + bodyX;
    const rShoulderX = 121 + bodyX;
    const shoulderY = 71 + bodyY;
    const armAngle = (8 + armProgress * 178) * (Math.PI / 180);
    const armRadius = 42 + Math.sin(armProgress * Math.PI * 0.5) * 6.5;

    const lHandX = lShoulderX - armRadius * Math.sin(armAngle);
    const lHandY = shoulderY + armRadius * Math.cos(armAngle);
    const rHandX = rShoulderX + armRadius * Math.sin(armAngle);
    const rHandY = shoulderY + armRadius * Math.cos(armAngle);

    const lArmIK = solveTwoBoneIK(lShoulderX, shoulderY, lHandX, lHandY, 26, 25, true);
    const rArmIK = solveTwoBoneIK(rShoulderX, shoulderY, rHandX, rHandY, 26, 25, false);

    leftArmRef.current?.setAttribute(
      "d",
      limbPath(lShoulderX, shoulderY, lArmIK.jx, lArmIK.jy, lArmIK.ex, lArmIK.ey),
    );
    rightArmRef.current?.setAttribute(
      "d",
      limbPath(rShoulderX, shoulderY, rArmIK.jx, rArmIK.jy, rArmIK.ex, rArmIK.ey),
    );
    leftHandRef.current?.setAttribute("cx", lArmIK.ex.toFixed(2));
    leftHandRef.current?.setAttribute("cy", lArmIK.ey.toFixed(2));
    rightHandRef.current?.setAttribute("cx", rArmIK.ex.toFixed(2));
    rightHandRef.current?.setAttribute("cy", rArmIK.ey.toFixed(2));

    if (clapBurstRef.current) {
      const scale = 0.75 + clapStrength * 0.45;
      clapBurstRef.current.setAttribute("opacity", (clapStrength * 0.95).toFixed(2));
      clapBurstRef.current.setAttribute(
        "transform",
        `translate(${(110 + bodyX).toFixed(2)}, ${(17 + bodyY).toFixed(2)}) scale(${scale.toFixed(2)})`,
      );
    }

    // World ankles (45+45 = 90px leg reach so knees NEVER hyperextend/snap!)
    const lHipX = 104 + bodyX;
    const rHipX = 116 + bodyX;
    const hipY = 106 + bodyY;

    const worldLeftAnkleX = 103 - leftFootOpen * 24;
    const worldRightAnkleX = 117 + rightFootOpen * 24;
    const worldLeftAnkleY = 190 - airArc * 13 - leftStepLift;
    const worldRightAnkleY = 190 - airArc * 13 - rightStepLift;

    const lLegIK = solveTwoBoneIK(lHipX, hipY, worldLeftAnkleX, worldLeftAnkleY, 45, 45, true);
    const rLegIK = solveTwoBoneIK(rHipX, hipY, worldRightAnkleX, worldRightAnkleY, 45, 45, false);

    leftLegRef.current?.setAttribute(
      "d",
      limbPath(lHipX, hipY, lLegIK.jx, lLegIK.jy, lLegIK.ex, lLegIK.ey),
    );
    rightLegRef.current?.setAttribute(
      "d",
      limbPath(rHipX, hipY, rLegIK.jx, rLegIK.jy, rLegIK.ex, rLegIK.ey),
    );

    const lShoeTilt = -airArc * 10;
    const rShoeTilt = airArc * 10;
    leftShoeRef.current?.setAttribute(
      "transform",
      `translate(${lLegIK.ex.toFixed(2)}, ${lLegIK.ey.toFixed(2)}) rotate(${lShoeTilt.toFixed(2)})`,
    );
    rightShoeRef.current?.setAttribute(
      "transform",
      `translate(${rLegIK.ex.toFixed(2)}, ${rLegIK.ey.toFixed(2)}) rotate(${rShoeTilt.toFixed(2)})`,
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="198"
          rx="24"
          ry="6.5"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        <g ref={clapBurstRef} opacity="0">
          <line
            x1="0"
            y1="-4"
            x2="0"
            y2="-11"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="-8"
            y1="-1"
            x2="-13"
            y2="-6"
            stroke="#FB7185"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="8"
            y1="-1"
            x2="13"
            y2="-6"
            stroke="#FB7185"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        <path
          ref={leftLegRef}
          d="M 104 106 L 101 149 L 103 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={rightLegRef}
          d="M 116 106 L 119 149 L 117 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={leftShoeRef} transform="translate(103, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={rightShoeRef} transform="translate(117, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <g ref={upperGroupRef}>
          <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 113 36 C 123 36, 131 44, 128 56 C 123 51, 118 44, 113 36 Z"
            fill="url(#hairGrad)"
          />
        </g>

        <path
          ref={leftArmRef}
          d="M 99 71 L 94 94 L 94 113"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={rightArmRef}
          d="M 121 71 L 126 94 L 126 113"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={leftHandRef} cx="94" cy="113" r="4" fill="url(#skinGrad)" />
        <circle ref={rightHandRef} cx="126" cy="113" r="4" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Langkah Kaki Samping Mantap" : "Buka Tutup Kaki & Tepuk Tangan di Atas"}
      </span>
    </div>
  );
}

// =============================================================================
// 2. HIGH KNEES & JOGGING DI TEMPAT (Grounded Stance Foot + Forward Knee IK)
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
  const upperRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backHandRef = useRef<SVGCircleElement>(null);
  const frontHandRef = useRef<SVGCircleElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  const duration = isLowImpact ? 1.3 : isJogging ? 0.85 : 0.72;

  usePhaseAnimation(isPlaying, duration, (p, dt) => {
    const theta = p * Math.PI * 2;
    const stride = Math.sin(theta); // +1 = front knee up, -1 = back knee up

    // Flight phase ONLY when running/high knees near mid-stride push-off; marching stays grounded!
    const airArc = isLowImpact ? 0 : Math.max(0, (Math.abs(stride) - 0.62) / 0.38);
    const hipDip = isLowImpact
      ? Math.abs(stride) * 1.5
      : (1 - Math.abs(stride)) * 3.0 - airArc * 5.5;

    const hipX = 110;
    const hipY = 108 + hipDip;
    const lean = isJogging ? 4 : 2;

    upperRef.current?.setAttribute(
      "transform",
      `translate(0, ${hipDip.toFixed(2)}) rotate(${lean} 110 108)`,
    );

    const hairAngle = stepSpring(
      hairSpring.current,
      -6 + Math.sin(theta * 2) * 8 - airArc * 6,
      150,
      12,
      dt,
    );
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 101 40)`);

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (32 - airArc * 6).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - airArc * 0.25).toFixed(2));
    }

    const liftHeight = isJogging ? 28 : 48;

    // Front leg: stance stays firmly on floor y=190 (only lifts during flight or active lift)
    const fLift = Math.max(0, stride);
    const fTrail = Math.max(0, -stride);
    const fFootX =
      hipX + fLift * (isJogging ? 16 : 22) - fTrail * (isLowImpact ? 4 : isJogging ? 18 : 6);
    const fFootY =
      190 - fLift * liftHeight - (isLowImpact ? 0 : fTrail * (isJogging ? 12 : 2) + airArc * 5);

    const fLeg = solveKneeForwardIK(hipX, hipY, fFootX, fFootY, 43, 42, true);

    // Back leg
    const bLift = Math.max(0, -stride);
    const bTrail = Math.max(0, stride);
    const bFootX =
      hipX + bLift * (isJogging ? 16 : 22) - bTrail * (isLowImpact ? 4 : isJogging ? 18 : 6);
    const bFootY =
      190 - bLift * liftHeight - (isLowImpact ? 0 : bTrail * (isJogging ? 12 : 2) + airArc * 5);

    const bLeg = solveKneeForwardIK(hipX - 2, hipY, bFootX, bFootY, 43, 42, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );

    const bShoeRot = isLowImpact ? bLift * 10 : -bTrail * 20 + bLift * 12;
    const fShoeRot = isLowImpact ? fLift * 10 : -fTrail * 20 + fLift * 12;
    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${bShoeRot.toFixed(2)})`,
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(${fShoeRot.toFixed(2)})`,
    );

    // Compute exact rotated shoulder world coords
    const fSh = rotateAround(hipX, hipY, hipX, hipY - 36, lean);
    const bSh = rotateAround(hipX, hipY, hipX - 2, hipY - 36, lean);

    const fArmSwing = -stride * 20;
    const bArmSwing = stride * 20;

    const fArm = solveTwoBoneIKVertical(
      fSh.x,
      fSh.y,
      fSh.x + 14 + fArmSwing * 0.7,
      fSh.y + 19 - fArmSwing * 0.45,
      22,
      20,
      false,
    );
    const bArm = solveTwoBoneIKVertical(
      bSh.x,
      bSh.y,
      bSh.x + 14 + bArmSwing * 0.7,
      bSh.y + 19 - bArmSwing * 0.45,
      22,
      20,
      false,
    );

    backArmRef.current?.setAttribute(
      "d",
      limbPath(bSh.x, bSh.y, bArm.jx, bArm.jy, bArm.ex, bArm.ey),
    );
    frontArmRef.current?.setAttribute(
      "d",
      limbPath(fSh.x, fSh.y, fArm.jx, fArm.jy, fArm.ex, fArm.ey),
    );
    backHandRef.current?.setAttribute("cx", bArm.ex.toFixed(2));
    backHandRef.current?.setAttribute("cy", bArm.ey.toFixed(2));
    frontHandRef.current?.setAttribute("cx", fArm.ex.toFixed(2));
    frontHandRef.current?.setAttribute("cy", fArm.ey.toFixed(2));
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="198"
          rx="32"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Back Arm & Hand */}
        <path
          ref={backArmRef}
          d="M 108 72 L 100 90 L 118 96"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={backHandRef} cx="118" cy="96" r="3.5" fill="url(#skinShadowGrad)" />

        {/* Back Leg & Shoe */}
        <path
          ref={backLegRef}
          d="M 108 108 L 112 148 L 108 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(108, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Torso, Neck, Head & Ponytail */}
        <g ref={upperRef}>
          <rect x="105" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z"
            fill="url(#hairGrad)"
          />
        </g>

        {/* Front Leg & Shoe */}
        <path
          ref={frontLegRef}
          d="M 110 108 L 122 142 L 114 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(114, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Front Arm & Hand */}
        <path
          ref={frontArmRef}
          d="M 110 72 L 114 92 L 128 88"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={frontHandRef} cx="128" cy="88" r="3.8" fill="url(#skinGrad)" />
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
  const ponytailRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<SVGCircleElement>(null);
  const rightHandRef = useRef<SVGCircleElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 2.6, (p, dt) => {
    const rawDepth = holdCycle(p, 0.38, 0.56, 0.94);
    const microBreath = Math.sin(p * Math.PI * 4) * (rawDepth > 0.8 ? 0.015 : 0.005);
    const depth = (rawDepth + microBreath) * (isLowImpact ? 0.58 : 1);

    if (isSumo) {
      // Front wide-stance Sumo Squat: knees track outward over toes, hands clasped at chest
      const hipDrop = depth * 35;
      const chestForeshorten = 1 - depth * 0.05;

      upperBodyRef.current?.setAttribute(
        "transform",
        `translate(0, ${hipDrop.toFixed(2)}) translate(110, 106) scale(1, ${chestForeshorten.toFixed(3)}) translate(-110, -106)`,
      );
      if (shadowRef.current) {
        shadowRef.current.setAttribute("rx", (44 + depth * 8).toFixed(2));
        shadowRef.current.setAttribute("opacity", (0.86 + depth * 0.1).toFixed(2));
      }

      // Thigh 46 + Shin 46 = 92 > 89.2 distance at standing -> NO gap above shoes!
      const hipY = 106 + hipDrop;
      const lLeg = solveTwoBoneIK(102, hipY, 68, 190, 46, 46, true);
      const rLeg = solveTwoBoneIK(118, hipY, 152, 190, 46, 46, false);

      leftLegRef.current?.setAttribute("d", limbPath(102, hipY, lLeg.jx, lLeg.jy, 68, 190));
      rightLegRef.current?.setAttribute("d", limbPath(118, hipY, rLeg.jx, rLeg.jy, 152, 190));

      const shY = 72 + hipDrop + (106 - 72) * (1 - chestForeshorten);
      const lArm = solveTwoBoneIK(99, shY, 108, shY + 15, 22, 20, true);
      const rArm = solveTwoBoneIK(121, shY, 112, shY + 15, 22, 20, false);

      leftArmRef.current?.setAttribute("d", limbPath(99, shY, lArm.jx, lArm.jy, lArm.ex, lArm.ey));
      rightArmRef.current?.setAttribute(
        "d",
        limbPath(121, shY, rArm.jx, rArm.jy, rArm.ex, rArm.ey),
      );
      leftHandRef.current?.setAttribute("cx", lArm.ex.toFixed(2));
      leftHandRef.current?.setAttribute("cy", lArm.ey.toFixed(2));
      rightHandRef.current?.setAttribute("cx", rArm.ex.toFixed(2));
      rightHandRef.current?.setAttribute("cy", rArm.ey.toFixed(2));
    } else {
      // Side-3/4 Bodyweight Squat: hips push BACK (-x) & DOWN (+y), BOTH arms reach forward
      const hipX = 110 - depth * 18;
      const hipY = 108 + depth * 35;
      const torsoLean = depth * 19;

      upperBodyRef.current?.setAttribute(
        "transform",
        `translate(${(-depth * 18).toFixed(2)}, ${(depth * 35).toFixed(2)}) rotate(${torsoLean.toFixed(2)} 110 108)`,
      );

      const hairAngle = stepSpring(hairSpring.current, -torsoLean * 0.55, 110, 11, dt);
      ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 101 40)`);

      if (shadowRef.current) {
        shadowRef.current.setAttribute("cx", (114 - depth * 6).toFixed(2));
        shadowRef.current.setAttribute("rx", (32 + depth * 10).toFixed(2));
        shadowRef.current.setAttribute("opacity", (0.86 + depth * 0.1).toFixed(2));
      }

      const fLeg = solveKneeForwardIK(hipX + 2, hipY, 122, 190, 43, 42, true);
      const bLeg = solveKneeForwardIK(hipX - 3, hipY, 110, 190, 43, 42, true);

      rightLegRef.current?.setAttribute("d", limbPath(hipX + 2, hipY, fLeg.jx, fLeg.jy, 122, 190));
      leftLegRef.current?.setAttribute("d", limbPath(hipX - 3, hipY, bLeg.jx, bLeg.jy, 110, 190));

      // Compute exact world shoulders from hinged torso
      const fSh = rotateAround(hipX, hipY, hipX, hipY - 36, torsoLean);
      const bSh = rotateAround(hipX, hipY, hipX - 2, hipY - 36, torsoLean);

      const handX = lerp(114, 142, depth);
      const handY = lerp(112, 92, depth);
      const fArm = solveTwoBoneIKVertical(fSh.x, fSh.y, handX, handY, 24, 23, false);
      const bArm = solveTwoBoneIKVertical(bSh.x, bSh.y, handX - 3, handY - 2, 24, 23, false);

      rightArmRef.current?.setAttribute(
        "d",
        limbPath(fSh.x, fSh.y, fArm.jx, fArm.jy, fArm.ex, fArm.ey),
      );
      leftArmRef.current?.setAttribute(
        "d",
        limbPath(bSh.x, bSh.y, bArm.jx, bArm.jy, bArm.ex, bArm.ey),
      );
      rightHandRef.current?.setAttribute("cx", fArm.ex.toFixed(2));
      rightHandRef.current?.setAttribute("cy", fArm.ey.toFixed(2));
      leftHandRef.current?.setAttribute("cx", bArm.ex.toFixed(2));
      leftHandRef.current?.setAttribute("cy", bArm.ey.toFixed(2));
    }
  });

  if (isSumo) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
        <svg
          viewBox="0 0 220 220"
          preserveAspectRatio="xMidYMid meet"
          className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
        >
          <AvatarDefs />
          <ellipse
            ref={shadowRef}
            cx="110"
            cy="198"
            rx="44"
            ry="6.5"
            fill="url(#floorShadowGrad)"
            opacity="0.88"
          />
          <path
            ref={leftLegRef}
            d="M 102 106 L 82 148 L 68 190"
            fill="none"
            stroke="url(#leggingsGrad)"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={rightLegRef}
            d="M 118 106 L 138 148 L 152 190"
            fill="none"
            stroke="url(#leggingsGrad)"
            strokeWidth="10.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="translate(68, 190) rotate(-12)">
            <rect x="-12" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-12" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g transform="translate(152, 190) rotate(12)">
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
          </g>
          <path
            ref={leftArmRef}
            d="M 99 72 L 94 86 L 108 86"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={rightArmRef}
            d="M 121 72 L 126 86 L 112 86"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle ref={leftHandRef} cx="108" cy="86" r="3.8" fill="url(#skinGrad)" />
          <circle ref={rightHandRef} cx="112" cy="86" r="3.8" fill="url(#skinGrad)" />
        </svg>
        <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
          {isLowImpact ? "Sumo Squat Setengah Kedalaman" : "Kaki Lebar 45° • Tangan di Depan Dada"}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="114"
          cy="198"
          rx="32"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />
        <path
          ref={leftArmRef}
          d="M 108 72 L 110 92 L 111 110"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={leftHandRef} cx="111" cy="110" r="3.5" fill="url(#skinShadowGrad)" />
        <path
          ref={leftLegRef}
          d="M 107 108 L 110 148 L 110 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(110, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <path
          ref={rightLegRef}
          d="M 112 108 L 118 148 L 122 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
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
          <path
            ref={ponytailRef}
            d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z"
            fill="url(#hairGrad)"
          />
        </g>
        <path
          ref={rightArmRef}
          d="M 110 72 L 112 92 L 114 112"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={rightHandRef} cx="114" cy="112" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Jongkok Setengah • Punggung Tegak"
          : "Dorong Pinggul ke Belakang • Paha Sejajar"}
      </span>
    </div>
  );
}

// =============================================================================
// 4. ALTERNATING LUNGES (Pinned Back Toes + Balanced Pelvis + Both Arms)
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
  const shadowRef = useRef<SVGEllipseElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 3.0, (p, dt) => {
    const half = p < 0.5 ? 0 : 1;
    const local = (p - half * 0.5) * 2;
    const lunge = holdCycle(local, 0.36, 0.58, 0.94);

    const depthScale = isLowImpact ? 0.62 : 1;
    const breath = Math.sin(local * Math.PI * 2) * 0.5;
    const hipDrop = lunge * 27 * depthScale + breath * 0.4;
    const hipShift = lunge * 2; // Pelvis stays centered between split feet

    upperBodyRef.current?.setAttribute(
      "transform",
      `translate(${hipShift.toFixed(2)}, ${hipDrop.toFixed(2)}) rotate(${(lunge * 3).toFixed(2)} 110 108)`,
    );

    const hairAngle = stepSpring(hairSpring.current, -lunge * 4 + breath * 2, 100, 11, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 101 40)`);

    const hipX = 110 + hipShift;
    const hipY = 108 + hipDrop;

    // Front foot steps smoothly forward; sole remains planted at y=190 (bottom 196.5)
    const fFootX = lerp(114, 144, lunge);
    // Back foot steps back with toe-tip pinned at floor y=196.5 while heel lifts
    const bToeX = lerp(120, 86, lunge);
    const heelLift = lunge * 24;
    const bAnkle = ankleFromPlantedToe(bToeX, 196.5, heelLift, 12, 6.5);

    const fLeg = solveKneeForwardIK(hipX + 2, hipY, fFootX, 190, 44, 43, true);
    const bLeg = solveKneeForwardIK(hipX - 2, hipY, bAnkle.ankleX, bAnkle.ankleY, 44, 43, true);

    if (half === 0) {
      frontLegRef.current?.setAttribute(
        "d",
        limbPath(hipX + 2, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
      );
      backLegRef.current?.setAttribute(
        "d",
        limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
      );
      frontShoeRef.current?.setAttribute(
        "transform",
        `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)})`,
      );
      backShoeRef.current?.setAttribute(
        "transform",
        `translate(${bAnkle.ankleX.toFixed(2)}, ${bAnkle.ankleY.toFixed(2)}) rotate(${heelLift.toFixed(2)})`,
      );
    } else {
      frontLegRef.current?.setAttribute(
        "d",
        limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
      );
      backLegRef.current?.setAttribute(
        "d",
        limbPath(hipX + 2, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
      );
      frontShoeRef.current?.setAttribute(
        "transform",
        `translate(${bAnkle.ankleX.toFixed(2)}, ${bAnkle.ankleY.toFixed(2)}) rotate(${heelLift.toFixed(2)})`,
      );
      backShoeRef.current?.setAttribute(
        "transform",
        `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)})`,
      );
    }

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (28 + lunge * 22).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.86 + lunge * 0.08).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="198"
          rx="28"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />
        <path
          ref={backLegRef}
          d="M 108 108 L 110 148 L 106 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(106, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <path
          ref={frontLegRef}
          d="M 112 108 L 116 148 L 114 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(114, 190)">
          <rect x="-5" y="0" width="18" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="18" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g ref={upperBodyRef}>
          {/* Far arm on hip */}
          <path
            d="M 108 72 L 118 89 L 114 101"
            fill="none"
            stroke="url(#skinShadowGrad)"
            strokeWidth="6.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="114" cy="101" r="3.4" fill="url(#skinShadowGrad)" />
          <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="101" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z"
            fill="url(#hairGrad)"
          />
          {/* Near arm & hand on hip */}
          <path
            d="M 111 72 L 101 90 L 109 101"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="109" cy="101" r="3.6" fill="url(#skinGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Lunge Dangkal • Kontrol Seimbang"
          : "Langkahkan Kaki Bergantian • Lutut 90°"}
      </span>
    </div>
  );
}

// =============================================================================
// 5. BURPEES PEMULA (Rigid Torso + Step-Back Low Impact + Both Limbs + Mat Contact)
// =============================================================================
export function BurpeePose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const headRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const torsoRef = useRef<SVGGElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontHandRef = useRef<SVGCircleElement>(null);
  const backHandRef = useRef<SVGCircleElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 4.4 : 3.6, (p) => {
    // Drive rigid torso via (hipX, hipY, torsoAngle) where 0° = upright straight up
    let hipX = 165;
    let hipY = 109;
    let torsoAngle = 0; // degrees clockwise from straight up
    let fFootX = 165;
    let fFootY = 181.5;
    let bFootX = 160;
    let bFootY = 181.5;
    let fShoeRot = 0;
    let bShoeRot = 0;
    let handX = 165;
    let handY = 114;

    if (p < 0.22) {
      // Stand -> Squat hands on mat (y=184.5)
      const u = easeOrganic(p / 0.22);
      hipX = lerp(165, 134, u);
      hipY = lerp(109, 152, u);
      torsoAngle = lerp(0, 32, u);
      handX = lerp(165, 162, u);
      handY = lerp(114, 184.5, u);
    } else if (p < 0.46) {
      // Squat -> Plank
      const u = easeOrganic((p - 0.22) / 0.24);
      hipX = lerp(134, 120, u);
      hipY = lerp(152, 158, u);
      torsoAngle = lerp(32, 68, u);
      handX = 162;
      handY = 184.5;

      if (isLowImpact) {
        // Step back one leg at a time!
        const leg1U = easeOrganic(clamp(u * 1.7, 0, 1));
        const leg2U = easeOrganic(clamp((u - 0.35) * 1.6, 0, 1));
        bFootX = lerp(160, 62, leg1U);
        bFootY = lerp(181.5, 175, leg1U) - Math.sin(leg1U * Math.PI) * 5;
        bShoeRot = lerp(0, 68, leg1U);
        fFootX = lerp(165, 66, leg2U);
        fFootY = lerp(181.5, 175, leg2U) - Math.sin(leg2U * Math.PI) * 5;
        fShoeRot = lerp(0, 68, leg2U);
      } else {
        const arc = Math.sin(u * Math.PI) * 8;
        fFootX = lerp(165, 64, u);
        fFootY = lerp(181.5, 175, u) - arc;
        bFootX = lerp(160, 60, u);
        bFootY = lerp(181.5, 175, u) - arc;
        fShoeRot = lerp(0, 68, u);
        bShoeRot = lerp(0, 68, u);
      }
    } else if (p < 0.58) {
      // Hold plank cleanly
      hipX = 120;
      hipY = 158;
      torsoAngle = 68;
      fFootX = 64;
      fFootY = 175;
      bFootX = 60;
      bFootY = 175;
      fShoeRot = 68;
      bShoeRot = 68;
      handX = 162;
      handY = 184.5;
    } else if (p < 0.8) {
      // Plank -> Squat
      const u = easeOrganic((p - 0.58) / 0.22);
      hipX = lerp(120, 134, u);
      hipY = lerp(158, 152, u);
      torsoAngle = lerp(68, 32, u);
      handX = 162;
      handY = 184.5;

      if (isLowImpact) {
        const leg1U = easeOrganic(clamp(u * 1.7, 0, 1));
        const leg2U = easeOrganic(clamp((u - 0.35) * 1.6, 0, 1));
        bFootX = lerp(60, 160, leg1U);
        bFootY = lerp(175, 181.5, leg1U) - Math.sin(leg1U * Math.PI) * 5;
        bShoeRot = lerp(68, 0, leg1U);
        fFootX = lerp(64, 165, leg2U);
        fFootY = lerp(175, 181.5, leg2U) - Math.sin(leg2U * Math.PI) * 5;
        fShoeRot = lerp(68, 0, leg2U);
      } else {
        const arc = Math.sin(u * Math.PI) * 8;
        fFootX = lerp(64, 165, u);
        fFootY = lerp(175, 181.5, u) - arc;
        bFootX = lerp(60, 160, u);
        bFootY = lerp(175, 181.5, u) - arc;
        fShoeRot = lerp(68, 0, u);
        bShoeRot = lerp(68, 0, u);
      }
    } else if (p < 0.92) {
      // Squat -> Stand & reach arms overhead
      const u = easeOrganic((p - 0.8) / 0.12);
      hipX = lerp(134, 165, u);
      hipY = lerp(152, 109, u);
      torsoAngle = lerp(32, 0, u);
      handX = lerp(162, 165, u);
      handY = lerp(184.5, 24, u);
    } else {
      // Lower arms back to sides
      const u = easeOrganic((p - 0.92) / 0.08);
      handX = 165;
      handY = lerp(24, 114, u);
    }

    // Rigid torso transform & exact world shoulder computation
    torsoRef.current?.setAttribute(
      "transform",
      `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${torsoAngle.toFixed(2)})`,
    );

    const sh = forwardPoint(hipX, hipY, torsoAngle - 90, 38);
    const hd = forwardPoint(hipX, hipY, torsoAngle - 90, 56);
    headRef.current?.setAttribute(
      "transform",
      `translate(${hd.x.toFixed(2)}, ${hd.y.toFixed(2)}) rotate(${(torsoAngle * 0.45).toFixed(2)})`,
    );
    ponytailRef.current?.setAttribute(
      "transform",
      `rotate(${(-torsoAngle * 0.35).toFixed(2)} -9 -6)`,
    );

    const fArm = solveTwoBoneIKVertical(sh.x, sh.y, handX, handY, 26, 25, false);
    const bArm = solveTwoBoneIKVertical(sh.x - 3, sh.y, handX - 4, handY, 26, 25, false);
    frontArmRef.current?.setAttribute(
      "d",
      limbPath(sh.x, sh.y, fArm.jx, fArm.jy, fArm.ex, fArm.ey),
    );
    backArmRef.current?.setAttribute(
      "d",
      limbPath(sh.x - 3, sh.y, bArm.jx, bArm.jy, bArm.ex, bArm.ey),
    );
    frontHandRef.current?.setAttribute("cx", fArm.ex.toFixed(2));
    frontHandRef.current?.setAttribute("cy", fArm.ey.toFixed(2));
    backHandRef.current?.setAttribute("cx", bArm.ex.toFixed(2));
    backHandRef.current?.setAttribute("cy", bArm.ey.toFixed(2));

    const fLeg = solveKneeForwardIK(hipX, hipY, fFootX, fFootY, 39, 38, true);
    const bLeg = solveKneeForwardIK(hipX - 2, hipY, bFootX, bFootY, 39, 38, true);
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );
    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(${fShoeRot.toFixed(2)})`,
    );
    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${bShoeRot.toFixed(2)})`,
    );

    if (shadowRef.current) {
      const minX = Math.min(fFootX, bFootX, handX);
      const maxX = Math.max(fFootX, bFootX, handX);
      shadowRef.current.setAttribute("cx", ((minX + maxX) * 0.5).toFixed(2));
      shadowRef.current.setAttribute("rx", Math.max(22, (maxX - minX) * 0.55 + 14).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 240 210"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="188" width="190" height="8" rx="4" fill="url(#matGrad)" opacity="0.85" />
        <ellipse
          ref={shadowRef}
          cx="165"
          cy="188.5"
          rx="24"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Back Arm & Back Leg */}
        <path
          ref={backArmRef}
          d="M 162 71 L 162 93 L 161 114"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="6.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={backHandRef} cx="161" cy="114" r="3.4" fill="url(#skinShadowGrad)" />
        <path
          ref={backLegRef}
          d="M 163 109 L 163 145 L 160 181.5"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(160, 181.5)">
          <rect x="-5" y="0" width="16" height="5.5" rx="2.75" fill="#E11D48" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Front Leg & Shoe */}
        <path
          ref={frontLegRef}
          d="M 165 109 L 167 145 L 165 181.5"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(165, 181.5)">
          <rect x="-5" y="0" width="17" height="5.5" rx="2.75" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Rigid Torso pivoted at Hip */}
        <g ref={torsoRef} transform="translate(165, 109)">
          <rect x="-9" y="-42" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="-9" y="-42" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="-9" y="-6" width="18" height="5" rx="2.5" fill="#FB7185" />
        </g>
        <g ref={headRef} transform="translate(165, 53)">
          <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
          <path d="M -10 -2 C -10 -12, 10 -12, 10 -2 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M -9 -6 C -18 -8, -24 0, -20 10 C -15 5, -12 0, -9 -6 Z"
            fill="url(#hairGrad)"
          />
        </g>

        {/* Front Arm & Hand */}
        <path
          ref={frontArmRef}
          d="M 165 71 L 166 93 L 165 114"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={frontHandRef} cx="165" cy="114" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Langkah Kaki ke Plank Tanpa Lompat"
          : "Jongkok • Plank • Berdiri Rentang Tangan"}
      </span>
    </div>
  );
}

// =============================================================================
// 6. CALF RAISES (Pinned Forefoot/Toes + Heel Lift + Visible Soft-Knee Legs)
// =============================================================================
export function CalfRaisePose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 2.5, (p) => {
    const lift = holdCycle(p, 0.36, 0.62, 0.94);
    const sway = Math.sin(p * Math.PI * 4) * (lift > 0.7 ? 0.5 : 0);

    // Forefoot/ball of foot stays 100% pinned to floor shadow at y=196.5!
    const heelAngle = lift * 28 + sway * 0.4;
    const fAnkle = ankleFromPlantedToe(126, 196.5, heelAngle, 12, 6.5);
    const bAnkle = ankleFromPlantedToe(114, 196.5, heelAngle, 12, 6.5);

    const ankleLiftY = 190 - fAnkle.ankleY; // ~0 -> 8.5px rise naturally
    const hipX = 110 + (fAnkle.ankleX - 114) * 0.35;
    const hipY = 108 - ankleLiftY;

    const fLeg = solveKneeForwardIK(hipX + 2, hipY, fAnkle.ankleX, fAnkle.ankleY, 43, 42, true);
    const bLeg = solveKneeForwardIK(hipX - 2, hipY, bAnkle.ankleX, bAnkle.ankleY, 43, 42, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX + 2, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );

    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bAnkle.ankleX.toFixed(2)}, ${bAnkle.ankleY.toFixed(2)}) rotate(${heelAngle.toFixed(2)})`,
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fAnkle.ankleX.toFixed(2)}, ${fAnkle.ankleY.toFixed(2)}) rotate(${heelAngle.toFixed(2)})`,
    );

    upperRef.current?.setAttribute(
      "transform",
      `translate(${(hipX - 110).toFixed(2)}, ${(-ankleLiftY).toFixed(2)})`,
    );
    ponytailRef.current?.setAttribute(
      "transform",
      `rotate(${(-lift * 4 + sway * 1.5).toFixed(2)} 101 40)`,
    );

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (112 + lift * 4).toFixed(2));
      shadowRef.current.setAttribute("rx", (30 - lift * 6).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - lift * 0.14).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="112"
          cy="198"
          rx="30"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Back leg & shoe (toes pinned on floor) */}
        <path
          ref={backLegRef}
          d="M 108 108 L 111 149 L 102 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(102, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Front leg & shoe (toes pinned on floor) */}
        <path
          ref={frontLegRef}
          d="M 112 108 L 117 149 L 114 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(114, 190)">
          <rect x="-5" y="0" width="18" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="18" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Upper body & arms with hands on hips */}
        <g ref={upperRef}>
          <path
            d="M 108 72 L 117 89 L 113 101"
            fill="none"
            stroke="url(#skinShadowGrad)"
            strokeWidth="6.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="113" cy="101" r="3.4" fill="url(#skinShadowGrad)" />
          <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="101" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z"
            fill="url(#hairGrad)"
          />
          <path
            d="M 111 72 L 101 90 L 109 101"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="109" cy="101" r="3.6" fill="url(#skinGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Jinjit Tinggi • Tahan 1 Detik • Turun Perlahan
      </span>
    </div>
  );
}

// =============================================================================
// 7. ARM CIRCLES & TORSO TWISTS (Un-squashed Head + Articulated Orbiting Arms)
// =============================================================================
export function ArmCirclesTorsoTwistPose({ isPlaying }: { isPlaying: boolean }) {
  const chestRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<SVGCircleElement>(null);
  const rightHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 2.8, (p) => {
    const theta = p * Math.PI * 2;
    const twist = Math.sin(theta); // -1..1 left/right torso twist
    const scaleX = 1 - Math.abs(twist) * 0.14;
    const rot = twist * 6;
    const hipShiftX = twist * 2;
    const hipY = 107 + Math.abs(twist) * 1.2;

    // Grounded legs absorb gentle weight transfer with soft knees
    const lLeg = solveTwoBoneIK(103 + hipShiftX, hipY, 94, 190, 42, 42, true);
    const rLeg = solveTwoBoneIK(117 + hipShiftX, hipY, 126, 190, 42, 42, false);
    leftLegRef.current?.setAttribute(
      "d",
      limbPath(103 + hipShiftX, hipY, lLeg.jx, lLeg.jy, 94, 190),
    );
    rightLegRef.current?.setAttribute(
      "d",
      limbPath(117 + hipShiftX, hipY, rLeg.jx, rLeg.jy, 126, 190),
    );

    // Only ribcage foreshortens; head stays round & rotates softly!
    chestRef.current?.setAttribute(
      "transform",
      `translate(${(110 + hipShiftX).toFixed(2)}, ${hipY.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${scaleX.toFixed(3)}, 1) translate(-110, -106)`,
    );
    headRef.current?.setAttribute(
      "transform",
      `translate(${(110 + hipShiftX + twist * 1.5).toFixed(2)}, ${(hipY - 48).toFixed(2)}) rotate(${(twist * 8).toFixed(2)})`,
    );
    ponytailRef.current?.setAttribute("transform", `rotate(${(-twist * 10).toFixed(2)} 3 -12)`);

    const lShX = 110 + hipShiftX + (99 - 110) * scaleX;
    const rShX = 110 + hipShiftX + (121 - 110) * scaleX;
    const shY = hipY - 35;

    const orbX = Math.cos(theta * 2) * 3.5;
    const orbY = Math.sin(theta * 2) * 5.0;
    const lReach = 45 - twist * 10;
    const rReach = 45 + twist * 10;

    const lArm = solveTwoBoneIKVertical(lShX, shY, lShX - lReach + orbX, shY + orbY, 24, 23, false);
    const rArm = solveTwoBoneIKVertical(rShX, shY, rShX + rReach + orbX, shY + orbY, 24, 23, false);

    leftArmRef.current?.setAttribute("d", limbPath(lShX, shY, lArm.jx, lArm.jy, lArm.ex, lArm.ey));
    rightArmRef.current?.setAttribute("d", limbPath(rShX, shY, rArm.jx, rArm.jy, rArm.ex, rArm.ey));
    leftHandRef.current?.setAttribute("cx", lArm.ex.toFixed(2));
    leftHandRef.current?.setAttribute("cy", lArm.ey.toFixed(2));
    rightHandRef.current?.setAttribute("cx", rArm.ex.toFixed(2));
    rightHandRef.current?.setAttribute("cy", rArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (110 + hipShiftX * 0.6).toFixed(2));
      shadowRef.current.setAttribute("rx", (36 + Math.abs(twist) * 2).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="198"
          rx="36"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />
        <path
          ref={leftLegRef}
          d="M 103 107 L 97 148 L 94 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={rightLegRef}
          d="M 117 107 L 123 148 L 126 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(94, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g transform="translate(126, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <g ref={chestRef}>
          <rect x="106" y="57" width="8" height="11" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
        </g>

        <g ref={headRef} transform="translate(110, 59)">
          <circle cx="0" cy="-11" r="12" fill="url(#skinGrad)" />
          <path d="M -11 -13 C -11 -25, 11 -25, 11 -13 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 3 -23 C 13 -23, 20 -15, 17 -4 C 12 -9, 7 -15, 3 -23 Z"
            fill="url(#hairGrad)"
          />
        </g>

        <path
          ref={leftArmRef}
          d="M 99 72 L 76 72 L 54 72"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={rightArmRef}
          d="M 121 72 L 144 72 L 166 72"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={leftHandRef} cx="54" cy="72" r="3.8" fill="url(#skinGrad)" />
        <circle ref={rightHandRef} cx="166" cy="72" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Rentang Lengan Putar Kecil • Putar Pinggang Kiri Kanan
      </span>
    </div>
  );
}

// =============================================================================
// 8. SHADOW BOXING (Grounded Stance + Knee Flex Weight Shift + Guard/Punch Fists)
// =============================================================================
export function ShadowBoxingPose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontHandRef = useRef<SVGCircleElement>(null);
  const backHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 0.92, (p) => {
    const theta = p * Math.PI * 2;
    const punchL = easeInOutSine(Math.max(0, Math.sin(theta)));
    const punchR = easeInOutSine(Math.max(0, -Math.sin(theta)));
    const drive = punchL - punchR;

    // Weight shifts forward/back & knees absorb bounce; BOTH FEET STAY PLANTED AT y=190!
    const hipX = 110 + drive * 3.5;
    const hipY = 110 + Math.abs(Math.sin(theta)) * 2.5;
    const lean = 4 + Math.abs(drive) * 4;

    const bLeg = solveKneeForwardIK(hipX - 4, hipY, 88, 190, 43, 42, true);
    const fLeg = solveKneeForwardIK(hipX + 4, hipY, 128, 190, 43, 42, true);

    backLegRef.current?.setAttribute("d", limbPath(hipX - 4, hipY, bLeg.jx, bLeg.jy, 88, 190));
    frontLegRef.current?.setAttribute("d", limbPath(hipX + 4, hipY, fLeg.jx, fLeg.jy, 128, 190));

    upperRef.current?.setAttribute(
      "transform",
      `translate(${(hipX - 110).toFixed(2)}, ${(hipY - 108).toFixed(2)}) rotate(${lean.toFixed(2)} 110 108)`,
    );
    ponytailRef.current?.setAttribute("transform", `rotate(${(-drive * 6 - 4).toFixed(2)} 101 40)`);

    const fSh = rotateAround(hipX, hipY, hipX, hipY - 36, lean);
    const bSh = rotateAround(hipX, hipY, hipX - 2, hipY - 36, lean);

    // Punching arm extends toward target while opposite arm guards chin!
    const fTargetX = lerp(124, 168, punchL) + drive * 2;
    const fTargetY = lerp(66, 62, punchL);
    const bTargetX = lerp(122, 164, punchR) + drive * 2;
    const bTargetY = lerp(68, 64, punchR);

    const fArm = solveTwoBoneIKVertical(fSh.x, fSh.y, fTargetX, fTargetY, 24, 24, false);
    const bArm = solveTwoBoneIKVertical(bSh.x, bSh.y, bTargetX, bTargetY, 24, 24, false);

    frontArmRef.current?.setAttribute(
      "d",
      limbPath(fSh.x, fSh.y, fArm.jx, fArm.jy, fArm.ex, fArm.ey),
    );
    backArmRef.current?.setAttribute(
      "d",
      limbPath(bSh.x, bSh.y, bArm.jx, bArm.jy, bArm.ex, bArm.ey),
    );
    frontHandRef.current?.setAttribute("cx", fArm.ex.toFixed(2));
    frontHandRef.current?.setAttribute("cy", fArm.ey.toFixed(2));
    backHandRef.current?.setAttribute("cx", bArm.ex.toFixed(2));
    backHandRef.current?.setAttribute("cy", bArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (108 + drive * 3).toFixed(2));
      shadowRef.current.setAttribute("rx", (38 + Math.abs(drive) * 3).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse
          ref={shadowRef}
          cx="108"
          cy="198"
          rx="38"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Grounded athletic stance legs & shoes */}
        <path
          ref={backLegRef}
          d="M 106 110 L 98 150 L 88 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={frontLegRef}
          d="M 114 110 L 124 150 L 128 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(88, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <g transform="translate(128, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <path
          ref={backArmRef}
          d="M 108 72 L 116 88 L 122 68"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={backHandRef} cx="122" cy="68" r="4" fill="url(#skinShadowGrad)" />

        <g ref={upperRef}>
          <rect x="105" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 101 40 C 90 38, 82 46, 85 58 C 91 53, 96 47, 101 40 Z"
            fill="url(#hairGrad)"
          />
        </g>

        <path
          ref={frontArmRef}
          d="M 110 72 L 118 86 L 124 66"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={frontHandRef} cx="124" cy="66" r="4.2" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-rose-500 tracking-wider uppercase mt-1">
        Tinju Cepat Bergantian • Kuda-Kuda Stabil
      </span>
    </div>
  );
}
