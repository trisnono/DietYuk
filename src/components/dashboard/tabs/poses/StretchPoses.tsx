import React, { useRef } from "react";
import {
  AvatarDefs,
  easeInOutCubic,
  easeInOutSine,
  lerp,
  solveTwoBoneIK,
  solveTwoBoneIKVertical,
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
  const armRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 3.6, (p) => {
    const lift = easeInOutSine(Math.sin(p * Math.PI));
    const maxLift = isLowImpact ? 0.55 : 1;
    const amt = lift * maxLift;

    const rot = amt * 24;
    chestRef.current?.setAttribute("transform", `rotate(${rot.toFixed(2)} 136 138)`);

    const shX = 86 + amt * 4;
    const shY = 132 - amt * 34;
    if (isLowImpact) {
      armRef.current?.setAttribute(
        "d",
        `M ${shX.toFixed(2)} ${shY.toFixed(2)} L 86 144 L 62 144`
      );
    } else {
      const arm = solveTwoBoneIKVertical(shX, shY, 84, 144, 24, 24, true);
      armRef.current?.setAttribute(
        "d",
        `M ${shX.toFixed(2)} ${shY.toFixed(2)} L ${arm.jx.toFixed(2)} ${arm.jy.toFixed(2)} L 84 144`
      );
    }
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Lower legs resting flat on mat */}
        <path d="M 136 138 L 222 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" />
        <g transform="translate(222, 142) rotate(-18)">
          <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <g ref={chestRef}>
          {/* Torso lifting from hip */}
          <path d="M 86 132 Q 112 136 136 138" fill="none" stroke="url(#skinGrad)" strokeWidth="17" strokeLinecap="round" />
          <path d="M 86 132 Q 100 134 114 136" fill="none" stroke="url(#braGrad)" strokeWidth="17" strokeLinecap="round" />
          <circle cx="72" cy="122" r="11" fill="url(#skinGrad)" />
          <path d="M 62 120 C 62 109, 82 109, 82 120 Z" fill="url(#hairGrad)" />
          <path d="M 74 112 C 84 110, 90 116, 88 126 Z" fill="url(#hairGrad)" />
        </g>

        <path ref={armRef} d="M 86 132 L 88 138 L 84 144" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        {isLowImpact ? "Sphinx Pose • Tumpuan Siku Lembut" : "Tekan Telapak Tangan • Angkat Dada Perlahan"}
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
  const headRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 3.6, (p) => {
    // +1 = Cow (belly drops down, head lifts), -1 = Cat (spine rounds up, head tucks)
    const wave = Math.sin(p * Math.PI * 2);
    const bellyY = 104 + wave * 12; // 92 (Cat) .. 116 (Cow)
    const headRot = -wave * 16;
    const headY = 88 - wave * 5;

    spineRef.current?.setAttribute(
      "d",
      `M 88 102 Q 124 ${bellyY.toFixed(2)} 164 104`
    );
    braRef.current?.setAttribute(
      "d",
      `M 88 102 Q 106 ${lerp(102, bellyY, 0.7).toFixed(2)} 124 ${lerp(103, bellyY, 0.95).toFixed(2)}`
    );
    headRef.current?.setAttribute(
      "transform",
      `translate(74, ${headY.toFixed(2)}) rotate(${headRot.toFixed(2)})`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Hands planted under shoulders & Knees planted under hips */}
        <line x1="88" y1="102" x2="88" y2="144" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" />
        <path d="M 164 104 L 164 143 L 194 143" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(194, 143) rotate(-65)">
          <rect x="-4" y="-3" width="14" height="6" rx="3" fill="#F43F5E" />
          <rect x="-4" y="1.5" width="14" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Flexible Spine */}
        <path ref={spineRef} d="M 88 102 Q 124 104 164 104" fill="none" stroke="url(#skinGrad)" strokeWidth="18" strokeLinecap="round" />
        <path ref={braRef} d="M 88 102 Q 106 103 124 104" fill="none" stroke="url(#braGrad)" strokeWidth="18" strokeLinecap="round" />

        <g ref={headRef} transform="translate(74, 88)">
          <circle cx="0" cy="0" r="11" fill="url(#skinGrad)" />
          <path d="M -10 -2 C -10 -12, 10 -12, 10 -2 Z" fill="url(#hairGrad)" />
          <path d="M 2 -10 C 12 -12, 18 -6, 16 4 Z" fill="url(#hairGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas Lengkung Bawah • Buang Napas Lengkung Atas
      </span>
    </div>
  );
}

// =============================================================================
// 3. CHILD'S POSE
// =============================================================================
export function ChildsPose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 4.0, (p) => {
    const breath = Math.sin(p * Math.PI * 2);
    const scaleY = 1 + breath * 0.04;
    const shiftY = -breath * 2;
    upperRef.current?.setAttribute(
      "transform",
      `translate(0, ${shiftY.toFixed(2)}) scale(1, ${scaleY.toFixed(3)})`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 280 180" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        {/* Folded legs sitting on heels */}
        <path d="M 164 128 L 194 142 L 154 142" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11.5" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={upperRef}>
          {/* Torso folded forward */}
          <path d="M 164 128 Q 134 116 108 134" fill="none" stroke="url(#skinGrad)" strokeWidth="18" strokeLinecap="round" />
          <path d="M 134 122 Q 120 124 108 134" fill="none" stroke="url(#braGrad)" strokeWidth="18" strokeLinecap="round" />
          {/* Arms stretched straight forward on mat */}
          <path d="M 110 132 L 72 142 L 46 142" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Forehead resting near mat */}
          <circle cx="94" cy="133" r="10.5" fill="url(#skinGrad)" />
          <path d="M 85 129 C 87 119, 105 121, 104 133 Z" fill="url(#hairGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Dahi di Matras • Luruskan Tangan & Bernapas Tenang
      </span>
    </div>
  );
}

// =============================================================================
// 4. QUAD STRETCH (Standing, Pulling Heel to Glutes)
// =============================================================================
export function QuadStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const bentLegRef = useRef<SVGPathElement>(null);
  const armRef = useRef<SVGPathElement>(null);
  const shoeRef = useRef<SVGGElement>(null);
  const bodyRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 3.2, (p) => {
    const pull = easeInOutSine(0.5 + 0.5 * Math.sin(p * Math.PI * 2));
    const breathY = Math.sin(p * Math.PI * 2) * 1.5;
    bodyRef.current?.setAttribute("transform", `translate(0, ${breathY.toFixed(2)})`);

    const hipX = 110;
    const hipY = 108;
    const ankleX = lerp(90, 82, pull);
    const ankleY = lerp(128, 114, pull);
    const leg = solveTwoBoneIKVertical(hipX, hipY, ankleX, ankleY, 42, 41, false);

    bentLegRef.current?.setAttribute(
      "d",
      `M ${hipX} ${hipY} L ${leg.jx.toFixed(2)} ${leg.jy.toFixed(2)} L ${leg.ex.toFixed(2)} ${leg.ey.toFixed(2)}`
    );
    shoeRef.current?.setAttribute(
      "transform",
      `translate(${leg.ex.toFixed(2)}, ${leg.ey.toFixed(2)}) rotate(-115)`
    );

    const arm = solveTwoBoneIKVertical(108, 72, leg.ex, leg.ey, 25, 24, false);
    armRef.current?.setAttribute(
      "d",
      `M 108 72 L ${arm.jx.toFixed(2)} ${arm.jy.toFixed(2)} L ${arm.ex.toFixed(2)} ${arm.ey.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="110" cy="199" rx="28" ry="6" fill="#CBD5E1" opacity="0.6" />
        <g ref={bodyRef}>
          {/* Standing leg */}
          <line x1="112" y1="108" x2="112" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <g transform="translate(112, 190)">
            <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
            <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
          </g>
          {/* Bent back leg being stretched */}
          <path ref={bentLegRef} d="M 110 108 L 114 148 L 86 120" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <g ref={shoeRef} transform="translate(86, 120) rotate(-115)">
            <rect x="-4" y="-3" width="15" height="6" rx="3" fill="#E11D48" />
            <rect x="-4" y="1.5" width="15" height="2" rx="1" fill="#F1F5F9" />
          </g>
          {/* Torso & Head */}
          <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="101" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="111" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 100 46 C 100 34, 122 34, 122 46 Z" fill="url(#hairGrad)" />
          <path d="M 101 40 C 90 38, 82 46, 85 58 Z" fill="url(#hairGrad)" />
          {/* Hand reaching back to hold ankle */}
          <path ref={armRef} d="M 108 72 L 96 96 L 86 120" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Tumit ke Bokong • Dada Tetap Tegak
      </span>
    </div>
  );
}

// =============================================================================
// 5. HAMSTRING STANDING STRETCH (Front Heel Down, Hinge Forward Flat Back)
// =============================================================================
export function HamstringStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const upperRef = useRef<SVGGElement>(null);
  const armRef = useRef<SVGPathElement>(null);

  usePhaseAnimation(isPlaying, 3.4, (p) => {
    const hinge = easeInOutSine(0.5 - 0.5 * Math.cos(p * Math.PI * 2));
    const angle = hinge * 38;
    upperRef.current?.setAttribute("transform", `rotate(${angle.toFixed(2)} 104 108)`);

    const handX = lerp(110, 134, hinge);
    const handY = lerp(104, 136, hinge);
    armRef.current?.setAttribute(
      "d",
      `M 104 74 L ${lerp(104, 118, hinge).toFixed(2)} ${lerp(90, 108, hinge).toFixed(2)} L ${handX.toFixed(2)} ${handY.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="110" cy="199" rx="38" ry="6" fill="#CBD5E1" opacity="0.6" />
        {/* Back supporting leg (slightly bent) */}
        <path d="M 104 108 L 98 148 L 94 190" fill="none" stroke="url(#leggingsBackGrad)" strokeWidth="10" strokeLinecap="round" />
        <g transform="translate(94, 190)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#E11D48" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#F1F5F9" />
        </g>
        {/* Front straight leg with heel on floor & toes up */}
        <line x1="106" y1="108" x2="138" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10.5" strokeLinecap="round" />
        <g transform="translate(138, 190) rotate(-25)">
          <rect x="-5" y="0" width="17" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="17" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <g ref={upperRef}>
          <rect x="100" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="95" y="67" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="95" y="68" width="18" height="23" rx="6" fill="url(#braGrad)" />
          <rect x="95" y="99" width="18" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="105" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 94 46 C 94 34, 116 34, 116 46 Z" fill="url(#hairGrad)" />
          <path d="M 95 40 C 84 38, 76 46, 79 58 Z" fill="url(#hairGrad)" />
          <path ref={armRef} d="M 104 74 L 104 90 L 110 104" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tumit Depan Menapak • Condongkan Dada Lurus
      </span>
    </div>
  );
}

// =============================================================================
// 6. PEREGANGAN LEHER & BAHU (Gentle Head Tilt + Shoulder Rolls)
// =============================================================================
export function NeckShoulderStretchPose({ isPlaying }: { isPlaying: boolean }) {
  const headRef = useRef<SVGGElement>(null);
  const leftShoulderRef = useRef<SVGGElement>(null);
  const rightShoulderRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 4.4, (p) => {
    // 0..0.55 gentle neck tilt right -> center -> left, 0.55..1.00 shoulder roll circle
    let headRot = 0;
    let shX = 0;
    let shY = 0;

    if (p < 0.55) {
      headRot = Math.sin((p / 0.55) * Math.PI * 2) * 20;
    } else {
      const u = (p - 0.55) / 0.45;
      const orb = u * Math.PI * 2;
      shX = Math.sin(orb) * 2.5;
      shY = (Math.cos(orb) - 1) * 3.5;
    }

    headRef.current?.setAttribute("transform", `rotate(${headRot.toFixed(2)} 110 62)`);
    leftShoulderRef.current?.setAttribute("transform", `translate(${(-shX).toFixed(2)}, ${shY.toFixed(2)})`);
    rightShoulderRef.current?.setAttribute("transform", `translate(${shX.toFixed(2)}, ${shY.toFixed(2)})`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <ellipse cx="110" cy="199" rx="30" ry="6" fill="#CBD5E1" opacity="0.6" />
        <line x1="103" y1="106" x2="100" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
        <line x1="117" y1="106" x2="120" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
        <g transform="translate(100, 190)">
          <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>
        <g transform="translate(120, 190)">
          <rect x="-5" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="-5" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
        </g>

        <rect x="106" y="57" width="8" height="12" rx="4" fill="url(#skinGrad)" />
        <rect x="100" y="66" width="20" height="42" rx="8" fill="url(#skinGrad)" />
        <rect x="100" y="67" width="20" height="23" rx="6" fill="url(#braGrad)" />
        <rect x="100" y="98" width="20" height="5" rx="2.5" fill="#FB7185" />

        <g ref={leftShoulderRef}>
          <path d="M 99 71 L 94 94 L 94 114" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" />
        </g>
        <g ref={rightShoulderRef}>
          <path d="M 121 71 L 126 94 L 126 114" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" />
        </g>

        <g ref={headRef}>
          <circle cx="110" cy="48" r="12" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path d="M 113 36 C 123 36, 130 44, 127 55 Z" fill="url(#hairGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Miringkan Kepala Perlahan • Putar Bahu Rileks
      </span>
    </div>
  );
}

// =============================================================================
// 7. PERNAPASAN DIAFRAGMA DALAM (Seated Hand on Belly, 4s Inhale / 6s Exhale)
// =============================================================================
export function DiaphragmaticBreathingPose({ isPlaying }: { isPlaying: boolean }) {
  const auraRef = useRef<SVGCircleElement>(null);
  const bellyHandRef = useRef<SVGGElement>(null);
  const chestRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 6.0, (p) => {
    // 0..0.40 inhale (40%), 0.40..1.00 slow exhale (60%)
    const inhale = p < 0.4 ? easeInOutCubic(p / 0.4) : 1 - easeInOutSine((p - 0.4) / 0.6);

    auraRef.current?.setAttribute("r", (52 + inhale * 18).toFixed(2));
    auraRef.current?.setAttribute("opacity", (0.25 + inhale * 0.25).toFixed(2));
    bellyHandRef.current?.setAttribute("transform", `translate(0, ${(-inhale * 4).toFixed(2)})`);
    chestRef.current?.setAttribute("transform", `scale(${(1 + inhale * 0.04).toFixed(3)})`);
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <circle ref={auraRef} cx="110" cy="116" r="52" fill="#34D399" opacity="0.25" />
        <ellipse cx="110" cy="176" rx="48" ry="7" fill="#CBD5E1" opacity="0.55" />

        {/* Cross-legged seated legs */}
        <path d="M 102 146 Q 74 150 74 166 Q 92 172 110 168" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" />
        <path d="M 118 146 Q 146 150 146 166 Q 128 172 110 168" fill="none" stroke="url(#leggingsGrad)" strokeWidth="11" strokeLinecap="round" />

        <g ref={chestRef} style={{ transformOrigin: "110px 124px" }}>
          <rect x="106" y="88" width="8" height="12" rx="4" fill="url(#skinGrad)" />
          <rect x="99" y="98" width="22" height="48" rx="9" fill="url(#skinGrad)" />
          <rect x="99" y="99" width="22" height="24" rx="7" fill="url(#braGrad)" />
          <rect x="99" y="139" width="22" height="5" rx="2.5" fill="#FB7185" />
          <circle cx="110" cy="79" r="12" fill="url(#skinGrad)" />
          <path d="M 99 77 C 99 65, 121 65, 121 77 Z" fill="url(#hairGrad)" />
          <path d="M 113 67 C 123 67, 130 75, 127 86 Z" fill="url(#hairGrad)" />
        </g>

        {/* Left hand resting on chest, Right hand resting on belly rising with breath */}
        <path d="M 99 104 L 90 116 L 106 114" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={bellyHandRef}>
          <path d="M 121 104 L 128 124 L 111 131" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas 4 Detik • Hembuskan Perlahan 6 Detik
      </span>
    </div>
  );
}

// =============================================================================
// 8. PENDINGINAN & TARIK NAPAS (Standing Deep Breath Arm Sweep)
// =============================================================================
export function CoolingBreathingPose({ isPlaying }: { isPlaying: boolean }) {
  const auraRef = useRef<SVGCircleElement>(null);
  const leftArmRef = useRef<SVGPathElement>(null);
  const rightArmRef = useRef<SVGPathElement>(null);
  const bodyRef = useRef<SVGGElement>(null);

  usePhaseAnimation(isPlaying, 4.6, (p) => {
    const breath = p < 0.45 ? easeInOutCubic(p / 0.45) : 1 - easeInOutSine((p - 0.45) / 0.55);

    auraRef.current?.setAttribute("r", (48 + breath * 20).toFixed(2));
    auraRef.current?.setAttribute("opacity", (0.2 + breath * 0.25).toFixed(2));
    bodyRef.current?.setAttribute("transform", `translate(0, ${(-breath * 3).toFixed(2)})`);

    const angle = (12 + breath * 158) * (Math.PI / 180);
    const r = 43;
    const lHandX = 99 - r * Math.sin(angle);
    const lHandY = 71 + r * Math.cos(angle);
    const rHandX = 121 + r * Math.sin(angle);
    const rHandY = 71 + r * Math.cos(angle);

    const lArm = solveTwoBoneIK(99, 71, lHandX, lHandY, 25, 24, true);
    const rArm = solveTwoBoneIK(121, 71, rHandX, rHandY, 25, 24, false);

    leftArmRef.current?.setAttribute(
      "d",
      `M 99 71 L ${lArm.jx.toFixed(2)} ${lArm.jy.toFixed(2)} L ${lArm.ex.toFixed(2)} ${lArm.ey.toFixed(2)}`
    );
    rightArmRef.current?.setAttribute(
      "d",
      `M 121 71 L ${rArm.jx.toFixed(2)} ${rArm.jy.toFixed(2)} L ${rArm.ex.toFixed(2)} ${rArm.ey.toFixed(2)}`
    );
  });

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg viewBox="0 0 220 220" className="w-full h-48 sm:h-56 filter drop-shadow-xs">
        <AvatarDefs />
        <circle ref={auraRef} cx="110" cy="104" r="48" fill="#34D399" opacity="0.2" />
        <ellipse cx="110" cy="199" rx="34" ry="6" fill="#CBD5E1" opacity="0.6" />
        <g ref={bodyRef}>
          <line x1="103" y1="106" x2="96" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <line x1="117" y1="106" x2="124" y2="190" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <g transform="translate(96, 190)">
            <rect x="-11" y="0" width="16" height="6" rx="3" fill="#F43F5E" />
            <rect x="-11" y="4.5" width="16" height="2" rx="1" fill="#FFFFFF" />
          </g>
          <g transform="translate(124, 190)">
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
          <path ref={leftArmRef} d="M 99 71 L 94 94 L 90 113" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path ref={rightArmRef} d="M 121 71 L 126 94 L 130 113" fill="none" stroke="url(#skinGrad)" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Napas Rentang Tangan ke Atas • Hembuskan Rileks
      </span>
    </div>
  );
}
