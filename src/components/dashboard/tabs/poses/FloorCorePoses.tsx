import React, { useRef } from "react";
import {
  AvatarDefs,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  solveTwoBoneIKVertical,
  usePhaseAnimation,
} from "./poseUtils";

// =============================================================================
// 1. PLANK HOLD & PLANK HIP DIPS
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
  const bodyRef = useRef<SVGGElement>(null);
  const torsoSkinRef = useRef<SVGPathElement>(null);
  const torsoBraRef = useRef<SVGPathElement>(null);
  const waistbandRef = useRef<SVGRectElement>(null);
  const legPathRef = useRef<SVGPathElement>(null);
  const breathLineRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, isDips ? 2.4 : 3.0, (p) => {
    const theta = p * Math.PI * 2;
    if (isDips) {
      // Smooth side-to-side hip dip while shoulders & toes stay anchored on mat!
      const dip = Math.sin(theta); // -1 (left) .. 0 (center) .. +1 (right)
      const hipY = 120 + Math.abs(dip) * 18; // dips down toward mat (138)
      const hipX = 142 + dip * 5;
      const twistRot = dip * 14;

      torsoSkinRef.current?.setAttribute(
        "d",
        `M 78 110 Q 110 ${(114 + Math.abs(dip) * 14).toFixed(2)} ${hipX.toFixed(2)} ${hipY.toFixed(2)}`
      );
      torsoBraRef.current?.setAttribute(
        "d",
        `M 78 110 Q 94 ${(112 + Math.abs(dip) * 7).toFixed(2)} 110 ${(115 + Math.abs(dip) * 10).toFixed(2)}`
      );
      waistbandRef.current?.setAttribute(
        "transform",
        `translate(${hipX.toFixed(2)}, ${hipY.toFixed(2)}) rotate(${(9 + twistRot).toFixed(2)})`
      );
      legPathRef.current?.setAttribute(
        "d",
        `M ${hipX.toFixed(2)} ${hipY.toFixed(2)} Q 184 ${(131 + Math.abs(dip) * 8).toFixed(2)} 224 142`
      );
    } else {
      // Plank Hold: subtle core-bracing breath & micro-stabilization
      const brace = Math.sin(theta);
      const y = brace * 1.4;
      bodyRef.current?.setAttribute("transform", `translate(0, ${y.toFixed(2)})`);
      if (breathLineRef.current) {
        breathLineRef.current.setAttribute("opacity", (0.35 + 0.35 * (0.5 + 0.5 * brace)).toFixed(2));
      }
    }
  });

  if (isDips) {
    return (
      <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
        <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
          <AvatarDefs />
          <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
          {/* Anchored Forearms on Mat (Elbows directly under shoulders) */}
          <path d="M 74 112 L 74 144 L 98 144" fill="none" stroke="url(#skinShadowGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 78 112 L 78 144 L 102 144" fill="none" stroke="url(#skinGrad)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />

          {/* Legs Anchored at Toes, Flexing at Hips */}
          <path ref={legPathRef} d="M 142 120 Q 184 131 224 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" />
          <g transform="translate(224, 142) rotate(-65)">
            <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
            <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
          </g>

          {/* Torso Anchored at Shoulders, Dipping at Hips */}
          <path ref={torsoSkinRef} d="M 78 110 Q 110 114 142 120" fill="none" stroke="url(#skinGrad)" strokeWidth="18" strokeLinecap="round" />
          <path ref={torsoBraRef} d="M 78 110 Q 94 112 110 115" fill="none" stroke="url(#braGrad)" strokeWidth="18" strokeLinecap="round" />
          <rect ref={waistbandRef} x="-4" y="-9.5" width="7" height="19" rx="3" fill="#FB7185" transform="translate(142, 120) rotate(9)" />

          {/* Head */}
          <circle cx="66" cy="96" r="11" fill="url(#skinGrad)" />
          <path d="M 56 94 C 56 83, 76 83, 76 94 Z" fill="url(#hairGrad)" />
          <path d="M 68 85 C 78 83, 84 89, 82 99 Z" fill="url(#hairGrad)" />
        </svg>
        <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
          Turunkan Pinggul ke Kanan & Kiri Bergantian
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Forearms on Mat (Elbows directly under shoulders) */}
        <path d="M 76 112 L 76 144 L 100 144" fill="none" stroke="url(#skinGrad)" strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={bodyRef}>
          {isLowImpact ? (
            <>
              {/* Knee Plank: straight line from shoulders to knees, calves lifted */}
              <path d="M 142 122 L 188 142 L 204 128" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
              <g transform="translate(204, 128) rotate(-35)">
                <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
                <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
              </g>
            </>
          ) : (
            <>
              {/* Full Plank: straight line from shoulders -> hips -> knees -> ankles on toes */}
              <path d="M 142 119 L 184 131 L 224 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
              <g transform="translate(224, 142) rotate(-65)">
                <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
                <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
              </g>
            </>
          )}
          {/* Torso */}
          <g transform="translate(76, 108) rotate(9)">
            <rect x="0" y="-8" width="68" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="2" y="-8" width="34" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="62" y="-8" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          {/* Head & Ponytail */}
          <circle cx="66" cy="95" r="11" fill="url(#skinGrad)" />
          <path d="M 56 93 C 56 82, 76 82, 76 93 Z" fill="url(#hairGrad)" />
          <path d="M 68 84 C 78 82, 84 88, 82 98 Z" fill="url(#hairGrad)" />
          {/* Core engagement line indicator */}
          <path ref={breathLineRef} d="M 118 128 Q 132 132 146 128" fill="none" stroke="#6366F1" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" opacity="0.5" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Knee Plank • Tumpuan Lutut di Matras" : "Kencangkan Perut • Tubuh Lurus Satu Garis"}
      </span>
    </div>
  );
}

// =============================================================================
// 2. MOUNTAIN CLIMBERS
// =============================================================================
export function MountainClimberPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const torsoRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 1.5 : 0.78, (p) => {
    const theta = p * Math.PI * 2;
    const drive = Math.sin(theta); // +1 front knee in, -1 back knee in
    const fPull = 0.5 + 0.5 * drive; // 0..1
    const bPull = 0.5 - 0.5 * drive; // 1..0

    const hipBob = -Math.abs(drive) * 2.5;
    torsoRef.current?.setAttribute("transform", `translate(0, ${hipBob.toFixed(2)})`);

    const hipX = 148;
    const hipY = 114 + hipBob;

    // Front leg: extends from (222, 144) to knee-tuck (112, 134)
    const fFootX = lerp(222, 118, easeInOutSine(fPull));
    const fFootY = lerp(144, 138, Math.sin(fPull * Math.PI * 0.6));
    const fLeg = solveTwoBoneIKVertical(hipX, hipY, fFootX, fFootY, 39, 38, true);

    // Back leg
    const bFootX = lerp(222, 118, easeInOutSine(bPull));
    const bFootY = lerp(144, 138, Math.sin(bPull * Math.PI * 0.6));
    const bLeg = solveTwoBoneIKVertical(hipX, hipY + 2, bFootX, bFootY, 39, 38, true);

    backLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${(hipY + 2).toFixed(2)} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
    );
    frontLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY.toFixed(2)} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
    );

    backShoeRef.current?.setAttribute("transform", `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(-55)`);
    frontShoeRef.current?.setAttribute("transform", `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(-55)`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* High Plank Straight Arms */}
        <line x1="82" y1="96" x2="78" y2="144" stroke="url(#skinShadowGrad)" strokeWidth="7.5" strokeLinecap="round" />
        <line x1="86" y1="96" x2="86" y2="144" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" />

        <path ref={backLegRef} d="M 148 116 L 185 130 L 222 144" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={backShoeRef} transform="translate(222, 144) rotate(-55)">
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

        <path ref={frontLegRef} d="M 148 114 L 130 124 L 118 138" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={frontShoeRef} transform="translate(118, 138) rotate(-55)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-rose-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Tarik Lutut Perlahan Satu per Satu" : "Tarik Lutut Cepat ke Arah Dada"}
      </span>
    </div>
  );
}

// =============================================================================
// 3. BICYCLE CRUNCHES (Supine Twist + Alternating Knee-to-Elbow)
// =============================================================================
export function BicycleCrunchPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const upperRef = useRef<SVGGElement>(null);
  const frontLegRef = useRef<SVGPathElement>(null);
  const backLegRef = useRef<SVGPathElement>(null);
  const frontShoeRef = useRef<SVGGElement>(null);
  const backShoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, isLowImpact ? 2.0 : 1.4, (p) => {
    const theta = p * Math.PI * 2;
    const cycle = Math.sin(theta); // +1 = front knee tucked, -1 = back knee tucked
    const fTuck = 0.5 + 0.5 * cycle;
    const bTuck = 0.5 - 0.5 * cycle;

    // Upper torso crunches slightly toward active knee
    const crunchRot = Math.abs(cycle) * 10;
    upperRef.current?.setAttribute("transform", `rotate(${crunchRot.toFixed(2)} 118 134)`);

    const hipX = 128;
    const hipY = 134;

    const fFootX = lerp(206, 122, easeInOutSine(fTuck));
    const fFootY = lerp(isLowImpact ? 142 : 114, 102, Math.sin(fTuck * Math.PI * 0.6));
    const fLeg = solveTwoBoneIKVertical(hipX, hipY, fFootX, fFootY, 39, 38, true);

    const bFootX = lerp(206, 122, easeInOutSine(bTuck));
    const bFootY = lerp(isLowImpact ? 142 : 114, 102, Math.sin(bTuck * Math.PI * 0.6));
    const bLeg = solveTwoBoneIKVertical(hipX, hipY, bFootX, bFootY, 39, 38, true);

    backLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY} L ${bLeg.jx.toFixed(2)} ${bLeg.jy.toFixed(2)} L ${bLeg.ex.toFixed(2)} ${bLeg.ey.toFixed(2)}`
    );
    frontLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY} L ${fLeg.jx.toFixed(2)} ${fLeg.jy.toFixed(2)} L ${fLeg.ex.toFixed(2)} ${fLeg.ey.toFixed(2)}`
    );
    backShoeRef.current?.setAttribute("transform", `translate(${bLeg.ex.toFixed(2)}, ${bLeg.ey.toFixed(2)}) rotate(-20)`);
    frontShoeRef.current?.setAttribute("transform", `translate(${fLeg.ex.toFixed(2)}, ${fLeg.ey.toFixed(2)}) rotate(-20)`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <path ref={backLegRef} d="M 128 134 L 164 122 L 206 114" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={backShoeRef} transform="translate(206, 114) rotate(-20)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#E11D48" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#F1F5F9" />
        </g>

        <g ref={upperRef}>
          {/* Supine lifted upper torso */}
          <g transform="translate(128, 134) rotate(-156)">
            <rect x="0" y="-9" width="60" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="28" y="-9" width="32" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="0" y="-9" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          {/* Head & Ponytail */}
          <circle cx="62" cy="106" r="11" fill="url(#skinGrad)" />
          <path d="M 52 104 C 52 93, 72 93, 72 104 Z" fill="url(#hairGrad)" />
          <path d="M 53 108 C 43 112, 38 122, 42 132 Z" fill="url(#hairGrad)" />
          {/* Fingertips lightly beside head, elbow pointing forward */}
          <path d="M 78 112 L 96 98 L 69 102" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <path ref={frontLegRef} d="M 128 134 L 114 108 L 122 102" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={frontShoeRef} transform="translate(122, 102) rotate(-20)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Turunkan Tumit Bergantian ke Matras" : "Siku Menuju Lutut Berlawanan Secara Ritmis"}
      </span>
    </div>
  );
}

// =============================================================================
// 4. RUSSIAN TWISTS
// =============================================================================
export function RussianTwistPose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);
  const handsRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 1.8, (p) => {
    const theta = p * Math.PI * 2;
    const twist = Math.sin(theta); // -1..1
    const rot = twist * 14;
    const shiftX = twist * 14;
    const dropY = Math.abs(twist) * 3;

    upperRef.current?.setAttribute(
      "transform",
      `translate(112, 134) rotate(${rot.toFixed(2)}) scale(${(1 - Math.abs(twist) * 0.1).toFixed(3)}, 1) translate(-112, -134)`
    );
    handsRef.current?.setAttribute(
      "transform",
      `translate(${shiftX.toFixed(2)}, ${dropY.toFixed(2)})`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Seated Bent Legs with Heels on Mat */}
        <path d="M 118 136 L 154 114 L 182 142" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 114 138 L 150 116 L 178 144" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(178, 144)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <g ref={upperRef}>
          {/* Leaned-back torso 45 deg */}
          <g transform="translate(112, 134) rotate(-32)">
            <rect x="-9" y="-52" width="19" height="52" rx="8" fill="url(#skinGrad)" />
            <rect x="-9" y="-52" width="19" height="27" rx="7" fill="url(#braGrad)" />
            <rect x="-9" y="-7" width="19" height="5" rx="2.5" fill="#FB7185" />
          </g>
          <circle cx="84" cy="74" r="11" fill="url(#skinGrad)" />
          <path d="M 74 72 C 74 61, 94 61, 94 72 Z" fill="url(#hairGrad)" />
          <path d="M 74 66 C 64 68, 60 78, 64 88 Z" fill="url(#hairGrad)" />
          <g ref={handsRef}>
            <path d="M 94 94 L 112 104 L 126 98" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="128" cy="98" r="5" fill="url(#skinGrad)" />
          </g>
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Putar Bahu & Torso ke Kiri dan Kanan
      </span>
    </div>
  );
}

// =============================================================================
// 5. LEG RAISES & LEG DROP
// =============================================================================
export function LegRaisePose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const legRef = useRef<SVGPathElement>(null);
  const shoeRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 2.8, (p) => {
    // 0..0.42 lift up to 90 deg, 0.42..0.55 pause, 0.55..0.95 lower slowly without touching floor
    let lift = 0;
    if (p < 0.42) lift = easeInOutCubic(p / 0.42);
    else if (p < 0.55) lift = 1;
    else if (p < 0.95) lift = 1 - easeInOutCubic((p - 0.55) / 0.4);

    const hipX = 124;
    const hipY = 136;
    const angle = lerp(-8, -88, lift) * (Math.PI / 180);
    const reach = isLowImpact ? 72 : 84;
    const footX = hipX + reach * Math.cos(angle);
    const footY = hipY + reach * Math.sin(angle);

    const leg = solveTwoBoneIKVertical(hipX, hipY, footX, footY, 44, 43, true);
    legRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY} L ${leg.jx.toFixed(2)} ${leg.jy.toFixed(2)} L ${leg.ex.toFixed(2)} ${leg.ey.toFixed(2)}`
    );
    shoeRef.current?.setAttribute(
      "transform",
      `translate(${leg.ex.toFixed(2)}, ${leg.ey.toFixed(2)}) rotate(${lerp(-70, -10, lift).toFixed(2)})`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Supine flat torso & head */}
        <circle cx="52" cy="133" r="11" fill="url(#skinGrad)" />
        <path d="M 42 135 C 42 124, 62 124, 62 135 Z" fill="url(#hairGrad)" />
        <path d="M 42 136 C 32 138, 28 144, 34 146 Z" fill="url(#hairGrad)" />
        <rect x="64" y="127" width="62" height="18" rx="9" fill="url(#skinGrad)" />
        <rect x="64" y="127" width="32" height="18" rx="7" fill="url(#braGrad)" />
        <rect x="120" y="127" width="6" height="18" rx="3" fill="#FB7185" />
        {/* Hands flat beside hips */}
        <path d="M 76 138 L 106 143 L 132 143" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" />

        <path ref={legRef} d="M 124 136 L 166 132 L 208 128" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={shoeRef} transform="translate(208, 128) rotate(-70)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Tekuk Lutut Sedikit • Angkat Perlahan" : "Angkat Kaki Lurus 90° • Turun Tanpa Sentuh Lantai"}
      </span>
    </div>
  );
}

// =============================================================================
// 6. GLUTE BRIDGES
// =============================================================================
export function GluteBridgePose({ isPlaying }: { isPlaying: boolean }) {
  const torsoRef = useRef<SVGGElement>(null);
  const legRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 2.6, (p) => {
    // 0..0.38 thrust hips up, 0.38..0.62 squeeze 1s at peak, 0.62..0.95 lower slowly
    let thrust = 0;
    if (p < 0.38) thrust = easeInOutCubic(p / 0.38);
    else if (p < 0.62) thrust = 1;
    else if (p < 0.95) thrust = 1 - easeInOutCubic((p - 0.62) / 0.33);

    const hipX = 128;
    const hipY = lerp(136, 106, thrust);
    const torsoAngle = lerp(0, -24, thrust);

    torsoRef.current?.setAttribute(
      "transform",
      `translate(72, 136) rotate(${torsoAngle.toFixed(2)})`
    );

    const leg = solveTwoBoneIKVertical(hipX, hipY, 194, 142, 43, 42, true);
    legRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY.toFixed(2)} L ${leg.jx.toFixed(2)} ${leg.jy.toFixed(2)} L 194 142`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Head resting flat on mat */}
        <circle cx="56" cy="133" r="11" fill="url(#skinGrad)" />
        <path d="M 46 135 C 46 124, 66 124, 66 135 Z" fill="url(#hairGrad)" />
        <path d="M 46 136 C 36 138, 32 144, 38 146 Z" fill="url(#hairGrad)" />

        {/* Torso pivoting from shoulders (72, 136) */}
        <g ref={torsoRef} transform="translate(72, 136)">
          <rect x="0" y="-9" width="58" height="18" rx="8" fill="url(#skinGrad)" />
          <rect x="0" y="-9" width="30" height="18" rx="7" fill="url(#braGrad)" />
          <rect x="52" y="-9" width="6" height="18" rx="3" fill="#FB7185" />
        </g>

        {/* Arm flat on mat */}
        <path d="M 78 138 L 106 143 L 130 143" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" />

        {/* Bent legs with feet planted */}
        <path ref={legRef} d="M 128 136 L 164 102 L 194 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(194, 142)">
          <rect x="-5" y="-2" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="2.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Angkat Pinggul Lurus • Remas Bokong 1 Detik
      </span>
    </div>
  );
}

// =============================================================================
// 7. PUSH-UPS / KNEE PUSH-UPS
// =============================================================================
export function PushupPose({
  isPlaying,
  isLowImpact,
}: {
  isPlaying: boolean;
  isLowImpact?: boolean;
}) {
  const bodyRef = useRef<SVGGElement>(null);
  const armRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 2.2, (p) => {
    const down = easeInOutSine(Math.sin(p * Math.PI));
    const dropY = down * 24;
    const pivotX = isLowImpact ? 186 : 224;
    const rot = -down * 11;

    bodyRef.current?.setAttribute(
      "transform",
      `rotate(${rot.toFixed(2)} ${pivotX} 142)`
    );

    const shX = 84;
    const shY = 94 + dropY;
    const arm = solveTwoBoneIKVertical(shX, shY, 84, 144, 26, 25, true);
    armRef.current?.setAttribute(
      "d",
      `M ${shX} ${shY.toFixed(2)} L ${arm.jx.toFixed(2)} ${arm.jy.toFixed(2)} L 84 144`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <g ref={bodyRef}>
          {isLowImpact ? (
            <path d="M 148 118 L 186 142 L 204 128" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <>
              <path d="M 148 114 L 186 128 L 224 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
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
        <path ref={armRef} d="M 84 94 L 88 119 L 84 144" fill="none" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Knee Push-Up • Siku Tekuk 45°" : "Turunkan Dada Dekat Lantai • Dorong Naik"}
      </span>
    </div>
  );
}

// =============================================================================
// 8. SIDE PLANK
// =============================================================================
export function SidePlankPose({ isPlaying }: { isPlaying: boolean }) {
  const bodyRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 2.8, (p) => {
    const pulse = Math.sin(p * Math.PI * 2) * 2;
    bodyRef.current?.setAttribute("transform", `translate(0, ${pulse.toFixed(2)})`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Supporting forearm */}
        <path d="M 78 112 L 78 144 L 102 144" fill="none" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={bodyRef}>
          <path d="M 144 120 L 222 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" />
          <g transform="translate(222, 142) rotate(-65)">
            <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
            <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g transform="translate(78, 108) rotate(10)">
            <rect x="0" y="-8" width="68" height="19" rx="9" fill="url(#skinGrad)" />
            <rect x="2" y="-8" width="34" height="19" rx="7" fill="url(#braGrad)" />
            <rect x="62" y="-8" width="6" height="19" rx="3" fill="#FB7185" />
          </g>
          <circle cx="68" cy="94" r="11" fill="url(#skinGrad)" />
          <path d="M 58 92 C 58 81, 78 81, 78 92 Z" fill="url(#hairGrad)" />
          {/* Top arm resting on hip */}
          <path d="M 88 106 L 116 106 L 140 116" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Angkat Pinggul Samping • Tubuh Lurus Stabil
      </span>
    </div>
  );
}
