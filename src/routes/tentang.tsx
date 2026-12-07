import { createFileRoute } from "@tanstack/react-router";

import { LandingPageView } from "@/components/landing/LandingPageView";

export const Route = createFileRoute("/tentang")({
  head: () => ({
    meta: [
      { title: "Tentang DietYuk — Cara Kerja, Program & FAQ" },
      {
        name: "description",
        content:
          "Kenali cara kerja DietYuk: cukup 3 foto piring sehari bareng Yukie AI, circle suportif, dan program 30 hari tanpa drama.",
      },
    ],
  }),
  component: TentangRoutePage,
});

function TentangRoutePage() {
  return <LandingPageView />;
}
