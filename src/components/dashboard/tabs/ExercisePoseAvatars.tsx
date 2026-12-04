import React from "react";
import {
  ArmCirclesTorsoTwistPose,
  BurpeePose,
  CalfRaisePose,
  HighKneesPose,
  JumpingJackPose,
  LungePose,
  ShadowBoxingPose,
  SquatPose,
} from "./poses/StandingPoses";
import {
  BicycleCrunchPose,
  GluteBridgePose,
  LegRaisePose,
  MountainClimberPose,
  PlankPose,
  PushupPose,
  RussianTwistPose,
  SidePlankPose,
} from "./poses/FloorCorePoses";
import {
  CatCowPose,
  ChildsPose,
  CobraStretchPose,
  CoolingBreathingPose,
  DiaphragmaticBreathingPose,
  HamstringStretchPose,
  NeckShoulderStretchPose,
  QuadStretchPose,
} from "./poses/StretchPoses";

interface ExercisePoseAvatarProps {
  exerciseName: string;
  isPlaying: boolean;
  isLowImpact?: boolean;
}

/**
 * High-fidelity 2D illustrated female fitness avatar poses.
 * Every exercise in EXERCISE_DATABASE and TemukanTab has a dedicated,
 * 60fps requestAnimationFrame + 2-bone IK animation aligned with its instructions.
 */
export function ExercisePoseAvatar({
  exerciseName,
  isPlaying,
  isLowImpact = false,
}: ExercisePoseAvatarProps) {
  const norm = exerciseName.toLowerCase();

  // Core & Floor
  if (norm.includes("bicycle") || norm.includes("crunch")) {
    return <BicycleCrunchPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("russian twist")) {
    return <RussianTwistPose isPlaying={isPlaying} />;
  }
  if (norm.includes("leg raise") || norm.includes("leg drop")) {
    return <LegRaisePose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("side plank")) {
    return <SidePlankPose isPlaying={isPlaying} />;
  }
  if (norm.includes("plank")) {
    return (
      <PlankPose
        isPlaying={isPlaying}
        isDips={norm.includes("dip")}
        isLowImpact={isLowImpact}
      />
    );
  }
  if (norm.includes("mountain climber")) {
    return <MountainClimberPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("push-up") || norm.includes("push up")) {
    return (
      <PushupPose
        isPlaying={isPlaying}
        isLowImpact={isLowImpact || norm.includes("knee")}
      />
    );
  }
  if (norm.includes("bridge")) {
    return <GluteBridgePose isPlaying={isPlaying} />;
  }

  // Cardio & Standing Strength
  if (norm.includes("arm circle") || norm.includes("torso twist")) {
    return <ArmCirclesTorsoTwistPose isPlaying={isPlaying} />;
  }
  if (norm.includes("burpee")) {
    return <BurpeePose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("jumping jack")) {
    return <JumpingJackPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("high knee") || norm.includes("jogging")) {
    return (
      <HighKneesPose
        isPlaying={isPlaying}
        isLowImpact={isLowImpact}
        isJogging={norm.includes("jogging")}
      />
    );
  }
  if (norm.includes("squat")) {
    return (
      <SquatPose
        isPlaying={isPlaying}
        isSumo={norm.includes("sumo")}
        isLowImpact={isLowImpact}
      />
    );
  }
  if (norm.includes("lunge")) {
    return <LungePose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("calf raise")) {
    return <CalfRaisePose isPlaying={isPlaying} />;
  }
  if (norm.includes("shadow boxing")) {
    return <ShadowBoxingPose isPlaying={isPlaying} />;
  }

  // Stretching & Breathing
  if (norm.includes("cobra")) {
    return <CobraStretchPose isPlaying={isPlaying} isLowImpact={isLowImpact} />;
  }
  if (norm.includes("cat-cow")) {
    return <CatCowPose isPlaying={isPlaying} />;
  }
  if (norm.includes("child")) {
    return <ChildsPose isPlaying={isPlaying} />;
  }
  if (norm.includes("quad")) {
    return <QuadStretchPose isPlaying={isPlaying} />;
  }
  if (norm.includes("hamstring")) {
    return <HamstringStretchPose isPlaying={isPlaying} />;
  }
  if (norm.includes("leher") || norm.includes("bahu")) {
    return <NeckShoulderStretchPose isPlaying={isPlaying} />;
  }
  if (norm.includes("diafragma")) {
    return <DiaphragmaticBreathingPose isPlaying={isPlaying} />;
  }
  if (norm.includes("napas") || norm.includes("pendinginan")) {
    return <CoolingBreathingPose isPlaying={isPlaying} />;
  }

  return <CoolingBreathingPose isPlaying={isPlaying} />;
}
