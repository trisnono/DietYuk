import React from "react";

interface ExercisePoseAvatarProps {
  exerciseName: string;
  isPlaying: boolean;
  isLowImpact?: boolean;
}

/**
 * High-fidelity 2D illustrated female fitness avatar poses
 * Matches the user reference image style:
 * - Brunette ponytail hair
 * - Coral/pink sports crop top
 * - Pink waistband accent
 * - Charcoal/dark grey fitted workout leggings
 * - Pink athletic sneakers with white soles
 * - Clean gym mat for floor exercises
 * - Fluid, anatomically correct multi-part animations
 */
export function ExercisePoseAvatar({
  exerciseName,
  isPlaying,
  isLowImpact = false,
}: ExercisePoseAvatarProps) {
  const norm = exerciseName.toLowerCase();

  // 1. BICYCLE CRUNCHES
  if (norm.includes("bicycle")) {
    return <BicycleCrunchPose isPlaying={isPlaying} />;
  }

  // 2. ARM CIRCLES & TORSO TWISTS
  if (norm.includes("arm circle") || norm.includes("torso twist")) {
    return <ArmCirclesTorsoTwistPose isPlaying={isPlaying} />;
  }

  // 3. RUSSIAN TWISTS
  if (norm.includes("russian twist")) {
    return <RussianTwistPose isPlaying={isPlaying} />;
  }

  // 4. LEG RAISES
  if (norm.includes("leg raise")) {
    return <LegRaisePose isPlaying={isPlaying} />;
  }

  // 5. SQUATS (Bodyweight Squats, Sumo Squats)
  if (norm.includes("squat")) {
    return <SquatPose isPlaying={isPlaying} isSumo={norm.includes("sumo")} />;
  }

  // 6. PLANK & PLANK HIP DIPS
  if (norm.includes("plank")) {
    return <PlankPose isPlaying={isPlaying} isDips={norm.includes("dip")} />;
  }

  // 7. MOUNTAIN CLIMBERS
  if (norm.includes("mountain climber")) {
    return <MountainClimberPose isPlaying={isPlaying} />;
  }

  // 8. JUMPING JACKS & BURPEES
  if (norm.includes("jumping jack") || norm.includes("burpee")) {
    return <JumpingJackPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }

  // 9. HIGH KNEES & JOGGING DI TEMPAT
  if (norm.includes("high knee") || norm.includes("jogging")) {
    return <HighKneesPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }

  // 10. ALTERNATING LUNGES
  if (norm.includes("lunge")) {
    return <LungePose isPlaying={isPlaying} />;
  }

  // 11. GLUTE BRIDGES
  if (norm.includes("bridge")) {
    return <GluteBridgePose isPlaying={isPlaying} />;
  }

  // 12. COBRA STRETCH
  if (norm.includes("cobra")) {
    return <CobraStretchPose isPlaying={isPlaying} />;
  }

  // 13. CAT-COW & CHILD'S POSE
  if (norm.includes("cat-cow") || norm.includes("child")) {
    return <CatCowChildPose isPlaying={isPlaying} isChild={norm.includes("child")} />;
  }

  // 14. PERNAPASAN & PENDINGINAN
  if (norm.includes("napas") || norm.includes("pendinginan")) {
    return <BreathingCoolPose isPlaying={isPlaying} />;
  }

  // Default: Standing athletic stretch / posture
  return <DefaultAthleticPose isPlaying={isPlaying} />;
}

// =============================================================================
// REUSABLE SVG DEFS & PALETTE
// =============================================================================
function AvatarDefs() {
  return (
    <defs>
      <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F8CBAE" />
        <stop offset="100%" stopColor="#E5A684" />
      </linearGradient>

      <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#5A3520" />
        <stop offset="100%" stopColor="#381E10" />
      </linearGradient>

      <linearGradient id="braGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#FB7185" />
        <stop offset="100%" stopColor="#E11D48" />
      </linearGradient>

      <linearGradient id="leggingsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3F3F46" />
        <stop offset="100%" stopColor="#18181B" />
      </linearGradient>

      <linearGradient id="matGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#A5B4FC" />
        <stop offset="50%" stopColor="#818CF8" />
        <stop offset="100%" stopColor="#6366F1" />
      </linearGradient>
    </defs>
  );
}

// =============================================================================
// 1. BICYCLE CRUNCH POSE (Berbaring telentang di matras, kaki mengayuh)
// =============================================================================
function BicycleCrunchPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 280 180"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />

        {/* Yoga Mat on Floor */}
        <rect x="20" y="146" width="240" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />
        <rect x="25" y="152" width="230" height="2" rx="1" fill="#4F46E5" opacity="0.4" />

        {/* Main Supine Character Group */}
        <g transform="translate(10, 5)">
          {/* Back & Torso Resting / Angled */}
          <path
            d="M 52 135 C 50 120, 68 108, 92 112 C 105 114, 118 126, 126 138 Z"
            fill="url(#skinGrad)"
          />

          {/* Sports Bra Upper Torso */}
          <path
            d="M 58 126 C 65 114, 82 110, 96 114 C 98 122, 94 130, 88 134 C 74 132, 64 130, 58 126 Z"
            fill="url(#braGrad)"
          />

          {/* Head & Ponytail (Lifted off mat) */}
          <g
            style={{
              animation: isPlaying ? "dy-crunch-head 1.8s ease-in-out infinite" : "none",
              transformOrigin: "48px 115px",
            }}
          >
            {/* Ponytail resting back */}
            <path d="M 40 120 C 32 125, 24 132, 22 142 C 28 138, 38 132, 42 125 Z" fill="url(#hairGrad)" />
            {/* Head Base */}
            <circle cx="50" cy="112" r="13" fill="url(#skinGrad)" />
            {/* Hair Cap & Tie */}
            <path d="M 40 110 C 40 98, 58 98, 62 108 C 55 105, 45 106, 40 110 Z" fill="url(#hairGrad)" />
            <circle cx="41" cy="118" r="3" fill="#FB7185" />

            {/* Arms behind head - Left & Right Elbows */}
            <path
              d="M 60 118 C 65 108, 72 96, 76 88 C 78 86, 82 88, 80 94 C 74 104, 68 116, 62 122 Z"
              fill="url(#skinGrad)"
            />
          </g>

          {/* Waist & Pelvis (Charcoal Leggings) */}
          <path
            d="M 104 130 C 112 125, 126 126, 134 134 C 130 144, 114 146, 104 142 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Pink Waistband */}
          <rect x="102" y="127" width="16" height="4" rx="2" fill="#FB7185" transform="rotate(-15 102 127)" />

          {/* LEFT LEG (Pumping Knee Toward Chest) */}
          <g
            style={{
              animation: isPlaying ? "dy-bicycle-leg-left 1.8s ease-in-out infinite" : "none",
              transformOrigin: "128px 135px",
            }}
          >
            {/* Thigh bending up */}
            <path
              d="M 126 134 C 132 118, 142 98, 154 84 C 160 88, 155 98, 144 116 C 138 128, 134 138, 128 140 Z"
              fill="url(#leggingsGrad)"
            />
            {/* Knee cap accent */}
            <circle cx="154" cy="85" r="7" fill="#27272A" />
            {/* Calf bending down */}
            <path
              d="M 154 86 C 162 95, 172 108, 180 120 C 176 124, 168 118, 158 104 C 150 94, 148 88, 154 86 Z"
              fill="url(#leggingsGrad)"
            />
            {/* Left Shoe */}
            <path d="M 178 120 L 190 124 L 188 130 L 174 126 Z" fill="#F43F5E" />
            <rect x="175" y="127" width="15" height="3" rx="1.5" fill="#FFFFFF" transform="rotate(15 175 127)" />
          </g>

          {/* RIGHT LEG (Extended Straight Forward) */}
          <g
            style={{
              animation: isPlaying ? "dy-bicycle-leg-right 1.8s ease-in-out infinite" : "none",
              transformOrigin: "128px 135px",
            }}
          >
            {/* Thigh extending forward */}
            <path
              d="M 128 138 C 148 134, 175 132, 202 128 C 204 134, 198 138, 170 144 C 148 148, 134 146, 128 138 Z"
              fill="url(#leggingsGrad)"
            />
            {/* Calf extending forward */}
            <path
              d="M 200 128 C 218 126, 236 124, 248 122 C 250 126, 246 130, 230 134 C 214 136, 198 134, 200 128 Z"
              fill="url(#leggingsGrad)"
            />
            {/* Right Shoe */}
            <path d="M 248 122 L 260 120 L 261 126 L 246 128 Z" fill="#F43F5E" />
            <rect x="247" y="126" width="14" height="2.5" rx="1.2" fill="#FFFFFF" />
          </g>

          {/* Crossing Arm (Right Elbow Driving Towards Bent Left Knee) */}
          <g
            style={{
              animation: isPlaying ? "dy-bicycle-elbow 1.8s ease-in-out infinite" : "none",
              transformOrigin: "85px 120px",
            }}
          >
            <path
              d="M 78 118 C 90 108, 110 98, 128 92 C 132 94, 130 99, 120 106 C 104 114, 88 124, 78 126 Z"
              fill="url(#skinGrad)"
            />
            {/* Curved Motion Streamlines */}
            <path
              d="M 132 86 Q 146 80 156 82"
              fill="none"
              stroke="#A855F7"
              strokeWidth="2.5"
              strokeDasharray="4 3"
              strokeLinecap="round"
              className={isPlaying ? "animate-pulse" : ""}
            />
          </g>
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Siku Kanan ⇄ Lutut Kiri Bergantian
      </span>
    </div>
  );
}

// =============================================================================
// 2. ARM CIRCLES & TORSO TWISTS POSE (Berdiri, tangan lurus ke samping memutar)
// =============================================================================
function ArmCirclesTorsoTwistPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 240 220"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />

        {/* Ground Shadow */}
        <ellipse cx="120" cy="198" rx="48" ry="7" fill="#CBD5E1" opacity="0.6" />

        {/* Dynamic Rotation Arc Guide at Waist */}
        <path
          d="M 80 120 Q 120 134 160 120"
          fill="none"
          stroke="#10B981"
          strokeWidth="3"
          strokeDasharray="5 4"
          strokeLinecap="round"
          className={isPlaying ? "animate-pulse" : ""}
        />
        <polygon points="163,118 156,114 158,124" fill="#10B981" />

        {/* Legs & Pelvis (Standing Stable & Grounded) */}
        <g>
          {/* Left Leg */}
          <path
            d="M 106 122 C 103 140, 100 162, 102 184 L 112 184 C 114 162, 115 140, 114 122 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Left Shoe */}
          <path d="M 98 188 C 98 184, 112 184, 114 188 L 115 195 L 96 195 Z" fill="#F43F5E" />
          <rect x="96" y="194" width="19" height="3" rx="1.5" fill="#FFFFFF" />

          {/* Right Leg */}
          <path
            d="M 126 122 C 125 140, 126 162, 128 184 L 138 184 C 140 162, 137 140, 134 122 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Right Shoe */}
          <path d="M 126 188 C 126 184, 140 184, 142 188 L 144 195 L 125 195 Z" fill="#F43F5E" />
          <rect x="125" y="194" width="19" height="3" rx="1.5" fill="#FFFFFF" />

          {/* Pelvis & Pink Waistband */}
          <path d="M 104 108 C 100 114, 102 122, 106 124 L 134 124 C 138 122, 140 114, 136 108 Z" fill="url(#leggingsGrad)" />
          <rect x="105" y="105" width="30" height="4.5" rx="2" fill="#FB7185" />
        </g>

        {/* UPPER BODY TWISTING (Torso, Head, Outstretched Arms) */}
        <g
          style={{
            animation: isPlaying ? "dy-torso-full-twist 2.4s ease-in-out infinite" : "none",
            transformOrigin: "120px 115px",
          }}
        >
          {/* Midriff Skin */}
          <path d="M 108 92 C 107 98, 106 102, 107 106 L 133 106 C 134 102, 133 98, 132 92 Z" fill="url(#skinGrad)" />

          {/* Pink Sports Crop Top */}
          <path
            d="M 104 70 C 102 78, 103 86, 106 92 L 134 92 C 137 86, 138 78, 136 70 C 130 72, 110 72, 104 70 Z"
            fill="url(#braGrad)"
          />
          {/* Straps */}
          <rect x="108" y="58" width="5" height="13" rx="2" fill="url(#braGrad)" />
          <rect x="127" y="58" width="5" height="13" rx="2" fill="url(#braGrad)" />

          {/* Chest & Neck */}
          <path d="M 112 56 L 109 70 C 114 71, 126 71, 131 70 L 128 56 Z" fill="url(#skinGrad)" />
          <rect x="115" y="44" width="10" height="14" rx="4" fill="url(#skinGrad)" />

          {/* Head & Ponytail */}
          <ellipse cx="120" cy="36" rx="11" ry="13" fill="url(#skinGrad)" />
          {/* Hair Cap & Bangs */}
          <path d="M 109 34 C 109 22, 131 22, 131 34 C 128 29, 116 28, 109 34 Z" fill="url(#hairGrad)" />
          {/* Ponytail swept with motion */}
          <path d="M 120 25 C 130 25, 142 32, 140 46 C 138 52, 130 58, 126 60 C 128 50, 128 38, 120 28 Z" fill="url(#hairGrad)" />
          <circle cx="120" cy="24" r="3.5" fill="#FB7185" />

          {/* FULLY EXTENDED HORIZONTAL ARMS (As per instructions!) */}
          {/* Left Outstretched Arm with Circular Hand Trail */}
          <g
            style={{
              animation: isPlaying ? "dy-arm-circle-orbit 1.6s linear infinite" : "none",
              transformOrigin: "105px 65px",
            }}
          >
            <path
              d="M 105 62 L 36 62 C 32 62, 32 68, 36 68 L 105 68 Z"
              fill="url(#skinGrad)"
            />
            {/* Left Hand */}
            <circle cx="32" cy="65" r="5" fill="url(#skinGrad)" />
            {/* Rotation Arrow Guide on Left Hand */}
            <circle
              cx="32"
              cy="65"
              r="10"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="2"
              strokeDasharray="4 3"
              className={isPlaying ? "animate-spin" : ""}
            />
          </g>

          {/* Right Outstretched Arm with Circular Hand Trail */}
          <g
            style={{
              animation: isPlaying ? "dy-arm-circle-orbit 1.6s linear infinite" : "none",
              transformOrigin: "135px 65px",
            }}
          >
            <path
              d="M 135 62 L 204 62 C 208 62, 208 68, 204 68 L 135 68 Z"
              fill="url(#skinGrad)"
            />
            {/* Right Hand */}
            <circle cx="208" cy="65" r="5" fill="url(#skinGrad)" />
            {/* Rotation Arrow Guide on Right Hand */}
            <circle
              cx="208"
              cy="65"
              r="10"
              fill="none"
              stroke="#0EA5E9"
              strokeWidth="2"
              strokeDasharray="4 3"
              className={isPlaying ? "animate-spin" : ""}
            />
          </g>
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Rentangkan Tangan Lurus • Putar Pinggang Santai
      </span>
    </div>
  );
}

// =============================================================================
// 3. SQUAT POSE (Menekuk lutut 90 derajat, bokong turun ke belakang)
// =============================================================================
function SquatPose({ isPlaying, isSumo }: { isPlaying: boolean; isSumo?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse cx="110" cy="195" rx={isSumo ? "55" : "44"} ry="6" fill="#CBD5E1" opacity="0.6" />

        {/* Up-Down Motion Arrow Guide */}
        <g className="text-emerald-500">
          <line x1="180" y1="90" x2="180" y2="150" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="180,154 175,145 185,145" fill="#10B981" />
          <polygon points="180,86 175,95 185,95" fill="#10B981" />
        </g>

        {/* Full Squatting Body Motion */}
        <g
          style={{
            animation: isPlaying ? "dy-squat-cycle 2.2s ease-in-out infinite" : "none",
            transformOrigin: "110px 195px",
          }}
        >
          {/* Feet */}
          <rect x={isSumo ? "65" : "80"} y="188" width="22" height="6" rx="3" fill="#F43F5E" />
          <rect x={isSumo ? "65" : "80"} y="192" width="22" height="2" rx="1" fill="#FFFFFF" />

          <rect x={isSumo ? "133" : "118"} y="188" width="22" height="6" rx="3" fill="#F43F5E" />
          <rect x={isSumo ? "133" : "118"} y="192" width="22" height="2" rx="1" fill="#FFFFFF" />

          {/* Calves & Bending Thighs */}
          <path
            d={`M ${isSumo ? "75" : "90"} 190 L ${isSumo ? "65" : "80"} 148 L ${isSumo ? "85" : "100"} 122 L ${isSumo ? "105" : "110"} 122 L ${isSumo ? "90" : "98"} 155 Z`}
            fill="url(#leggingsGrad)"
          />
          <path
            d={`M ${isSumo ? "145" : "130"} 190 L ${isSumo ? "155" : "140"} 148 L ${isSumo ? "135" : "120"} 122 L ${isSumo ? "115" : "110"} 122 L ${isSumo ? "130" : "122"} 155 Z`}
            fill="url(#leggingsGrad)"
          />

          {/* Pelvis & Waistband */}
          <path d="M 94 112 C 90 120, 94 128, 100 130 L 120 130 C 126 128, 130 120, 126 112 Z" fill="url(#leggingsGrad)" />
          <rect x="95" y="110" width="30" height="4" rx="2" fill="#FB7185" />

          {/* Torso & Bra */}
          <path d="M 98 94 L 96 110 L 124 110 L 122 94 Z" fill="url(#skinGrad)" />
          <path d="M 95 72 C 94 82, 96 90, 98 96 L 122 96 C 124 90, 126 82, 125 72 Z" fill="url(#braGrad)" />

          {/* Arms Clasping Forward for Balance (Classic Athletic Squat Form) */}
          <path
            d="M 96 74 C 90 84, 96 98, 110 98 C 124 98, 130 84, 124 74"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="9"
            strokeLinecap="round"
          />

          {/* Head & Ponytail */}
          <rect x="105" y="56" width="10" height="14" rx="4" fill="url(#skinGrad)" />
          <circle cx="110" cy="48" r="13" fill="url(#skinGrad)" />
          <path d="M 99 46 C 99 34, 121 34, 121 46 Z" fill="url(#hairGrad)" />
          <path d="M 112 36 C 122 36, 132 44, 130 56 C 128 62, 120 66, 116 68 Z" fill="url(#hairGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Dorong Pinggul ke Belakang • Paha Sejajar Lantai
      </span>
    </div>
  );
}

// =============================================================================
// 4. RUSSIAN TWIST POSE (Duduk condong 45 derajat di matras memutar tangan)
// =============================================================================
function RussianTwistPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 180"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        {/* Mat */}
        <rect x="25" y="146" width="210" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />

        {/* Seated Pelvis & Legs bent */}
        <g>
          {/* Pelvis on mat */}
          <ellipse cx="95" cy="142" rx="18" ry="10" fill="url(#leggingsGrad)" />

          {/* Bent Thighs & Calves */}
          <path
            d="M 98 140 C 114 130, 135 110, 154 100 C 158 104, 154 112, 138 124 C 124 136, 108 144, 98 140 Z"
            fill="url(#leggingsGrad)"
          />
          <path
            d="M 154 100 C 168 114, 178 130, 186 144 L 176 146 C 168 132, 160 120, 150 106 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Feet grounded */}
          <rect x="178" y="142" width="22" height="6" rx="3" fill="#F43F5E" />
          <rect x="178" y="146" width="22" height="2" rx="1" fill="#FFFFFF" />
        </g>

        {/* Torso Angled 45 deg & Twisting Side-to-Side */}
        <g
          style={{
            animation: isPlaying ? "dy-russian-twist-action 2s ease-in-out infinite" : "none",
            transformOrigin: "95px 140px",
          }}
        >
          {/* Pink Waistband */}
          <rect x="85" y="130" width="20" height="4.5" rx="2" fill="#FB7185" transform="rotate(-35 85 130)" />

          {/* Torso leaning back 45 deg */}
          <path
            d="M 90 134 L 56 94 C 54 84, 68 76, 78 82 L 104 126 Z"
            fill="url(#skinGrad)"
          />
          {/* Sports Bra */}
          <path
            d="M 68 82 C 60 90, 68 102, 78 106 L 90 94 C 84 88, 76 82, 68 82 Z"
            fill="url(#braGrad)"
          />

          {/* Head & Ponytail */}
          <circle cx="50" cy="74" r="12" fill="url(#skinGrad)" />
          <path d="M 40 72 C 40 60, 60 60, 60 72 Z" fill="url(#hairGrad)" />
          <path d="M 38 78 C 30 84, 24 94, 22 102 C 28 98, 36 90, 42 82 Z" fill="url(#hairGrad)" />

          {/* Arms Clasping & Rotating Side-to-Side */}
          <g
            style={{
              animation: isPlaying ? "dy-twist-hands 2s ease-in-out infinite" : "none",
              transformOrigin: "75px 95px",
            }}
          >
            <path
              d="M 72 88 C 84 96, 98 106, 105 116 C 102 120, 94 116, 84 104 C 76 96, 68 92, 72 88 Z"
              fill="url(#skinGrad)"
            />
            {/* Clasp Hands with Glowing Direction Arrow */}
            <circle cx="106" cy="116" r="6" fill="url(#skinGrad)" />
            <path
              d="M 94 122 Q 106 130 118 122"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="3 2"
            />
          </g>
        </g>
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        Duduk 45° • Putar Bahu Kiri & Kanan
      </span>
    </div>
  );
}

// =============================================================================
// 5. LEG RAISE POSE (Berbaring telentang mengangkat kedua kaki 90 derajat)
// =============================================================================
function LegRaisePose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 190"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        {/* Mat */}
        <rect x="20" y="152" width="220" height="9" rx="4.5" fill="url(#matGrad)" opacity="0.9" />

        {/* Torso & Head Lying Flat */}
        <g>
          {/* Flat Back on Mat */}
          <rect x="50" y="140" width="70" height="14" rx="6" fill="url(#skinGrad)" />
          {/* Bra */}
          <rect x="62" y="140" width="30" height="14" rx="4" fill="url(#braGrad)" />
          {/* Head & Ponytail */}
          <circle cx="44" cy="144" r="11" fill="url(#skinGrad)" />
          <path d="M 34 144 C 34 135, 52 135, 52 144 Z" fill="url(#hairGrad)" />
          <path d="M 32 148 C 24 150, 18 156, 16 160 C 22 158, 28 154, 34 150 Z" fill="url(#hairGrad)" />
          {/* Hands Beside Hips */}
          <rect x="100" y="145" width="24" height="6" rx="3" fill="url(#skinGrad)" />
        </g>

        {/* LEGS RAISING 0 DEG TO 85 DEG */}
        <g
          style={{
            animation: isPlaying ? "dy-leg-raise-cycle 2.5s ease-in-out infinite" : "none",
            transformOrigin: "120px 146px",
          }}
        >
          {/* Thighs */}
          <path d="M 118 142 L 180 142 C 182 148, 178 152, 118 152 Z" fill="url(#leggingsGrad)" />
          {/* Calves */}
          <path d="M 180 142 L 235 142 C 236 148, 234 152, 180 152 Z" fill="url(#leggingsGrad)" />
          {/* Shoes */}
          <path d="M 235 138 L 247 138 L 247 152 L 235 152 Z" fill="#F43F5E" />
          <rect x="235" y="150" width="13" height="3" rx="1.5" fill="#FFFFFF" />

          {/* Elevation Motion Arc */}
          <path
            d="M 235 135 A 115 115 0 0 0 135 35"
            fill="none"
            stroke="#10B981"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            className={isPlaying ? "animate-pulse" : ""}
          />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Angkat Kaki Lurus 90° • Kunci Otot Perut
      </span>
    </div>
  );
}

// =============================================================================
// 6. PLANK & PLANK HIP DIPS POSE (Posisi lengan bawah di matras)
// =============================================================================
function PlankPose({ isPlaying, isDips }: { isPlaying: boolean; isDips?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 170"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="142" width="210" height="8" rx="4" fill="url(#matGrad)" opacity="0.9" />

        {/* Forearm Plank Figure */}
        <g
          style={{
            animation: isPlaying
              ? isDips
                ? "dy-plank-hip-dips 1.8s ease-in-out infinite"
                : "dy-plank-hold-tension 2s ease-in-out infinite"
              : "none",
            transformOrigin: "70px 138px",
          }}
        >
          {/* Forearms on Mat */}
          <rect x="60" y="134" width="28" height="8" rx="4" fill="url(#skinGrad)" />
          {/* Upper Arm Vertical */}
          <rect x="74" y="98" width="8" height="38" rx="4" fill="url(#skinGrad)" />

          {/* Head & Ponytail */}
          <circle cx="68" cy="88" r="11" fill="url(#skinGrad)" />
          <path d="M 58 86 C 58 76, 78 76, 78 86 Z" fill="url(#hairGrad)" />
          <path d="M 72 82 C 80 82, 86 88, 86 96 C 82 94, 76 90, 72 86 Z" fill="url(#hairGrad)" />

          {/* Straight Torso (Sports Bra) */}
          <path
            d="M 78 96 L 140 106 L 138 120 L 76 110 Z"
            fill="url(#braGrad)"
          />

          {/* Legs & Glutes (Charcoal Leggings) */}
          <path
            d="M 138 106 L 210 126 C 214 130, 212 136, 206 138 L 136 120 Z"
            fill="url(#leggingsGrad)"
          />
          {/* Pink Waistband */}
          <rect x="136" y="105" width="4.5" height="15" rx="2" fill="#FB7185" />

          {/* Feet on Toes */}
          <path d="M 210 126 L 222 138 L 214 142 L 206 136 Z" fill="#F43F5E" />
          <rect x="212" y="138" width="11" height="3" rx="1.5" fill="#FFFFFF" transform="rotate(45 212 138)" />
        </g>

        {isDips && (
          <path
            d="M 130 92 Q 138 84 146 92"
            fill="none"
            stroke="#EC4899"
            strokeWidth="3"
            strokeLinecap="round"
            className="animate-pulse"
          />
        )}
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        {isDips ? "Sentuhkan Pinggul Kanan & Kiri" : "Kencangkan Perut • Tubuh Lurus Satu Garis"}
      </span>
    </div>
  );
}

// =============================================================================
// 7. MOUNTAIN CLIMBERS POSE (High plank dengan lutut memompa cepat)
// =============================================================================
function MountainClimberPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 170"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="142" width="210" height="8" rx="4" fill="url(#matGrad)" opacity="0.9" />

        {/* High Plank Hands */}
        <rect x="68" y="136" width="14" height="6" rx="3" fill="url(#skinGrad)" />
        <path d="M 72 136 L 82 85 L 90 86 L 80 136 Z" fill="url(#skinGrad)" />

        {/* Head */}
        <circle cx="78" cy="74" r="11" fill="url(#skinGrad)" />
        <path d="M 68 72 C 68 62, 88 62, 88 72 Z" fill="url(#hairGrad)" />

        {/* Torso */}
        <path d="M 84 86 L 140 100 L 138 114 L 82 100 Z" fill="url(#braGrad)" />

        {/* Left Knee Driving Fast Forward */}
        <g
          style={{
            animation: isPlaying ? "dy-climber-knee-left 0.8s ease-in-out infinite" : "none",
            transformOrigin: "140px 105px",
          }}
        >
          <path d="M 140 102 L 108 118 L 114 126 L 144 110 Z" fill="url(#leggingsGrad)" />
          <path d="M 108 118 L 122 136 L 116 140 L 104 122 Z" fill="url(#leggingsGrad)" />
          <rect x="114" y="136" width="12" height="5" rx="2" fill="#F43F5E" />
        </g>

        {/* Right Leg Extended Back */}
        <path d="M 140 104 L 208 132 L 204 138 L 138 112 Z" fill="url(#leggingsGrad)" opacity="0.7" />
        <rect x="206" y="132" width="12" height="6" rx="3" fill="#F43F5E" opacity="0.8" />
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Tarik Lutut Cepat ke Arah Dada
      </span>
    </div>
  );
}

// =============================================================================
// 8. JUMPING JACKS POSE (Melompat buka tutup tangan dan kaki)
// =============================================================================
function JumpingJackPose({ isPlaying, isLowImpact }: { isPlaying: boolean; isLowImpact?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse cx="110" cy="200" rx="48" ry="7" fill="#CBD5E1" opacity="0.6" />

        <g
          style={{
            animation: isPlaying ? "dy-jumping-jack-cycle 1.1s ease-in-out infinite" : "none",
            transformOrigin: "110px 120px",
          }}
        >
          {/* Head & Ponytail */}
          <circle cx="110" cy="46" r="12" fill="url(#skinGrad)" />
          <path d="M 99 44 C 99 32, 121 32, 121 44 Z" fill="url(#hairGrad)" />
          <path d="M 112 34 C 122 34, 130 42, 128 54 Z" fill="url(#hairGrad)" />

          {/* Torso & Sports Bra */}
          <rect x="100" y="66" width="20" height="40" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="24" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="98" width="18" height="4" rx="2" fill="#FB7185" />

          {/* Arms Sweeping Wide Overhead */}
          <path
            d="M 101 72 Q 62 52 50 30"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M 119 72 Q 158 52 170 30"
            fill="none"
            stroke="url(#skinGrad)"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Legs Opening Wide */}
          <line x1="104" y1="106" x2={isLowImpact ? "85" : "70"} y2="194" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <line x1="116" y1="106" x2={isLowImpact ? "135" : "150"} y2="194" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />

          {/* Shoes */}
          <rect x={isLowImpact ? "75" : "60"} y="190" width="18" height="6" rx="3" fill="#F43F5E" />
          <rect x={isLowImpact ? "127" : "142"} y="190" width="18" height="6" rx="3" fill="#F43F5E" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-amber-500 tracking-wider uppercase mt-1">
        {isLowImpact ? "Langkah Kaki Samping Mantap" : "Buka Tutup Kaki & Tepuk Tangan di Atas"}
      </span>
    </div>
  );
}

// =============================================================================
// 9. HIGH KNEES / JOGGING POSE (Lari angkat lutut tinggi)
// =============================================================================
function HighKneesPose({ isPlaying, isLowImpact }: { isPlaying: boolean; isLowImpact?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 220 220"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse cx="110" cy="198" rx="42" ry="6" fill="#CBD5E1" opacity="0.6" />

        <g
          style={{
            animation: isPlaying ? "dy-high-knees-bounce 0.8s ease-in-out infinite" : "none",
            transformOrigin: "110px 120px",
          }}
        >
          {/* Head & Ponytail Bouncing */}
          <circle cx="110" cy="46" r="12" fill="url(#skinGrad)" />
          <path d="M 99 44 C 99 32, 121 32, 121 44 Z" fill="url(#hairGrad)" />
          <path d="M 112 34 C 122 34, 134 42, 130 56 Z" fill="url(#hairGrad)" />

          {/* Torso */}
          <rect x="101" y="66" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="68" width="18" height="24" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="100" width="18" height="4" rx="2" fill="#FB7185" />

          {/* Arms in Running Form */}
          <path d="M 101 74 L 84 92 L 72 82" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" />
          <path d="M 119 74 L 136 92 L 148 102" fill="none" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" />

          {/* High Knee (Left Leg Bent 90 deg at Waist) */}
          <path
            d="M 104 108 L 74 116 L 82 154"
            fill="none"
            stroke="url(#leggingsGrad)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect x="76" y="152" width="16" height="6" rx="3" fill="#F43F5E" />

          {/* Standing Leg (Right Leg) */}
          <line x1="114" y1="108" x2="118" y2="192" stroke="url(#leggingsGrad)" strokeWidth="9" strokeLinecap="round" />
          <rect x="112" y="190" width="18" height="6" rx="3" fill="#F43F5E" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Angkat Lutut Setinggi Pinggang
      </span>
    </div>
  );
}

// =============================================================================
// 10. ALTERNATING LUNGES POSE
// =============================================================================
function LungePose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 240 200"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse cx="120" cy="186" rx="60" ry="7" fill="#CBD5E1" opacity="0.6" />

        <g
          style={{
            animation: isPlaying ? "dy-lunge-dip 2.2s ease-in-out infinite" : "none",
            transformOrigin: "120px 180px",
          }}
        >
          {/* Head & Torso Upright */}
          <circle cx="110" cy="50" r="12" fill="url(#skinGrad)" />
          <path d="M 99 48 C 99 36, 121 36, 121 48 Z" fill="url(#hairGrad)" />
          <path d="M 112 38 C 122 38, 130 46, 128 58 Z" fill="url(#hairGrad)" />

          <rect x="101" y="70" width="18" height="38" rx="8" fill="url(#skinGrad)" />
          <rect x="101" y="72" width="18" height="24" rx="6" fill="url(#braGrad)" />
          <rect x="101" y="100" width="18" height="4" rx="2" fill="#FB7185" />

          {/* Hands on Hips */}
          <path d="M 101 78 L 88 96 L 98 102" fill="none" stroke="url(#skinGrad)" strokeWidth="6" strokeLinecap="round" />
          <path d="M 119 78 L 132 96 L 122 102" fill="none" stroke="url(#skinGrad)" strokeWidth="6" strokeLinecap="round" />

          {/* Front Leg Bent 90 deg */}
          <path d="M 104 106 L 68 126 L 70 178" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <rect x="62" y="176" width="20" height="6" rx="3" fill="#F43F5E" />

          {/* Back Leg Dropping Down 90 deg */}
          <path d="M 114 106 L 148 140 L 152 178" fill="none" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <rect x="148" y="172" width="14" height="6" rx="3" fill="#F43F5E" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Langkah ke Depan • Lutut Turun 90°
      </span>
    </div>
  );
}

// =============================================================================
// 11. GLUTE BRIDGE POSE
// =============================================================================
function GluteBridgePose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 170"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="142" width="210" height="8" rx="4" fill="url(#matGrad)" opacity="0.9" />

        {/* Head & Shoulders on Mat */}
        <circle cx="56" cy="136" r="11" fill="url(#skinGrad)" />
        <rect x="66" y="132" width="24" height="12" rx="4" fill="url(#braGrad)" />

        {/* Bridge Thrusting Hips Up */}
        <g
          style={{
            animation: isPlaying ? "dy-bridge-thrust 2s ease-in-out infinite" : "none",
            transformOrigin: "80px 138px",
          }}
        >
          {/* Torso & Pelvis line lifting up */}
          <path d="M 76 136 L 138 98 L 144 110 L 82 144 Z" fill="url(#braGrad)" />
          <path d="M 138 98 L 180 120 L 174 130 L 134 110 Z" fill="url(#leggingsGrad)" />

          {/* Lower legs to feet flat on mat */}
          <path d="M 180 120 L 184 142" stroke="url(#leggingsGrad)" strokeWidth="10" strokeLinecap="round" />
          <rect x="178" y="138" width="20" height="6" rx="3" fill="#F43F5E" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-indigo-500 tracking-wider uppercase mt-1">
        Angkat Pinggul • Remas Bokong di Titik Tertinggi
      </span>
    </div>
  );
}

// =============================================================================
// 12. COBRA STRETCH POSE
// =============================================================================
function CobraStretchPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 170"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="142" width="210" height="8" rx="4" fill="url(#matGrad)" opacity="0.9" />

        {/* Legs flat on mat */}
        <path d="M 118 138 L 220 140 L 220 146 L 118 144 Z" fill="url(#leggingsGrad)" />
        <rect x="216" y="138" width="16" height="5" rx="2" fill="#F43F5E" />

        {/* Chest Arching Up (Cobra) */}
        <g
          style={{
            animation: isPlaying ? "dy-cobra-breathe 3s ease-in-out infinite" : "none",
            transformOrigin: "120px 140px",
          }}
        >
          {/* Hands Pressing Down on Mat */}
          <rect x="90" y="136" width="16" height="6" rx="3" fill="url(#skinGrad)" />
          <path d="M 96 138 L 86 98" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" />

          {/* Arched Torso */}
          <path d="M 118 140 Q 95 125 84 94 Q 102 96 122 136 Z" fill="url(#braGrad)" />

          {/* Head looking up */}
          <circle cx="78" cy="80" r="12" fill="url(#skinGrad)" />
          <path d="M 68 76 C 68 64, 88 64, 88 76 Z" fill="url(#hairGrad)" />
          <path d="M 80 70 C 90 72, 98 80, 94 92 Z" fill="url(#hairGrad)" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-cyan-600 tracking-wider uppercase mt-1">
        Tekan Tangan • Angkat Dada dan Rasakan Regangan Perut
      </span>
    </div>
  );
}

// =============================================================================
// 13. CAT-COW & CHILD'S POSE
// =============================================================================
function CatCowChildPose({ isPlaying, isChild }: { isPlaying: boolean; isChild?: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 260 170"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <rect x="25" y="142" width="210" height="8" rx="4" fill="url(#matGrad)" opacity="0.9" />

        {isChild ? (
          /* Child's Pose (Folded onto heels, arms stretched far forward) */
          <g>
            <circle cx="110" cy="132" r="10" fill="url(#skinGrad)" />
            <path d="M 120 134 Q 150 120 170 134 Q 170 144 140 144 Z" fill="url(#leggingsGrad)" />
            {/* Arms reaching far forward on floor */}
            <path d="M 104 134 L 50 142" stroke="url(#skinGrad)" strokeWidth="7" strokeLinecap="round" />
          </g>
        ) : (
          /* Cat-Cow Pose (On All Fours, Arching Spine Up and Down) */
          <g
            style={{
              animation: isPlaying ? "dy-cat-cow-wave 3.5s ease-in-out infinite" : "none",
              transformOrigin: "130px 130px",
            }}
          >
            {/* Hands and Knees */}
            <rect x="70" y="136" width="12" height="6" rx="3" fill="url(#skinGrad)" />
            <path d="M 76 138 L 76 106" stroke="url(#skinGrad)" strokeWidth="8" strokeLinecap="round" />

            <rect x="170" y="136" width="12" height="6" rx="3" fill="#F43F5E" />
            <path d="M 166 138 L 166 108" stroke="url(#leggingsGrad)" strokeWidth="9" strokeLinecap="round" />

            {/* Spine Arch */}
            <path d="M 76 106 Q 120 92 166 108" fill="none" stroke="url(#braGrad)" strokeWidth="18" strokeLinecap="round" />
            <circle cx="64" cy="104" r="11" fill="url(#skinGrad)" />
          </g>
        )}
      </svg>
      <span className="text-[11px] font-bold text-cyan-600 tracking-wider uppercase mt-1">
        {isChild ? "Rilekskan Tulang Belakang & Bernapas Dalam" : "Lengkungkan dan Ratakan Punggung Ritmis"}
      </span>
    </div>
  );
}

// =============================================================================
// 14. BREATHING / COOL-DOWN POSE
// =============================================================================
function BreathingCoolPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <div className="relative w-36 h-36 flex items-center justify-center">
        {/* Breathing Orb Halo */}
        <div
          className="absolute inset-0 rounded-full bg-gradient-to-tr from-cyan-400/20 to-emerald-400/30 border-2 border-cyan-400/60"
          style={{
            animation: isPlaying ? "dy-breath-pulse 4.5s ease-in-out infinite" : "none",
          }}
        />
        <div
          className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-500 flex flex-col items-center justify-center text-white text-center shadow-lg shadow-cyan-500/20"
          style={{
            animation: isPlaying ? "dy-breath-pulse 4.5s ease-in-out infinite reverse" : "none",
          }}
        >
          <span className="text-xs font-black uppercase tracking-wider">Napas</span>
          <span className="text-[10px] text-cyan-100 font-medium">Dalam & Rileks</span>
        </div>
      </div>
      <span className="text-[11px] font-bold text-cyan-600 tracking-wider uppercase mt-2">
        Tarik Napas 4s • Hembuskan 6s
      </span>
    </div>
  );
}

// =============================================================================
// 15. DEFAULT ATHLETIC POSE
// =============================================================================
function DefaultAthleticPose({ isPlaying }: { isPlaying: boolean }) {
  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center py-1">
      <svg
        viewBox="0 0 200 220"
        className="w-full h-48 sm:h-56 filter drop-shadow-xs"
      >
        <AvatarDefs />
        <ellipse cx="100" cy="196" rx="42" ry="6" fill="#CBD5E1" opacity="0.6" />

        <g
          style={{
            animation: isPlaying ? "dy-avatar-breathe 2.5s ease-in-out infinite" : "none",
            transformOrigin: "100px 190px",
          }}
        >
          <circle cx="100" cy="42" r="12" fill="url(#skinGrad)" />
          <path d="M 89 40 C 89 28, 111 28, 111 40 Z" fill="url(#hairGrad)" />
          <path d="M 102 30 C 112 30, 120 38, 118 50 Z" fill="url(#hairGrad)" />

          <rect x="91" y="62" width="18" height="42" rx="8" fill="url(#skinGrad)" />
          <rect x="91" y="64" width="18" height="24" rx="6" fill="url(#braGrad)" />
          <rect x="91" y="96" width="18" height="4" rx="2" fill="#FB7185" />

          {/* Arms along body */}
          <path d="M 91 68 L 82 108 L 84 122" stroke="url(#skinGrad)" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M 109 68 L 118 108 L 116 122" stroke="url(#skinGrad)" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* Legs */}
          <line x1="95" y1="104" x2="92" y2="190" stroke="url(#leggingsGrad)" strokeWidth="9" strokeLinecap="round" />
          <line x1="105" y1="104" x2="108" y2="190" stroke="url(#leggingsGrad)" strokeWidth="9" strokeLinecap="round" />

          <rect x="84" y="188" width="16" height="6" rx="3" fill="#F43F5E" />
          <rect x="102" y="188" width="16" height="6" rx="3" fill="#F43F5E" />
        </g>
      </svg>
      <span className="text-[11px] font-bold text-emerald-600 tracking-wider uppercase mt-1">
        Jaga Postur Tubuh Tegak & Stabil
      </span>
    </div>
  );
}
