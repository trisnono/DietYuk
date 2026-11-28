import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { OnboardingView } from "@/components/onboarding/OnboardingView";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [{ title: "Onboarding — DietYuk" }],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();

  return <OnboardingView onDone={() => navigate({ to: "/" })} />;
}
