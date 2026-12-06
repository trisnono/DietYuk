import React, { useRef } from "react";
import {
  AvatarDefs,
  easeInOutSine,
  easeOrganic,
  forwardPoint,
  holdCycle,
  lerp,
  limbPath,
  rotateAround,
  solveTwoBoneIK,
  solveTwoBoneIKVertical,
  usePhaseAnimation,
} from "./poseUtils";

// =============================================================================
// 1. PLANK HOLD & PLANK HIP DIPS (Anchored Forearms + Anchored Toes/Knees)
// =============================================================================
export function PlankPose({
  isPlaying,
  isDips,
  isLowImpact,
}: {
  isPlaying: boolean;
  isDips?: boolean;
  isLowImpact?: boolean;
}) {
  const torsoSkinRef = useRef<SVGPathElement>(null);
  const torsoBraRef = useRef<SVGPathElement>(null);
  const pelvisRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const breathLineRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const dipArcDotRef = useRef<SVGCircleElement>(null);

  usePhaseAnimation(isPlaying, isDips ? 2.8 : 3.2, (p) => {
    const theta = p * Math.PI * 2;
    if (isDips) {
      // 3/4 diagonal plank: hip rolls cleanly side-to-side (far/left <-> center <-> near/right)
      const raw = Math.sin(theta);
      const dip = Math.sign(raw) * easeOrganic(Math.abs(raw));

      // Center plank hip is (152, 107).
      // Dip < 0 rolls toward FAR mat edge (146, 118); dip > 0 rolls toward NEAR mat edge (161, 128).
      const hipX = 152 + (dip >= 0 ? dip * 9 : dip * 6);
      const hipY = 107 + (dip >= 0 ? dip * 21 : -dip * 11);
      const twistRot = 9 + dip * 24;

      torsoSkinRef.current?.setAttribute(
        "d",
        `M 88 100 Q 120 ${(103 + (hipY - 107) * 0.52).toFixed(2)} ${hipX.toFixed(2)} ${hipY.toFixed(2)}`,
      );
      torsoBraRef.current?.setAttribute(
        "d",
        `M 88 100 Q 103 ${(101.5 + (hipY - 107) * 0.25).toFixed(2)} 118 ${(103.5 + (hipY - 107) * 0.42).toFixed(2)}`,
      );
      pelvisRef.current?.setAttribute(
        "transform",
        `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${twistRot.toFixed(2)})`,
      );

      // Far leg anchored at far toes (210, 125); near leg anchored at near toes (226, 138)
      const fHipX = hipX + (dip >= 0 ? 3 : -1);
      const fHipY = hipY + (dip >= 0 ? 3 : 1);
      const bHipX = hipX - (dip >= 0 ? 2 : 4);
      const bHipY = hipY - (dip >= 0 ? 3 : 1);

      backLegRef.current?.setAttribute(
        "d",
        `M ${bHipX.toFixed(2)} ${bHipY.toFixed(2)} Q 180 ${(lerp(116, bHipY, 0.45) + 4).toFixed(2)} 210 125`,
      );
      frontLegRef.current?.setAttribute(
        "d",
        `M ${fHipX.toFixed(2)} ${fHipY.toFixed(2)} Q 192 ${(lerp(122, fHipY, 0.45) + 6).toFixed(2)} 226 138`,
      );

      headRef.current?.setAttribute(
        "transform",
        `translate(69, ${(86 + Math.abs(dip) * 0.8).toFixed(2)}) rotate(${(dip * 2).toFixed(2)})`,
      );
      if (dipArcDotRef.current) {
        dipArcDotRef.current.setAttribute("cx", hipX.toFixed(2));
        dipArcDotRef.current.setAttribute("cy", (hipY + 12).toFixed(2));
      }
      if (shadowRef.current) {
        shadowRef.current.setAttribute("cx", (148 + dip * 8).toFixed(2));
        shadowRef.current.setAttribute("cy", (134 + dip * 5).toFixed(2));
        shadowRef.current.setAttribute("rx", (72 + Math.abs(dip) * 6).toFixed(2));
        shadowRef.current.setAttribute("opacity", (0.78 + Math.abs(dip) * 0.16).toFixed(2));
      }
    } else {
      // Plank Hold: Forearms, shoulders & toes/knees stay locked; subtle core-brace ribcage breath
      const brace = Math.sin(theta);
      const midLift = brace * 1.3;
      const hipY = isLowImpact ? 121 : 119;

      torsoSkinRef.current?.setAttribute(
        "d",
        `M 76 110 Q 109 ${(114 - midLift).toFixed(2)} 142 ${hipY}`,
      );
      torsoBraRef.current?.setAttribute(
        "d",
        `M 76 110 Q 93 ${(112 - midLift * 0.6).toFixed(2)} 110 ${(114.5 - midLift * 0.9).toFixed(2)}`,
      );
      headRef.current?.setAttribute("transform", `translate(66, ${(95 - brace * 0.4).toFixed(2)})`);
      if (breathLineRef.current) {
        breathLineRef.current.setAttribute(
          "d",
          `M 116 ${(127 - midLift).toFixed(2)} Q 130 ${(131 - midLift).toFixed(2)} 144 ${(127 - midLift * 0.5).toFixed(2)}`,
        );
        breathLineRef.current.setAttribute(
          "opacity",
          (0.35 + 0.35 * (0.5 + 0.5 * brace)).toFixed(2),
        );
      }
      if (shadowRef.current) {
        shadowRef.current.setAttribute("rx", (76 + brace * 2).toFixed(2));
      }
    }
  });

  if (isDips) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
        <svg
          viewBox="0 0 280 180"
          preserveAspectRatio="xMidYMid meet"
          className="w-full flex-1 min-h-0 max-h-52 sm:max-h-60 filter drop-shadow-xs"
        >
          <AvatarDefs />
          {/* 3/4 Perspective Exercise Mat so Left (Far) vs Right (Near) Hip Dip is unmistakable */}
          <path
            d="M 28 148 L 62 115 Q 66 111 72 111 L 228 111 Q 234 111 236 116 L 252 148 Z"
            fill="#C7D2FE"
            opacity="0.52"
          />
          <rect x="26" y="146" width="228" height="8" rx="4" fill="url(#matGrad)" opacity="0.92" />

          {/* Reactive shadow following lateral hip swing across mat */}
          <ellipse
            ref={shadowRef}
            cx="148"
            cy="134"
            rx="72"
            ry="6"
            fill="url(#matShadowGrad)"
            opacity="0.82"
          />

          {/* Subtle curved rainbow guide showing lateral left <-> right hip dip arc */}
          <path
            d="M 144 128 Q 152 112 162 138"
            fill="none"
            stroke="#6366F1"
            strokeWidth="1.8"
            strokeDasharray="3 3"
            opacity="0.45"
          />
          <circle ref={dipArcDotRef} cx="152" cy="119" r="2.6" fill="#6366F1" opacity="0.65" />

          {/* Far Forearm (Left) Anchored on Far Side of Mat */}
          <path
            d="M 80 96 L 76 127 L 100 130"
            fill="none"
            stroke="url(#skinShadowGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="100" cy="130" r="3.4" fill="url(#skinShadowGrad)" />

          {/* Back Leg (Left) & Shoe Anchored at Far Toes */}
          <path
            ref={backLegRef}
            d="M 150 105 Q 180 116 210 125"
            fill="none"
            stroke="url(#leggingsBackGrad)"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <g transform="translate(210, 125) rotate(-65)">
            <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
            <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
          </g>

          {/* Torso & Sports Bra */}
          <path
            ref={torsoSkinRef}
            d="M 88 100 Q 120 103 152 107"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            ref={torsoBraRef}
            d="M 88 100 Q 103 101.5 118 103.5"
            fill="none"
            stroke="url(#braGrad)"
            strokeWidth="18"
            strokeLinecap="round"
          />

          {/* Rotating Pelvis / Waistband & Shorts Cap (no flat gap seam) */}
          <g ref={pelvisRef} transform="translate(152, 107) rotate(9)">
            <ellipse cx="3" cy="0" rx="8" ry="10.5" fill="url(#leggingsGrad)" />
            <rect x="-4" y="-9.5" width="7" height="19" rx="3.5" fill="#FB7185" />
          </g>

          {/* Front Leg (Right) & Shoe Anchored at Near Toes */}
          <path
            ref={frontLegRef}
            d="M 152 108 Q 190 122 226 138"
            fill="none"
            stroke="url(#leggingsGrad)"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <g transform="translate(226, 138) rotate(-65)">
            <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
            <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
          </g>

          {/* Near Forearm (Right) Anchored on Near Side of Mat */}
          <path
            d="M 94 103 L 96 140 L 122 142"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="122" cy="142" r="3.6" fill="url(#skinGrad)" />

          {/* Head & Ponytail */}
          <g ref={headRef} transform="translate(69, 86)">
            <circle cx="0" cy="0" r="10.5" fill="url(#skinGrad)" />
            <path d="M -9.5 -2 C -9.5 -11.5, 9.5 -11.5, 9.5 -2 Z" fill="url(#hairGrad)" />
            <path d="M 2 -10 C 12 -12, 18 -6, 16 4 Z" fill="url(#hairGrad)" />
          </g>
        </svg>
        <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
          Ayun Pinggul ke Sisi Kiri & Kanan Bergantian
        </span>
      </div>
    );
  }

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
          cx="148"
          cy="146.5"
          rx="76"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Far & Near Forearms Anchored on Mat */}
        <path
          d="M 73 110 L 72 142.5 L 96 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="96" cy="142.5" r="3.4" fill="url(#skinShadowGrad)" />
        <path
          d="M 76 110 L 77 142.5 L 101 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="8.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="101" cy="142.5" r="3.6" fill="url(#skinGrad)" />

        {isLowImpact ? (
          <>
            {/* Knee Plank: both knees pinned on mat (y=141), calves lifted */}
            <path
              d="M 140 120 L 183 141 L 200 127"
              fill="none"
              stroke="url(#leggingsBackGrad)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform="translate(200, 127) rotate(-35)">
              <rect x="-4" y="-3" width="13" height="6" rx="3" fill="#E11D48" />
              <rect x="-4" y="1.5" width="13" height="2" rx="1" fill="#F1F5F9" />
            </g>
            <path
              d="M 142 121 L 187 141 L 204 127"
              fill="none"
              stroke="url(#leggingsGrad)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform="translate(204, 127) rotate(-35)">
              <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
              <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
            </g>
          </>
        ) : (
          <>
            {/* Full Plank: both legs & toes pinned on mat */}
            <path
              d="M 140 118 L 181 130 L 220 140"
              fill="none"
              stroke="url(#leggingsBackGrad)"
              strokeWidth="9.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform="translate(220, 140) rotate(-65)">
              <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
              <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
            </g>
            <path
              d="M 142 119 L 184 131 L 224 142"
              fill="none"
              stroke="url(#leggingsGrad)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <g transform="translate(224, 142) rotate(-65)">
              <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
              <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
            </g>
          </>
        )}

        {/* Breathing Torso anchored at shoulder (76,110) and hip (142, 119/121) */}
        <path
          ref={torsoSkinRef}
          d={`M 76 110 Q 109 114 142 ${isLowImpact ? 121 : 119}`}
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={torsoBraRef}
          d="M 76 110 Q 93 112 110 114.5"
          fill="none"
          stroke="url(#braGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <rect
          x="-4"
          y="-9"
          width="6"
          height="18"
          rx="3"
          fill="#FB7185"
          transform={`translate(142, ${isLowImpact ? 121 : 119}) rotate(9)`}
        />

        <g ref={headRef} transform="translate(66, 95)">
          <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
          <path d="M -10 -2 C -10 -12, 10 -12, 10 -2 Z" fill="url(#hairGrad)" />
          <path d="M 2 -11 C 12 -13, 18 -7, 16 3 Z" fill="url(#hairGrad)" />
        </g>

        <path
          ref={breathLineRef}
          d="M 116 127 Q 130 131 144 127"
          fill="none"
          stroke="#6366F1"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 3"
          opacity="0.5"
        />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Knee Plank • Tumpuan Lutut di Matras"
          : "Kencangkan Perut • Tubuh Lurus Satu Garis"}
      </span>
    </div>
  );
}

// =============================================================================
// 2. MOUNTAIN CLIMBERS (Visible Both Arms w/ Hands + Connected Shoulders)
// =============================================================================
export function MountainClimberPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const torsoRef = useRef<SVGGElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 1.6 : 0.78, (p) => {
    const theta = p * Math.PI * 2;
    const drive = Math.sin(theta);
    const fPull = 0.5 + 0.5 * drive;
    const bPull = 0.5 - 0.5 * drive;

    const hipBob = -Math.abs(drive) * 2.2;
    torsoRef.current?.setAttribute("transform", `translate(0, ${hipBob.toFixed(2)})`);

    // Arms stay pinned to mat hands (80, 142.5) and (85, 142.5) AND locked to moving shoulders!
    const bShY = 96 + hipBob;
    const fShY = 96 + hipBob;
    const bArm = solveTwoBoneIK(81, bShY, 79, 142.5, 24, 24, true);
    const fArm = solveTwoBoneIK(86, fShY, 85, 142.5, 24, 24, false);
    backArmRef.current?.setAttribute("d", limbPath(81, bShY, bArm.jx, bArm.jy, 79, 142.5));
    frontArmRef.current?.setAttribute("d", limbPath(86, fShY, fArm.jx, fArm.jy, 85, 142.5));

    const hipX = 148;
    const hipY = 114 + hipBob;

    const tuckArcY = isLowImpact ? 140 : 135;
    const fFootX = lerp(222, 118, easeInOutSine(fPull));
    const fFootY = lerp(142, tuckArcY, Math.sin(fPull * Math.PI * 0.65));
    const fLeg = solveTwoBoneIKVertical(hipX, hipY, fFootX, fFootY, 39, 38, true);

    const bFootX = lerp(222, 118, easeInOutSine(bPull));
    const bFootY = lerp(142, tuckArcY, Math.sin(bPull * Math.PI * 0.65));
    const bLeg = solveTwoBoneIKVertical(hipX - 2, hipY + 1, bFootX, bFootY, 39, 38, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY + 1, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );

    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${lerp(-55, -25, bPull).toFixed(2)})`,
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(${lerp(-55, -25, fPull).toFixed(2)})`,
    );

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (148 - Math.abs(drive) * 8).toFixed(2));
      shadowRef.current.setAttribute("rx", (74 - Math.abs(drive) * 8).toFixed(2));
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
          cx="148"
          cy="146.5"
          rx="74"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Back Arm & Hand (non-vertical path, always visible) */}
        <path
          ref={backArmRef}
          d="M 81 96 L 78 120 L 79 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="79" cy="142.5" r="3.5" fill="url(#skinShadowGrad)" />

        {/* Back Leg & Shoe */}
        <path
          ref={backLegRef}
          d="M 146 115 L 185 130 L 222 142"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(222, 142) rotate(-55)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
        </g>

        <g ref={torsoRef}>
          <g transform="translate(84, 94) rotate(16)">
            <rect x="0" y="-8" width="68" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="2" y="-8" width="34" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="62" y="-8" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          <circle cx="72" cy="82" r="11" fill="url(#skinGrad)" />
          <path d="M 62 80 C 62 69, 82 69, 82 80 Z" fill="url(#hairGrad)" />
          <path d="M 74 71 C 84 69, 90 75, 88 85 Z" fill="url(#hairGrad)" />
        </g>

        {/* Front Leg & Shoe */}
        <path
          ref={frontLegRef}
          d="M 148 114 L 130 124 L 118 135"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(118, 135) rotate(-25)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Front Arm & Hand (articulated path, never collapses to zero-bbox line) */}
        <path
          ref={frontArmRef}
          d="M 86 96 L 87 120 L 85 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="85" cy="142.5" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-rose-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Tarik Lutut Perlahan Satu per Satu" : "Tarik Lutut Cepat ke Arah Dada"}
      </span>
    </div>
  );
}

// =============================================================================
// 3. BICYCLE CRUNCHES (Exact Hip Pivot + Alternating Twist Elbow-to-Knee)
// =============================================================================
export function BicycleCrunchPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const upperRef = useRef<SVGGElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 2.1 : 1.45, (p) => {
    const theta = p * Math.PI * 2;
    const cycle = Math.sin(theta); // +1 = front knee tucked, -1 = back knee tucked
    const fTuck = 0.5 + 0.5 * cycle;
    const bTuck = 0.5 - 0.5 * cycle;

    const hipX = 128;
    const hipY = 136;

    // Upper torso pivots around exact hip (128, 136) so pelvis & back stay grounded
    const crunchRot = Math.abs(cycle) * 9;
    upperRef.current?.setAttribute(
      "transform",
      `translate(${hipX}, ${hipY}) rotate(${crunchRot.toFixed(2)})`,
    );

    // Alternating elbow reach toward opposite tucked knee (relative to rotated upperRef)
    const fElbowReach = bTuck * 10; // Front elbow reaches when BACK knee tucks
    const bElbowReach = fTuck * 10; // Back elbow reaches when FRONT knee tucks
    frontArmRef.current?.setAttribute(
      "d",
      `M -48 -21 L ${(-30 + fElbowReach).toFixed(2)} ${(-35 + fElbowReach * 0.2).toFixed(2)} L -57 -31`,
    );
    backArmRef.current?.setAttribute(
      "d",
      `M -48 -23 L ${(-30 + bElbowReach).toFixed(2)} ${(-37 + bElbowReach * 0.2).toFixed(2)} L -57 -33`,
    );

    const fFootX = lerp(200, 128, easeInOutSine(fTuck));
    const fFootY = lerp(isLowImpact ? 141 : 118, 108, Math.sin(fTuck * Math.PI * 0.6));
    const fLeg = solveTwoBoneIKVertical(hipX, hipY, fFootX, fFootY, 39, 38, true);

    const bFootX = lerp(200, 128, easeInOutSine(bTuck));
    const bFootY = lerp(isLowImpact ? 141 : 118, 108, Math.sin(bTuck * Math.PI * 0.6));
    const bLeg = solveTwoBoneIKVertical(hipX - 2, hipY, bFootX, bFootY, 39, 38, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );

    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(-25)`,
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(-25)`,
    );

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (32 + Math.abs(cycle) * 4).toFixed(2));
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
          cx="118"
          cy="146.5"
          rx="34"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.88"
        />

        <path
          ref={backLegRef}
          d="M 126 136 L 164 124 L 200 118"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(200, 118) rotate(-25)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Upper body pivoted at exact hip (128, 136) */}
        <g ref={upperRef} transform="translate(128, 136)">
          <path
            ref={backArmRef}
            d="M -48 -23 L -30 -37 L -57 -33"
            fill="none"
            stroke="url(#skinShadowGrad)"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g transform="rotate(-156)">
            <rect x="0" y="-9" width="60" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="28" y="-9" width="32" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="0" y="-9" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          <circle cx="-64" cy="-27" r="11" fill="url(#skinGrad)" />
          <path d="M -74 -29 C -74 -40, -54 -40, -54 -29 Z" fill="url(#hairGrad)" />
          <path d="M -73 -25 C -83 -21, -88 -11, -84 -1 Z" fill="url(#hairGrad)" />
          <path
            ref={frontArmRef}
            d="M -48 -21 L -30 -35 L -57 -31"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        <path
          ref={frontLegRef}
          d="M 128 136 L 114 110 L 128 108"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(128, 108) rotate(-25)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Turunkan Tumit Bergantian ke Matras"
          : "Siku Menuju Lutut Berlawanan Secara Ritmis"}
      </span>
    </div>
  );
}

// =============================================================================
// 4. RUSSIAN TWISTS (Grounded Glutes + Heels + Un-Squashed Head + Shoulder Twist)
// =============================================================================
export function RussianTwistPose({ isPlaying }: { isPlaying: boolean }) {
  const chestRef = useRef<SVGGElement>(null);
  const headRef = useRef<SVGGElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const handsRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 2.0, (p) => {
    const raw = Math.sin(p * Math.PI * 2);
    const twist = Math.sign(raw) * easeOrganic(Math.abs(raw)); // smooth hold at peaks

    // Spine leans steadily back from anchored glutes (112, 137); only upper ribcage twists!
    const chestScaleX = 1 - Math.abs(twist) * 0.14;
    const shoulderRot = twist * 5;

    chestRef.current?.setAttribute(
      "transform",
      `translate(112, 137) rotate(${(-32 + shoulderRot).toFixed(2)}) scale(${chestScaleX.toFixed(3)}, 1)`,
    );

    headRef.current?.setAttribute(
      "transform",
      `translate(${(84 + twist * 2).toFixed(2)}, 76) rotate(${(twist * 10).toFixed(2)})`,
    );

    // Shoulder world anchor ~ (93, 96)
    const shX = 93 + twist * 2;
    const shY = 96 + Math.abs(twist) * 1.5;
    const handX = 126 + twist * 14;
    const handY = 100 + Math.abs(twist) * 4;

    const lArm = solveTwoBoneIKVertical(shX - 3, shY - 1, handX, handY, 22, 22, false);
    const rArm = solveTwoBoneIKVertical(shX + 2, shY + 1, handX, handY, 22, 22, false);

    leftArmRef.current?.setAttribute(
      "d",
      limbPath(shX - 3, shY - 1, lArm.jx, lArm.jy, lArm.ex, lArm.ey),
    );
    rightArmRef.current?.setAttribute(
      "d",
      limbPath(shX + 2, shY + 1, rArm.jx, rArm.jy, rArm.ex, rArm.ey),
    );
    handsRef.current?.setAttribute("cx", rArm.ex.toFixed(2));
    handsRef.current?.setAttribute("cy", rArm.ey.toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("cx", (142 + twist * 3).toFixed(2));
      shadowRef.current.setAttribute("rx", (46 + Math.abs(twist) * 4).toFixed(2));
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
          rx="46"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.88"
        />

        {/* Seated Bent Legs with Both Shoes Resting Heels on Mat */}
        <path
          d="M 116 137 L 154 114 L 182 141"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(182, 141) rotate(-10)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
        </g>

        <path
          d="M 112 137 L 150 116 L 178 142"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(178, 142) rotate(-10)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Far twisting arm */}
        <path
          ref={leftArmRef}
          d="M 90 95 L 110 105 L 126 100"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="6.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Torso leaned back 32 deg from grounded pelvis */}
        <g ref={chestRef} transform="translate(112, 137) rotate(-32)">
          <rect x="-9" y="-52" width="19" height="52" rx="8" fill="url(#skinGrad)" />
          <rect x="-9" y="-52" width="19" height="27" rx="7" fill="url(#braGrad)" />
          <rect x="-9" y="-7" width="19" height="5" rx="2.5" fill="#FB7185" />
        </g>

        {/* Round un-squashed head */}
        <g ref={headRef} transform="translate(84, 76)">
          <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
          <path d="M -10 -2 C -10 -13, 10 -13, 10 -2 Z" fill="url(#hairGrad)" />
          <path d="M -10 -8 C -20 -6, -24 4, -20 14 Z" fill="url(#hairGrad)" />
        </g>

        {/* Near twisting arm & clasped hands */}
        <path
          ref={rightArmRef}
          d="M 95 97 L 112 106 L 126 100"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={handsRef} cx="126" cy="100" r="4.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Putar Bahu & Torso ke Kiri dan Kanan
      </span>
    </div>
  );
}

// =============================================================================
// 5. LEG RAISES & LEG DROP (Grounded Back/Hands + Paired Legs + Natural Ankle)
// =============================================================================
export function LegRaisePose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 3.0, (p) => {
    const lift = holdCycle(p, 0.4, 0.56, 0.94);

    const hipX = 124;
    const hipY = 136;
    // Lower close to mat (angle -3 deg -> y~132, without touching) and lift up to -86 deg
    const angleDeg = lerp(-3, -86, lift);
    const angleRad = (angleDeg * Math.PI) / 180;
    const reach = isLowImpact ? 72 : 84;
    const footX = hipX + reach * Math.cos(angleRad);
    const footY = hipY + reach * Math.sin(angleRad);

    const fLeg = solveTwoBoneIKVertical(hipX, hipY, footX, footY, 44, 43, true);
    const bLeg = solveTwoBoneIKVertical(hipX - 2, hipY - 1, footX - 2, footY - 1, 44, 43, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hipX - 2, hipY - 1, bLeg.jx, bLeg.jy, bLeg.ex, bLeg.ey),
    );
    frontLegRef.current?.setAttribute(
      "d",
      limbPath(hipX, hipY, fLeg.jx, fLeg.jy, fLeg.ex, fLeg.ey),
    );

    const shinAngle = (Math.atan2(fLeg.ey - fLeg.jy, fLeg.ex - fLeg.jx) * 180) / Math.PI;
    const shoeRot = shinAngle - 75;
    backShoeRef.current?.setAttribute(
      "transform",
      `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(${shoeRot.toFixed(2)})`,
    );
    frontShoeRef.current?.setAttribute(
      "transform",
      `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(${shoeRot.toFixed(2)})`,
    );

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (48 - lift * 10).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.86 + lift * 0.08).toFixed(2));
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
          cx="96"
          cy="146.5"
          rx="48"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.88"
        />

        {/* Supine flat torso & head firmly resting on mat */}
        <circle cx="52" cy="135" r="11" fill="url(#skinGrad)" />
        <path d="M 42 137 C 42 126, 62 126, 62 137 Z" fill="url(#hairGrad)" />
        <path d="M 42 138 C 32 140, 28 145, 34 146 Z" fill="url(#hairGrad)" />
        <rect x="64" y="128" width="62" height="18" rx="9" fill="url(#skinGrad)" />
        <rect x="64" y="128" width="32" height="18" rx="7" fill="url(#braGrad)" />
        <rect x="120" y="128" width="6" height="18" rx="3" fill="#FB7185" />

        {/* Back leg & shoe */}
        <path
          ref={backLegRef}
          d="M 122 135 L 164 133 L 204 131"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={backShoeRef} transform="translate(204, 131) rotate(-75)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Front leg & shoe */}
        <path
          ref={frontLegRef}
          d="M 124 136 L 166 134 L 208 132"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g ref={frontShoeRef} transform="translate(208, 132) rotate(-75)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Hands flat beside hips on mat */}
        <path
          d="M 76 138 L 106 142.5 L 132 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="132" cy="142.5" r="3.6" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact
          ? "Tekuk Lutut Sedikit • Angkat Perlahan"
          : "Angkat Kaki Lurus 90° • Turun Tanpa Sentuh Lantai"}
      </span>
    </div>
  );
}

// =============================================================================
// 6. GLUTE BRIDGES (Exact World Hip Connection + 1s Glute Squeeze Hold)
// =============================================================================
export function GluteBridgePose({ isPlaying }: { isPlaying: boolean }) {
  const torsoRef = useRef<SVGGElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 2.8, (p) => {
    const baseThrust = holdCycle(p, 0.36, 0.64, 0.94);
    const squeezePulse = Math.sin(p * Math.PI * 6) * (baseThrust > 0.8 ? 0.025 : 0);
    const thrust = baseThrust + squeezePulse;

    const shoulderX = 72;
    const shoulderY = 137;
    const torsoAngle = lerp(0, -24, thrust);

    torsoRef.current?.setAttribute(
      "transform",
      `translate(${shoulderX}, ${shoulderY}) rotate(${torsoAngle.toFixed(2)})`,
    );

    // Exact world hip coordinates at end of 56px torso -> ZERO detachment!
    const hip = forwardPoint(shoulderX, shoulderY, torsoAngle, 56);

    const bLeg = solveTwoBoneIKVertical(hip.x - 2, hip.y - 1, 190, 141, 44, 43, true);
    const fLeg = solveTwoBoneIKVertical(hip.x, hip.y, 194, 142, 44, 43, true);

    backLegRef.current?.setAttribute(
      "d",
      limbPath(hip.x - 2, hip.y - 1, bLeg.jx, bLeg.jy, 190, 141),
    );
    frontLegRef.current?.setAttribute("d", limbPath(hip.x, hip.y, fLeg.jx, fLeg.jy, 194, 142));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (56 - thrust * 14).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.88 - thrust * 0.28).toFixed(2));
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
          cx="128"
          cy="146.5"
          rx="56"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.88"
        />

        {/* Head resting flat on mat */}
        <circle cx="56" cy="135" r="11" fill="url(#skinGrad)" />
        <path d="M 46 137 C 46 126, 66 126, 66 137 Z" fill="url(#hairGrad)" />
        <path d="M 46 138 C 36 140, 32 145, 38 146 Z" fill="url(#hairGrad)" />

        {/* Back leg & planted shoe */}
        <path
          ref={backLegRef}
          d="M 126 136 L 160 101 L 190 141"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(190, 141)">
          <rect x="-5" y="-2" width="16" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="2.5" width="16" height="2" rx="1" fill="#F1F5F9" />
        </g>

        {/* Torso pivoting from shoulders (72, 137) */}
        <g ref={torsoRef} transform="translate(72, 137)">
          <rect x="0" y="-9" width="58" height="18" rx="8" fill="url(#skinGrad)" />
          <rect x="0" y="-9" width="30" height="18" rx="7" fill="url(#braGrad)" />
          <rect x="52" y="-9" width="6" height="18" rx="3" fill="#FB7185" />
        </g>

        {/* Front leg & planted shoe */}
        <path
          ref={frontLegRef}
          d="M 128 137 L 164 102 L 194 142"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g transform="translate(194, 142)">
          <rect x="-5" y="-2" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="2.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Arm & hand flat on mat */}
        <path
          d="M 78 138 L 106 142.5 L 130 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="130" cy="142.5" r="3.6" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Angkat Pinggul Lurus • Kencangkan Otot Pinggul 1 Detik
      </span>
    </div>
  );
}

// =============================================================================
// 7. PUSH-UPS / KNEE PUSH-UPS (Zero Shoulder Detachment + Both Limbs)
// =============================================================================
export function PushupPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const bodyRef = useRef<SVGGElement>(null);
  const backArmRef = useRef<SVGPathElement>(null);
  const frontArmRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 2.4, (p) => {
    const down = holdCycle(p, 0.4, 0.54, 0.94);
    const pivotX = isLowImpact ? 186 : 224;
    const pivotY = isLowImpact ? 141 : 142;
    const rot = -down * 11;

    bodyRef.current?.setAttribute("transform", `rotate(${rot.toFixed(2)} ${pivotX} ${pivotY})`);

    // Exact world shoulder coordinates computed from rotated bodyRef!
    const fSh = rotateAround(pivotX, pivotY, 84, 94, rot);
    const bSh = rotateAround(pivotX, pivotY, 80, 93, rot);

    const fArm = solveTwoBoneIKVertical(fSh.x, fSh.y, 84, 142.5, 26, 25, true);
    const bArm = solveTwoBoneIKVertical(bSh.x, bSh.y, 79, 142.5, 26, 25, true);

    backArmRef.current?.setAttribute("d", limbPath(bSh.x, bSh.y, bArm.jx, bArm.jy, 79, 142.5));
    frontArmRef.current?.setAttribute("d", limbPath(fSh.x, fSh.y, fArm.jx, fArm.jy, 84, 142.5));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (70 + down * 12).toFixed(2));
      shadowRef.current.setAttribute("opacity", (0.8 + down * 0.14).toFixed(2));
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
          cx="144"
          cy="146.5"
          rx="70"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.82"
        />

        {/* Back Arm & Hand */}
        <path
          ref={backArmRef}
          d="M 80 93 L 84 118 L 79 142.5"
          fill="none"
          stroke="url(#skinShadowGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="79" cy="142.5" r="3.5" fill="url(#skinShadowGrad)" />

        <g ref={bodyRef}>
          {isLowImpact ? (
            <>
              <path
                d="M 146 117 L 182 140 L 200 126"
                fill="none"
                stroke="url(#leggingsBackGrad)"
                strokeWidth="9.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g transform="translate(200, 126) rotate(-35)">
                <rect x="-4" y="-3" width="13" height="6" rx="3" fill="#E11D48" />
                <rect x="-4" y="1.5" width="13" height="2" rx="1" fill="#F1F5F9" />
              </g>
              <path
                d="M 148 118 L 186 141 L 204 127"
                fill="none"
                stroke="url(#leggingsGrad)"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g transform="translate(204, 127) rotate(-35)">
                <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
                <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
              </g>
            </>
          ) : (
            <>
              <path
                d="M 146 113 L 183 127 L 220 140"
                fill="none"
                stroke="url(#leggingsBackGrad)"
                strokeWidth="9.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g transform="translate(220, 140) rotate(-65)">
                <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
                <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
              </g>
              <path
                d="M 148 114 L 186 128 L 224 142"
                fill="none"
                stroke="url(#leggingsGrad)"
                strokeWidth="11"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <g transform="translate(224, 142) rotate(-65)">
                <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
                <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
              </g>
            </>
          )}
          <g transform="translate(84, 94) rotate(16)">
            <rect x="0" y="-8" width="68" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="2" y="-8" width="34" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="62" y="-8" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          <circle cx="72" cy="82" r="11" fill="url(#skinGrad)" />
          <path d="M 62 80 C 62 69, 82 69, 82 80 Z" fill="url(#hairGrad)" />
          <path d="M 74 71 C 84 69, 90 75, 88 85 Z" fill="url(#hairGrad)" />
        </g>

        {/* Front Arm & Hand */}
        <path
          ref={frontArmRef}
          d="M 84 94 L 88 118 L 84 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="84" cy="142.5" r="3.8" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Knee Push-Up • Siku Tekuk 45°" : "Turunkan Dada Dekat Lantai • Dorong Naik"}
      </span>
    </div>
  );
}

// =============================================================================
// 8. SIDE PLANK (Anchored Forearm & Stacked Feet + Subtle Core Pulse)
// =============================================================================
export function SidePlankPose({ isPlaying }: { isPlaying: boolean }) {
  const torsoSkinRef = useRef<SVGPathElement>(null);
  const torsoBraRef = useRef<SVGPathElement>(null);
  const waistbandRef = useRef<SVGRectElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const topArmRef = useRef<SVGPathElement>(null);
  const topHandRef = useRef<SVGCircleElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);

  usePhaseAnimation(isPlaying, 3.0, (p) => {
    const pulse = Math.sin(p * Math.PI * 2) * 1.8;
    const hipY = 120 - pulse;

    // Torso & legs stay anchored at shoulder (78, 109) and ankle (222, 142)!
    torsoSkinRef.current?.setAttribute(
      "d",
      `M 78 109 Q 111 ${(114 - pulse * 0.8).toFixed(2)} 144 ${hipY.toFixed(2)}`,
    );
    torsoBraRef.current?.setAttribute(
      "d",
      `M 78 109 Q 94 ${(111.5 - pulse * 0.4).toFixed(2)} 111 ${(114 - pulse * 0.6).toFixed(2)}`,
    );
    waistbandRef.current?.setAttribute(
      "transform",
      `translate(144, ${hipY.toFixed(2)}) rotate(${(10 - pulse * 1.2).toFixed(2)})`,
    );

    backLegRef.current?.setAttribute("d", `M 144 ${(hipY - 2).toFixed(2)} L 220 139`);
    frontLegRef.current?.setAttribute("d", `M 144 ${hipY.toFixed(2)} L 222 142`);

    topArmRef.current?.setAttribute(
      "d",
      `M 88 105 L 116 ${(106 - pulse * 0.7).toFixed(2)} L 140 ${(116 - pulse).toFixed(2)}`,
    );
    topHandRef.current?.setAttribute("cy", (116 - pulse).toFixed(2));

    if (shadowRef.current) {
      shadowRef.current.setAttribute("rx", (74 - pulse * 1.5).toFixed(2));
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
          cx="148"
          cy="146.5"
          rx="74"
          ry="4"
          fill="url(#matShadowGrad)"
          opacity="0.85"
        />

        {/* Supporting forearm & hand anchored on mat */}
        <path
          d="M 78 109 L 78 142.5 L 103 142.5"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="103" cy="142.5" r="3.6" fill="url(#skinGrad)" />

        {/* Stacked Legs Anchored at Mat */}
        <path
          ref={backLegRef}
          d="M 144 118 L 220 139"
          fill="none"
          stroke="url(#leggingsBackGrad)"
          strokeWidth="9.5"
          strokeLinecap="round"
        />
        <g transform="translate(220, 139) rotate(-65)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#F1F5F9" />
        </g>
        <path
          ref={frontLegRef}
          d="M 144 120 L 222 142"
          fill="none"
          stroke="url(#leggingsGrad)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <g transform="translate(222, 142) rotate(-65)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Torso & Waistband */}
        <path
          ref={torsoSkinRef}
          d="M 78 109 Q 111 114 144 120"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={torsoBraRef}
          d="M 78 109 Q 94 111.5 111 114"
          fill="none"
          stroke="url(#braGrad)"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <rect
          ref={waistbandRef}
          x="-4"
          y="-9"
          width="6"
          height="18"
          rx="3"
          fill="#FB7185"
          transform="translate(144, 120) rotate(10)"
        />

        {/* Head & Ponytail */}
        <circle cx="68" cy="94" r="11" fill="url(#skinGrad)" />
        <path d="M 58 92 C 58 81, 78 81, 78 92 Z" fill="url(#hairGrad)" />
        <path d="M 70 83 C 80 81, 86 87, 84 97 Z" fill="url(#hairGrad)" />

        {/* Top arm & hand resting along hip */}
        <path
          ref={topArmRef}
          d="M 88 105 L 116 106 L 140 116"
          fill="none"
          stroke="url(#skinGrad)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle ref={topHandRef} cx="140" cy="116" r="3.6" fill="url(#skinGrad)" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Angkat Pinggul Samping • Tubuh Lurus Stabil
      </span>
    </div>
  );
}
