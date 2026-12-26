import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { AssessmentFunnel } from "@/components/assessment/AssessmentFunnel";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/onboarding")({
  head: () =>
    buildPageHead({
      title: "Assessment Program Pribadi — DietYuk",
      description: "Isi data tubuh dan tujuan Anda untuk mendapatkan program nutrisi personal.",
      path: "/onboarding",
      noIndex: true,
    }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();

  return <AssessmentFunnel onComplete={() => navigate({ to: "/" })} />;
}
