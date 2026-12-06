import React, { useRef } from "react";
import {
  AvatarDefs,
  clamp,
  easeInOutSine,
  easeOrganic,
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
// 1. COBRA STRETCH (Prone chest lift + Sphinx low-impact)
// =============================================================================
export function CobraStretchPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const chestRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backHandRef = useRef<SVGCircleElement>(null);
  const frontHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 4.2, (p, dt) => {
    // Organic lift -> isometric hold with calm breathing -> controlled lower
    const curve = holdCycle(p, 0.34, 0.64, 0.94);
    const breath = Math.sin(p * Math.PI * 4) * (curve > 0.7 ? 1 : 0.35);
    const maxLift = isLowImpact ? 0.56 : 1;
    const amt = clamp(curve * maxLift + breath * 0.025, 0, 1.03);

    const hipX = 136;
    const hipY = 139;
    const rot = amt * 25;

    chestRef.current?.setAttribute("transform", `rotate(${rot.toFixed(2)} ${hipX} ${hipY})`);

    // Compensatory head tilt so gaze stays gently forward, plus gravity ponytail
    const headCompRot = -rot * 0.42 + breath * 1.2;
    headRef.current?.setAttribute(
      "transform",
      `translate(72, 121) rotate(${headCompRot.toFixed(2)})`,
    );
    const hairAngle = stepSpring(hairSpring.current, -rot * 0.55 + breath * 2.5, 90, 11, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 6 -8)`);

    // Compute exact world shoulder coordinates from rotated chest group
    const sh = rotateAround(hipX, hipY, 86, 132, rot);
    const backSh = rotateAround(hipX, hipY, 83, 131, rot);

    if (isLowImpact) {
      // Sphinx pose: elbows planted on mat (y=142.5) directly under shoulders, forearms flat forward
      const elbowX = 84;
      const elbowY = 142.5;
      frontArmRef.current?.setAttribute(
        "d",
        `M ${sh.x.toFixed(2)} ${sh.y.toFixed(2)} L ${elbowX} ${elbowY} L 60 142.5`,
      );
      backArmRef.current?.setAttribute(
        "d",
        `M ${backSh.x.toFixed(2)} ${backSh.y.toFixed(2)} L ${elbowX - 4} ${elbowY} L 56 142.5`,
      );
      frontHandRef.current?.setAttribute("cx", "60");
      frontHandRef.current?.setAttribute("cy", "142.5");
      backHandRef.current?.setAttribute("cx", "56");
      backHandRef.current?.setAttribute("cy", "142.5");
    } else {
      // Full Cobra: palms planted on mat (y=142.5), elbows bend naturally back toward torso
      const palmX = 86;
      const palmY = 142.5;
      const fArm = solveTwoBoneIK(sh.x, sh.y, palmX, palmY, 24, 24, false);
      const bArm = solveTwoBoneIK(backSh.x, backSh.y, palmX - 5, palmY, 24, 24, false);

      frontArmRef.current?.setAttribute("d", limbPath(sh.x, sh.y, fArm.jx, fArm.jy, palmX, palmY));
      backArmRef.current?.setAttribute(
        "d",
        limbPath(backSh.x, backSh.y, bArm.jx, bArm.jy, palmX - 5, palmY),
      );
      frontHandRef.current?.setAttribute("cx", String(palmX));
      frontHandRef.current?.setAttribute("cy", String(palmY));
      backHandRef.current?.setAttribute("cx", String(palmX - 5));
      backHandRef.current?.setAttribute("cy", String(palmY));
    }

    // Shadow shifts smoothly as upper chest lifts off mat onto palms & pelvis
    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (142 + amt * 8).toFixed(2));
      shadowRef.current.setAttribute("rx", (78 - amt * 12).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - amt * 0.14).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 280 180"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <ellipse
          ref={shadowRef}
          cx="142"
          cy="146.5"
          rx="78"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Back leg & shoe resting flat on mat */}
        <path
          d="M 136 138 Q 180 140 226 141"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <g transform="translate(226, 141) rotate(-18)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Front leg & shoe resting flat on mat */}
        <path
          d="M 136 139 Q 180 141 222 142"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <g transform="translate(222, 142) rotate(-18)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Back supporting arm (behind torso) */}
        <path
          ref={backArmRef}
          d="M 83 131 L 85 137 L 81 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={backHandRef} cx="81" cy="142.5" r="3.5" fill="url(#skinShadowGrad)" />

        {/* Hierarchical Chest -> Neck -> Head -> Ponytail */}
        <g ref={chestRef}>
          <path
            d="M 86 132 Q 112 136 136 139"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <path
            d="M 86 132 Q 100 134 114 136"
            fill="none"
            stroke="url(#braGrad)"
            strokeWidth="17"
            strokeLinecap="round"
          />
          <rect
            x="76"
            y="122"
            width="10"
            height="8"
            rx="4"
            transform="rotate(-12 81 126)"
            fill="url(#skinGrad)"
          />
          <g ref={headRef} transform="translate(72, 121)">
            <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
            <path d="M -10 -2 C -10 -12, 10 -12, 10 -2 Z" fill="url(#hairGrad)" />
            <path
              ref={ponytailRef}
              d="M 2 -9 C 12 -11, 18 -5, 16 5 C 11 1, 6 -4, 2 -9 Z"
              fill="url(#hairGrad)"
            />
          </g>
        </g>

        {/* Front supporting arm & hand */}
        <path
          ref={frontArmRef}
          d="M 86 132 L 88 137 L 86 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={frontHandRef} cx="86" cy="142.5" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Sphinx Pose • Tumpuan Siku Lembut"
          : "Tekan Telapak Tangan • Angkat Dada Perlahan"}
      </span>
    </div>
  );
}

// =============================================================================
// 2. CAT-COW STRETCH (Quadruped Spine Arch & Round)
// =============================================================================
export function CatCowPose({ isPlaying }: { isPlaying: boolean }) {
  const spineRef = useRef<SVGPathElement>(null);
  const braRef = useRef<SVGPathElement>(null);
  const headNeckRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 4.2, (p, dt) => {
    // Smooth Cow hold -> Cat hold -> return
    let wave = 0;
    if (p < 0.22) wave = easeOrganic(p / 0.22);
    else if (p < 0.36) wave = 1;
    else if (p < 0.68) wave = 1 - 2 * easeOrganic((p - 0.36) / 0.32);
    else if (p < 0.82) wave = -1;
    else wave = -1 + easeOrganic((p - 0.82) / 0.18);

    const breath = Math.sin(p * Math.PI * 4) * 0.6;
    const bellyY = 104 + wave * 12 + breath;
    const hipY = 105 + wave * 1.5;

    spineRef.current?.setAttribute(
      "d",
      `M 88 103 Q 126 ${bellyY.toFixed(2)} 164 ${hipY.toFixed(2)}`,
    );
    braRef.current?.setAttribute(
      "d",
      `M 88 103 Q 107 ${lerp(103, bellyY, 0.72).toFixed(2)} 126 ${lerp(104, bellyY, 0.96).toFixed(2)}`,
    );

    // Head/neck anchored cleanly at shoulder pivot (88, 103)
    const neckRot = -wave * 15 + breath * 1.2;
    headNeckRef.current?.setAttribute(
      "transform",
      `translate(88, 103) rotate(${neckRot.toFixed(2)})`,
    );

    const hairAngle = stepSpring(hairSpring.current, -neckRot * 0.5, 85, 11, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} -10 -22)`);

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (58 + wave * 4).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.82 + wave * 0.08).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 280 180"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <ellipse
          ref={shadowRef}
          cx="132"
          cy="146.5"
          rx="58"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Back Arm & Back Leg (depth, slight natural joint bend avoids zero-bbox line) */}
        <path
          d="M 83 103 L 82 123 L 83 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="83" cy="142.5" r="3.5" fill="url(#skinShadowGrad)" />
        <path
          d="M 160 105 L 159 141 L 190 142"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="9.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(190, 142) rotate(-65)">
          <rect x="-4" y="-3" width="13" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="13" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Front Arm & Front Leg anchored on mat */}
        <path
          d="M 88 103 L 89.5 123 L 88 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="88" cy="142.5" r="3.8" fill="url(#skinGrad)" />
        <path
          d="M 164 105 L 164 141 L 194 142"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(194, 142) rotate(-65)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Flexible Spine */}
        <path
          ref={spineRef}
          d="M 88 103 Q 126 104 164 105"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={braRef}
          d="M 88 103 Q 107 103 126 104"
          fill="none"
          stroke="url(#braGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Hierarchical Neck -> Head -> Ponytail pivoted at shoulder (88, 103) */}
        <g ref={headNeckRef} transform="translate(88, 103)">
          <path
            d="M -2 -1 L -12 -13"
            stroke="url(#skinGrad)"
            strokeWidth="8.5"
            strokeLinecap="round"
          />
          <circle cx="-14" cy="-16" r="11" fill="url(#skinGrad)" />
          <path d="M -24 -18 C -24 -28, -4 -28, -4 -18 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M -12 -25 C -2 -27, 4 -21, 2 -11 C -3 -15, -8 -20, -12 -25 Z"
            fill="url(#hairGrad)"
          />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas Lengkung Bawah • Buang Napas Lengkung Atas
      </span>
    </div>
  );
}

// =============================================================================
// 3. CHILD'S POSE (Anchored Knees, Forehead, & Palms on Mat + Ribcage Breath)
// =============================================================================
export function ChildsPose({ isPlaying }: { isPlaying: boolean }) {
  const ribcageRef = useRef<SVGPathElement>(null);
  const braRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 4.4, (p) => {
    // Calm breathing expansion upward ONLY on ribcage/upper back
    const breath = easeInOutSine(0.5 - 0.5 * Math.cos(p * Math.PI * 2));
    const lift = breath * 4.5;

    ribcageRef.current?.setAttribute("d", `M 164 129 Q 134 ${(116 - lift).toFixed(2)} 109 134`);
    braRef.current?.setAttribute(
      "d",
      `M 134 ${(121 - lift * 0.78).toFixed(2)} Q 121 ${(124 - lift * 0.45).toFixed(2)} 109 134`,
    );
    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (74 + breath * 3).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.85 + breath * 0.1).toFixed(2));
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 280 180"
        preserveAspectRatio="xMidYMid meet"
        className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <ellipse
          ref={shadowRef}
          cx="122"
          cy="146.5"
          rx="74"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Back arm stretched flat on mat */}
        <path
          d="M 109 133 L 70 142 L 42 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="42" cy="142.5" r="3.5" fill="url(#skinShadowGrad)" />

        {/* Folded legs sitting on heels, shins & toes flat on mat */}
        <path
          d="M 162 128 L 191 141 L 154 141"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 164 129 L 194 141 L 157 141"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Breathing ribcage/torso anchored at pelvis (164,129) and shoulder (109,134) */}
        <path
          ref={ribcageRef}
          d="M 164 129 Q 134 116 109 134"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={braRef}
          d="M 134 121 Q 121 124 109 134"
          fill="none"
          stroke="url(#braGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />

        {/* Front arm & palm resting completely flat on mat */}
        <path
          d="M 109 134 L 73 142.5 L 46 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="142.5" r="3.8" fill="url(#skinGrad)" />

        {/* Head with forehead resting directly on mat */}
        <circle cx="94" cy="135.5" r="10.5" fill="url(#skinGrad)" />
        <path d="M 85 131 C 87 121, 105 123, 104 135 Z" fill="url(#hairGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Dahi di Matras • Luruskan Tangan & Bernapas Tenang
      </span>
    </div>
  );
}

// =============================================================================
// 4. QUAD STRETCH (Grounded Support Leg w/ Soft Knee + Held Back Leg + Balance Arm)
// =============================================================================
export function QuadStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const supportLegRef = useRef<SVGPathElement>(null);
  const bentLegRef = useRef<SVGPathElement>(null);
  const bentShoeRef = useRef<SVGGElement>(null);
  const torsoGroupRef = useRef<SVGGElement>(null);
  const headGroupRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const holdArmRef = useRef<SVGPathElement>(null);
  const holdHandRef = useRef<SVGCircleElement>(null);
  const balanceArmRef = useRef<SVGPathElement>(null);
  const balanceHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 3.8, (p, dt) => {
    // Smooth entry -> hold stretch with micro breathing & balance -> controlled release -> gentle re-pull
    const pull = holdCycle(p, 0.25, 0.7, 0.94);
    const breath = Math.sin(p * Math.PI * 2);
    const microBalance = Math.sin(p * Math.PI * 4) * 0.6;

    // Standing foot stays 100% locked on floor shadow at (112, 190)!
    const standAnkleX = 112;
    const standAnkleY = 190;

    // Slight natural hip dip & counterbalance shift as knee softly flexes
    const hipX = 110 + pull * 1.6 + microBalance * 0.4;
    const hipY = 109 + pull * 1.4 + breath * 0.5;

    // Support leg with natural slight knee flexion (knee slightly forward +x)
    const standLeg = solveKneeForwardIK(hipX + 1.5, hipY, standAnkleX, standAnkleY, 43, 42, true);
    supportLegRef.current?.setAttribute(
      "d",
      limbPath(hipX + 1.5, hipY, standLeg.jx, standLeg.jy, standAnkleX, standAnkleY),
    );

    // Upright chest with subtle natural counterbalance lean (-2.5 deg)
    const torsoRot = -pull * 2.5 + microBalance * 0.5;
    torsoGroupRef.current?.setAttribute(
      "transform",
      `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${torsoRot.toFixed(2)})`,
    );

    // Subtle chest breathing on head + spring ponytail
    headGroupRef.current?.setAttribute(
      "transform",
      `translate(0, ${(-breath * 0.5).toFixed(2)}) rotate(${(-torsoRot * 0.6).toFixed(2)} 0 -51)`,
    );
    const hairAngle = stepSpring(hairSpring.current, -torsoRot * 1.4 + breath * 2.5, 80, 10, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} -9 -67)`);

    // Active stretched leg: knee bends behind/slightly down, heel pulled toward glutes
    const targetAnkleX = lerp(90, 82, pull) + microBalance * 0.3;
    const targetAnkleY = lerp(136, 114, pull) + breath * 0.4;
    const bentLeg = solveTwoBoneIKVertical(
      hipX - 2,
      hipY,
      targetAnkleX,
      targetAnkleY,
      43,
      42,
      false,
    );
    bentLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY, bentLeg.jx, bentLeg.jy, bentLeg.ex, bentLeg.ey),
    );

    // Align shoe angle naturally with shin vector
    const shinAngle =
      (Math.atan2(bentLeg.ey - bentLeg.jy, bentLeg.ex - bentLeg.jx) * 180) / Math.PI;
    bentShoeRef.current?.setAttribute(
      "transform",
      `translate(${bentLeg.ex.toFixed(2)}, ${bentLeg.ey.toFixed(2)}) rotate(${(shinAngle + 15).toFixed(2)})`,
    );

    // Compute exact world shoulder coordinates from torsoGroupRef (shoulder at local (-2, -37))
    const backSh = rotateAround(hipX, hipY, hipX - 2, hipY - 37, torsoRot);
    const frontSh = rotateAround(hipX, hipY, hipX + 3, hipY - 37, torsoRot);

    // Holding arm reaches back from shoulder to grasp the active ankle
    const holdArm = solveTwoBoneIK(backSh.x, backSh.y, bentLeg.ex, bentLeg.ey, 25, 25, true);
    holdArmRef.current?.setAttribute(
      "d",
      limbPath(backSh.x, backSh.y, holdArm.jx, holdArm.jy, holdArm.ex, holdArm.ey),
    );
    holdHandRef.current?.setAttribute("cx", holdArm.ex.toFixed(2));
    holdHandRef.current?.setAttribute("cy", holdArm.ey.toFixed(2));

    // Counterbalance arm extends forward/slightly down with subtle micro-adjustment
    const balTargetX = lerp(124, 134, pull) + microBalance * 1.2;
    const balTargetY = lerp(102, 86, pull) - breath * 1.2;
    const balArm = solveTwoBoneIKVertical(
      frontSh.x,
      frontSh.y,
      balTargetX,
      balTargetY,
      24,
      23,
      false,
    );
    balanceArmRef.current?.setAttribute(
      "d",
      limbPath(frontSh.x, frontSh.y, balArm.jx, balArm.jy, balArm.ex, balArm.ey),
    );
    balanceHandRef.current?.setAttribute("cx", balArm.ex.toFixed(2));
    balanceHandRef.current?.setAttribute("cy", balArm.ey.toFixed(2));

    // Floor shadow reacts subtly to weight shift and breathing
    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (28 + pull * 2 - breath * 0.8).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.86 + pull * 0.08).toFixed(2));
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
          rx="28"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Active bent leg (behind support leg, darker leggings for clear depth) */}
        <path
          ref={bentLegRef}
          d="M 108 109 L 112 149 L 86 122"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={bentShoeRef} transform="translate(86, 122) rotate(-115)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Holding arm & hand (reaches back to ankle) */}
        <path
          ref={holdArmRef}
          d="M 108 72 L 96 96 L 86 122"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={holdHandRef} cx="86" cy="122" r="3.8" fill="url(#skinShadowGrad)" />

        {/* Grounded support leg (soft natural knee flexion, sole fixed at floor y=196.5) */}
        <path
          ref={supportLegRef}
          d="M 111.5 109 L 115 149 L 112 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(112, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Hierarchical Torso -> Neck -> Head -> Ponytail pivoted at hip */}
        <g ref={torsoGroupRef} transform="translate(110, 109)">
          <rect x="-9" y="-42" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="-9" y="-41" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="-9" y="-10" width="18" height="5" rx="2.5" fill="#FB7185" />
          <g ref={headGroupRef}>
            <rect x="-4" y="-52" width="8" height="12" rx="4" fill="url(#skinGrad)" />
            <circle cx="1" cy="-61" r="12" fill="url(#skinGrad)" />
            <path d="M -10 -63 C -10 -75, 12 -75, 12 -63 Z" fill="url(#hairGrad)" />
            <path
              ref={ponytailRef}
              d="M -9 -69 C -20 -71, -28 -63, -25 -51 C -19 -56, -14 -62, -9 -69 Z"
              fill="url(#hairGrad)"
            />
          </g>
        </g>

        {/* Counterbalance arm & hand */}
        <path
          ref={balanceArmRef}
          d="M 113 72 L 122 86 L 130 92"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={balanceHandRef} cx="130" cy="92" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Tumit ke Pinggul • Dada Tetap Tegak
      </span>
    </div>
  );
}

// =============================================================================
// 5. HAMSTRING STANDING STRETCH (Front Heel Planted, Hip Shift Back, Flat-Back Hinge)
// =============================================================================
export function HamstringStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backHandRef = useRef<SVGCircleElement>(null);
  const frontHandRef = useRef<SVGCircleElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 4.0, (p, dt) => {
    const hinge = holdCycle(p, 0.28, 0.68, 0.94);
    const breath = Math.sin(p * Math.PI * 4) * 0.6;
    const angle = hinge * 36 + breath * 0.8;

    // Weight shifts slightly back onto supporting heel as torso hinges forward
    const hipX = lerp(106, 98, hinge);
    const hipY = lerp(109, 113, hinge) + breath * 0.35;

    // Back supporting leg bends slightly to bear weight, foot fixed at (92, 190)
    const bLeg = solveKneeForwardIK(hipX - 2, hipY, 92, 190, 43, 42, true);
    backLegRef.current?.setAttribute("d", limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, 92, 190));

    // Front stretched leg stays long with gentle micro-softness, heel fixed at (138, 190)
    const fLeg = solveKneeForwardIK(hipX + 2, hipY, 138, 190, 45, 44, true);
    frontLegRef.current?.setAttribute("d", limbPath(hipX + 2, hipY, fLeg.jx, fLeg.jy, 138, 190));

    upperRef.current?.setAttribute(
      "transform",
      `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${angle.toFixed(2)})`,
    );

    const hairAngle = stepSpring(hairSpring.current, -angle * 0.65, 80, 10, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} -9 -67)`);

    // Compute exact world shoulder coordinates from hinged torso (local (0, -37))
    const sh = rotateAround(hipX, hipY, hipX, hipY - 37, angle);
    const backSh = rotateAround(hipX, hipY, hipX - 2, hipY - 37, angle);

    // Arms reach cleanly toward front knee/shin (x=126..132, y=136..142) in world space
    const handX = lerp(110, 128, hinge);
    const handY = lerp(112, 138, hinge) + breath * 0.5;
    const fArm = solveTwoBoneIKVertical(sh.x, sh.y, handX, handY, 25, 24, false);
    const bArm = solveTwoBoneIKVertical(backSh.x, backSh.y, handX - 4, handY - 1, 25, 24, false);

    frontArmRef.current?.setAttribute(
      "d",
      limbPath(sh.x, sh.y, fArm.jx, fArm.jy, fArm.ex, fArm.ey),
    );
    backArmRef.current?.setAttribute(
      "d",
      limbPath(backSh.x, backSh.y, bArm.jx, bArm.jy, bArm.ex, bArm.ey),
    );
    frontHandRef.current?.setAttribute("cx", fArm.ex.toFixed(2));
    frontHandRef.current?.setAttribute("cy", fArm.ey.toFixed(2));
    backHandRef.current?.setAttribute("cx", bArm.ex.toFixed(2));
    backHandRef.current?.setAttribute("cy", bArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (114 - hinge * 4).toFixed(2));
      shadowRef.current.setAttribute("rx", (36 + hinge * 4).toFixed(2));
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
          cx="114"
          cy="198"
          rx="36"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Back supporting leg & planted shoe */}
        <path
          ref={backLegRef}
          d="M 104 109 L 106 149 L 92 190"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(92, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Back reaching arm & hand */}
        <path
          ref={backArmRef}
          d="M 104 72 L 106 92 L 106 112"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="6.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={backHandRef} cx="106" cy="112" r="3.5" fill="url(#skinShadowGrad)" />

        {/* Front straight leg with heel planted & toes lifted */}
        <path
          ref={frontLegRef}
          d="M 108 109 L 125 149 L 138 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(138, 190) rotate(-22)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Hinged Torso -> Neck -> Head -> Ponytail pivoted at hip */}
        <g ref={upperRef} transform="translate(106, 109)">
          <rect x="-9" y="-42" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="-9" y="-41" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="-9" y="-10" width="18" height="5" rx="2.5" fill="#FB7185" />
          <rect x="-4" y="-52" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <circle cx="0" cy="-61" r="12" fill="url(#skinGrad)" />
          <path d="M -11 -63 C -11 -75, 11 -75, 11 -63 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M -9 -69 C -20 -71, -28 -63, -25 -51 C -19 -56, -14 -62, -9 -69 Z"
            fill="url(#hairGrad)"
          />
        </g>

        {/* Front reaching arm & hand */}
        <path
          ref={frontArmRef}
          d="M 106 72 L 108 92 L 110 112"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={frontHandRef} cx="110" cy="112" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tumit Depan Menapak • Condongkan Dada Lurus
      </span>
    </div>
  );
}

// =============================================================================
// 6. PEREGANGAN LEHER & BAHU (Hierarchical Neck Tilt + Shoulder Rolls)
// =============================================================================
export function NeckShoulderStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const neckHeadRef = useRef<SVGGElement>(null);
  const ponytailRef = useRef<SVGPathElement>(null);
  const chestRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGGElement>(null);
  const rightArmRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const hairSpring = useRef({ value: 0, velocity: 0 });

  usePhaseAnimation(isPlaying, 5.2, (p, dt) => {
    // 0..0.30 tilt right + hold, 0.30..0.60 tilt left + hold, 0.60..1.00 smooth shoulder rolls
    let headRot = 0;
    let shX = 0;
    let shY = 0;

    if (p < 0.12) {
      headRot = easeOrganic(p / 0.12) * 18;
    } else if (p < 0.24) {
      headRot = 18;
    } else if (p < 0.42) {
      headRot = lerp(18, -18, easeOrganic((p - 0.24) / 0.18));
    } else if (p < 0.54) {
      headRot = -18;
    } else if (p < 0.64) {
      headRot = lerp(-18, 0, easeOrganic((p - 0.54) / 0.1));
    } else {
      const u = (p - 0.64) / 0.36;
      const fade =
        Math.sin(Math.min(1, u * 5) * Math.PI * 0.5) *
        Math.sin(Math.min(1, (1 - u) * 5) * Math.PI * 0.5);
      const orb = u * Math.PI * 2;
      shX = Math.sin(orb) * 2.2 * fade;
      shY = (Math.cos(orb) - 1) * 3.0 * fade;
    }

    const breath = Math.sin(p * Math.PI * 2);
    const chestScale = 1 + breath * 0.018;

    neckHeadRef.current?.setAttribute(
      "transform",
      `translate(110, 66) rotate(${headRot.toFixed(2)})`,
    );

    const hairAngle = stepSpring(hairSpring.current, -headRot * 0.45 + shX * 1.2, 85, 10, dt);
    ponytailRef.current?.setAttribute("transform", `rotate(${hairAngle.toFixed(2)} 3 -30)`);

    chestRef.current?.setAttribute(
      "transform",
      `translate(110, 88) scale(${chestScale.toFixed(3)}, ${(1 + breath * 0.01).toFixed(3)}) translate(-110, -88)`,
    );

    leftArmRef.current?.setAttribute(
      "transform",
      `translate(${(99 - shX).toFixed(2)}, ${(71 + shY).toFixed(2)}) rotate(${(shX * 2.5).toFixed(2)})`,
    );
    rightArmRef.current?.setAttribute(
      "transform",
      `translate(${(121 + shX).toFixed(2)}, ${(71 + shY).toFixed(2)}) rotate(${(-shX * 2.5).toFixed(2)})`,
    );

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (30 + breath * 1).toFixed(2));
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
          rx="30"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Grounded legs with natural subtle knee articulation */}
        <path
          d="M 103 106 L 101 148 L 100 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 117 106 L 119 148 L 120 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(100, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g transform="translate(120, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Torso */}
        <g ref={chestRef}>
          <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />
        </g>

        {/* Hierarchical Left & Right Shoulder -> Arm -> Hand */}
        <g ref={leftArmRef} transform="translate(99, 71)">
          <circle cx="0" cy="0" r="4" fill="url(#skinGrad)" />
          <path
            d="M 0 0 L -5 23 L -4 43"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="-4" cy="43" r="3.8" fill="url(#skinGrad)" />
        </g>
        <g ref={rightArmRef} transform="translate(121, 71)">
          <circle cx="0" cy="0" r="4" fill="url(#skinGrad)" />
          <path
            d="M 0 0 L 5 23 L 4 43"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4" cy="43" r="3.8" fill="url(#skinGrad)" />
        </g>

        {/* Hierarchical Neck -> Head -> Ponytail pivoted at collarbone (110, 66) */}
        <g ref={neckHeadRef} transform="translate(110, 66)">
          <rect x="-4" y="-10" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <circle cx="0" cy="-18" r="12" fill="url(#skinGrad)" />
          <path d="M -11 -20 C -11 -32, 11 -32, 11 -20 Z" fill="url(#hairGrad)" />
          <path
            ref={ponytailRef}
            d="M 3 -30 C 13 -30, 20 -22, 17 -11 C 12 -16, 7 -22, 3 -30 Z"
            fill="url(#hairGrad)"
          />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Miringkan Kepala Perlahan • Putar Bahu Rileks
      </span>
    </div>
  );
}

// =============================================================================
// 7. PERNAPASAN DIAFRAGMA DALAM (Seated Cross-Legged, 4s Inhale / 6s Exhale)
// =============================================================================
export function DiaphragmaticBreathingPose({ isPlaying }: { isPlaying: boolean }) {
  const auraRef = useRef<SVGCircleElement>(null);
  const chestRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<SVGCircleElement>(null);
  const rightHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 6.0, (p) => {
    // 0..0.40 smooth inhale, 0.40..0.48 brief hold, 0.48..1.00 slow controlled exhale
    let inhale = 0;
    if (p < 0.4) inhale = easeOrganic(p / 0.4);
    else if (p < 0.48) inhale = 1;
    else inhale = 1 - easeInOutSine((p - 0.48) / 0.52);

    auraRef.current?.setAttribute("r", (50 + inhale * 18).toFixed(2));
    auraRef.current?.setAttribute("opacity", (0.2 + inhale * 0.24).toFixed(2));

    // Scale chest cleanly around seated pelvis base (110, 144) so pelvis stays grounded!
    const sx = 1 + inhale * 0.045;
    const sy = 1 + inhale * 0.03;
    chestRef.current?.setAttribute(
      "transform",
      `translate(110, 144) scale(${sx.toFixed(3)}, ${sy.toFixed(3)}) translate(-110, -144)`,
    );

    // Compute world shoulder coordinates from scaled torso
    const lShX = 110 + (99 - 110) * sx;
    const lShY = 144 + (104 - 144) * sy;
    const rShX = 110 + (121 - 110) * sx;
    const rShY = 144 + (104 - 144) * sy;

    // Left hand rests gently on chest; right hand rises smoothly with belly breath
    const chestHandX = 107;
    const chestHandY = 115 - inhale * 1.8;
    const bellyHandX = 111;
    const bellyHandY = 130 - inhale * 3.5;

    const lArm = solveTwoBoneIK(lShX, lShY, chestHandX, chestHandY, 15, 16, true);
    const rArm = solveTwoBoneIK(rShX, rShY, bellyHandX, bellyHandY, 17, 17, false);

    leftArmRef.current?.setAttribute("d", limbPath(lShX, lShY, lArm.jx, lArm.jy, lArm.ex, lArm.ey));
    rightArmRef.current?.setAttribute(
      "d",
      limbPath(rShX, rShY, rArm.jx, rArm.jy, rArm.ex, rArm.ey),
    );
    leftHandRef.current?.setAttribute("cx", lArm.ex.toFixed(2));
    leftHandRef.current?.setAttribute("cy", lArm.ey.toFixed(2));
    rightHandRef.current?.setAttribute("cx", rArm.ex.toFixed(2));
    rightHandRef.current?.setAttribute("cy", rArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (48 + inhale * 2.5).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.86 + inhale * 0.08).toFixed(2));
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
        <circle ref={auraRef} cx="110" cy="116" r="50" fill="#34D399" opacity="0.2" />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="176"
          rx="48"
          ry="7"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Cross-legged seated base firmly anchored on floor shadow */}
        <path
          d="M 102 146 Q 74 150 74 166 Q 92 173 110 169"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M 118 146 Q 146 150 146 166 Q 128 173 110 169"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11"
          strokeLinecap="round"
        />

        <g ref={chestRef}>
          <rect x="106" y="88" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="99" y="98" width="22" height="48" rx="9" fill="url(#skinGrad)" />
          <rect x="99" y="99" width="22" height="24" rx="7" fill="url(#braGrad)" />
          <rect x="99" y="139" width="22" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="79" r="12" fill="url(#skinGrad)" />
          <path d="M 99 77 C 99 65, 121 65, 121 77 Z" fill="url(#hairGrad)" />
          <path d="M 113 67 C 123 67, 130 75, 127 86 Z" fill="url(#hairGrad)" />
        </g>

        {/* Hierarchical arms connected to moving shoulders */}
        <path
          ref={leftArmRef}
          d="M 99 104 L 90 116 L 107 115"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={leftHandRef} cx="107" cy="115" r="3.6" fill="url(#skinGrad)" />
        <path
          ref={rightArmRef}
          d="M 121 104 L 128 122 L 111 130"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={rightHandRef} cx="111" cy="130" r="3.6" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas 4 Detik • Hembuskan Perlahan 6 Detik
      </span>
    </div>
  );
}

// =============================================================================
// 8. PENDINGINAN & TARIK NAPAS (Grounded Feet + Deep Breath Arm Sweep)
// =============================================================================
export function CoolingBreathingPose({ isPlaying }: { isPlaying: boolean }) {
  const auraRef = useRef<SVGCircleElement>(null);
  const leftLegRef = useRef<SVGPathElement>(null);
  const rightLegRef = useRef<SVGPathElement>(null);
  const upperBodyRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const leftHandRef = useRef<SVGCircleElement>(null);
  const rightHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 4.8, (p) => {
    // 0..0.42 inhale & raise arms, 0.42..0.52 peak hold, 0.52..0.96 slow exhale
    let breath = 0;
    if (p < 0.42) breath = easeOrganic(p / 0.42);
    else if (p < 0.52) breath = 1;
    else if (p < 0.96) breath = 1 - easeInOutSine((p - 0.52) / 0.44);

    auraRef.current?.setAttribute("r", (48 + breath * 20).toFixed(2));
    auraRef.current?.setAttribute("opacity", (0.2 + breath * 0.24).toFixed(2));

    // Feet stay 100% locked at (96, 190) and (124, 190); knees gently extend on inhale
    const hipY = 107.5 - breath * 1.5;
    const lLeg = solveTwoBoneIK(103, hipY, 96, 190, 42, 42, true);
    const rLeg = solveTwoBoneIK(117, hipY, 124, 190, 42, 42, false);
    leftLegRef.current?.setAttribute("d", limbPath(103, hipY, lLeg.jx, lLeg.jy, 96, 190));
    rightLegRef.current?.setAttribute("d", limbPath(117, hipY, rLeg.jx, rLeg.jy, 124, 190));

    // Upper body lifts gently from hip pivot (110, hipY) & chest expands
    const chestScale = 1 + breath * 0.025;
    upperBodyRef.current?.setAttribute(
      "transform",
      `translate(0, ${(hipY - 106).toFixed(2)}) translate(110, 88) scale(${chestScale.toFixed(3)}, 1) translate(-110, -88)`,
    );

    const lShX = 110 + (99 - 110) * chestScale;
    const rShX = 110 + (121 - 110) * chestScale;
    const shY = 71 + (hipY - 106);

    const angle = (12 + breath * 156) * (Math.PI / 180);
    const r = 44;
    const lHandX = lShX - r * Math.sin(angle);
    const lHandY = shY + r * Math.cos(angle);
    const rHandX = rShX + r * Math.sin(angle);
    const rHandY = shY + r * Math.cos(angle);

    const lArm = solveTwoBoneIK(lShX, shY, lHandX, lHandY, 25, 24, true);
    const rArm = solveTwoBoneIK(rShX, shY, rHandX, rHandY, 25, 24, false);

    leftArmRef.current?.setAttribute("d", limbPath(lShX, shY, lArm.jx, lArm.jy, lArm.ex, lArm.ey));
    rightArmRef.current?.setAttribute("d", limbPath(rShX, shY, rArm.jx, rArm.jy, rArm.ex, rArm.ey));
    leftHandRef.current?.setAttribute("cx", lArm.ex.toFixed(2));
    leftHandRef.current?.setAttribute("cy", lArm.ey.toFixed(2));
    rightHandRef.current?.setAttribute("cx", rArm.ex.toFixed(2));
    rightHandRef.current?.setAttribute("cy", rArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (34 - breath * 2).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - breath * 0.08).toFixed(2));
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
        <circle ref={auraRef} cx="110" cy="104" r="48" fill="#34D399" opacity="0.2" />
        <ellipse
          ref={shadowRef}
          cx="110"
          cy="198"
          rx="34"
          ry="6"
          fill="url(#floorShadowGrad)"
          opacity="0.88"
        />

        {/* Grounded legs & shoes (never lift off floor) */}
        <path
          ref={leftLegRef}
          d="M 103 107.5 L 98 148 L 96 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          ref={rightLegRef}
          d="M 117 107.5 L 122 148 L 124 190"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(96, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g transform="translate(124, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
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
          d="M 99 71 L 94 94 L 90 113"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={leftHandRef} cx="90" cy="113" r="3.8" fill="url(#skinGrad)" />
        <path
          ref={rightArmRef}
          d="M 121 71 L 126 94 L 130 113"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={rightHandRef} cx="130" cy="113" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas Rentang Tangan ke Atas • Hembuskan Rileks
      </span>
    </div>
  );
}
