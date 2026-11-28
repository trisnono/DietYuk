import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { AssessmentFunnel } from "@/components/assessment/AssessmentFunnel";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Assessment Program Pribadi — DietYuk" },
      {
        name: "description",
        content: "Isi data tubuh dan tujuan Anda untuk mendapatkan program nutrisi personal.",
      },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();

  return <AssessmentFunnel onComplete={() => navigate({ to: "/" })} />;
}

