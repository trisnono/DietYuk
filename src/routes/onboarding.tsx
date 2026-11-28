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
  const { db, hydrated } = useDietYuk();

  useEffect(() => {
    if (hydrated && db.user.onboardingCompleted) {
      // Jika sudah pernah isi onboarding, langsung masuk ke Beranda
      navigate({ to: "/" });
    }
  }, [hydrated, db.user.onboardingCompleted, navigate]);

  return <OnboardingView onDone={() => navigate({ to: "/" })} />;
}
