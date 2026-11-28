import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { DashboardView } from "@/components/dashboard/DashboardView";
import { LandingPageView } from "@/components/landing/LandingPageView";
import { AppShell } from "@/components/layout/AppShell";
import { useDietYuk } from "@/context/dietyuk-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DietYuk — Diet Menyenangkan Bareng Bestie & AI" },
      {
        name: "description",
        content:
          "Diet santai tanpa timbang gramasi dan tanpa rasa bersalah. Cukup jepret 3 foto piring sehari bareng Yukie AI dan circle suportif di kotamu.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate();
  const { db, hydrated, authUser } = useDietYuk();

  useEffect(() => {
    if (!hydrated) return;
    if (authUser) {
      if (!db.user.onboardingCompleted) {
        // Kalau sudah login dan belum onboarding, arahkan ke "/onboarding"
        navigate({ to: "/onboarding" });
      }
      // Kalau sudah login dan sudah onboarding, tetap di Beranda (tampilkan Dashboard)
    }
  }, [hydrated, authUser, db.user.onboardingCompleted, navigate]);

  if (!hydrated) {
    return (
      <div className="min-h-dvh bg-white flex items-center justify-center p-6 text-[#1A1A1A]">
        <div className="text-center space-y-2">
          <div className="mx-auto w-10 h-10 rounded-xl bg-[#5A8F6E] grid place-items-center text-white font-display font-bold text-lg animate-pulse">
            D
          </div>
          <p className="text-xs text-[#8A8A8A]">Menyiapkan DietYuk...</p>
        </div>
      </div>
    );
  }

  // Kalau belum login, tetap di Landing Page
  if (!authUser) {
    return <LandingPageView />;
  }

  // Kalau sudah login dan belum onboarding, tunggu redirect ke /onboarding
  if (!db.user.onboardingCompleted) {
    return null;
  }

  // Kalau sudah login dan sudah onboarding, arahkan ke Dashboard
  return (
    <AppShell>
      <DashboardView />
    </AppShell>
  );
}
