import { createFileRoute } from "@tanstack/react-router";

import { LandingPageView } from "@/components/landing/LandingPageView";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/tentang")({
  head: () =>
    buildPageHead({
      title: "Tentang DietYuk — Cara Kerja, Program & FAQ",
      description:
        "Kenali cara kerja DietYuk: cukup 3 foto piring sehari bareng Yukie AI, circle suportif, dan program 30 hari tanpa drama.",
      path: "/tentang",
    }),
  component: TentangRoutePage,
});

function TentangRoutePage() {
  return <LandingPageView />;
}
