import { createFileRoute } from "@tanstack/react-router";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { AppShell } from "@/components/layout/AppShell";
import { OnboardingView } from "@/components/onboarding/OnboardingView";
import { useDietYuk } from "@/context/dietyuk-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DietYuk — Dashboard & Peta Streak" },
      {
        name: "description",
        content:
          "Setor 3 foto progres harian (Pagi Fuel Up, Siang Balanced & Move, Malam Mindful Closing), auto-unlock hari berikutnya, dan gabung circle DietYuk Bestie+.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const { db, hydrated } = useDietYuk();

  if (!hydrated) {
    return (
      <div className="min-h-dvh bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 rounded-2xl dy-grad grid place-items-center text-white font-display font-extrabold text-xl animate-pulse">
            D
          </div>
          <p className="text-xs font-semibold text-slate-500">Menyiapkan DietYuk...</p>
        </div>
      </div>
    );
  }

  if (!db.user.onboardingCompleted) {
    return <OnboardingView />;
  }

  return (
    <AppShell>
      <DashboardView />
    </AppShell>
  );
}
