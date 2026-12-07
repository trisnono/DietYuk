import { createFileRoute } from "@tanstack/react-router";

import { AssessmentFunnel } from "@/components/assessment/AssessmentFunnel";
import { DashboardView } from "@/components/dashboard/DashboardView";
import { AppShell } from "@/components/layout/AppShell";
import { useDietYuk } from "@/context/dietyuk-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DietYuk — Program Diet & Nutrisi Personal Anda" },
      {
        name: "description",
        content:
          "Program nutrisi personal berbasis assessment tubuh Anda. Tanpa drama, lebih terarah, dan terukur bersama Yukie AI.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const { db, hydrated, authUser } = useDietYuk();

  if (!hydrated) {
    return (
      <div className="min-h-dvh bg-white flex items-center justify-center p-6 text-[#1A1A1A]">
        <div className="text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-xl bg-emerald-600 grid place-items-center text-white font-display font-bold text-lg animate-pulse">
            D
          </div>
          <p className="text-xs text-neutral-400">Menyiapkan DietYuk...</p>
        </div>
      </div>
    );
  }

  // Jika pengguna sudah login ATAU sudah menyelesaikan onboarding assessment, langsung tampilkan Dashboard
  if (authUser || db.user.onboardingCompleted) {
    return (
      <AppShell hideBottomNav={true} hideMobileHeader={true} hideDesktopHeader={true}>
        <DashboardView />
      </AppShell>
    );
  }

  // Jika belum login dan belum menyelesaikan assessment, tampilkan AssessmentFunnel
  return (
    <AssessmentFunnel
      onComplete={() => {
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    />
  );
}

