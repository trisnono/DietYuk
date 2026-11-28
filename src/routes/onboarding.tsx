import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { OnboardingView } from "@/components/onboarding/OnboardingView";
import { useDietYuk } from "@/context/dietyuk-context";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding Profil Kesehatan — DietYuk" },
      {
        name: "description",
        content: "Lengkapi data diri, ukuran tubuh, dan preferensi diet untuk memulai hidup sehat.",
      },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();
  const { db, hydrated, authUser } = useDietYuk();

  const isProfileComplete = Boolean(
    db.user.heightCm && db.user.weightKg && db.user.targetWeightKg && db.user.goal,
  );

  useEffect(() => {
    if (!hydrated) return;
    // "/onboarding" tidak boleh diakses kalau belum login, redirect ke "/login"
    if (!authUser) {
      navigate({ to: "/login" });
      return;
    }
    // Jika sudah pernah isi onboarding dan profil lengkap, langsung masuk ke Beranda
    if (db.user.onboardingCompleted && isProfileComplete) {
      navigate({ to: "/" });
    }
  }, [hydrated, authUser, db.user.onboardingCompleted, isProfileComplete, navigate]);

  if (!hydrated || !authUser) {
    return null;
  }

  return <OnboardingView onDone={() => navigate({ to: "/" })} />;
}
