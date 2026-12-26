import { createFileRoute } from "@tanstack/react-router";

import { CircleView } from "@/components/circle/CircleView";
import { AppShell } from "@/components/layout/AppShell";
import { buildPageHead } from "@/lib/seo";

interface CircleSearch {
  upgraded?: string | undefined;
}

export const Route = createFileRoute("/circle")({
  validateSearch: (search: Record<string, unknown>): CircleSearch => {
    const upgraded = typeof search["upgraded"] === "string" ? search["upgraded"] : undefined;
    return upgraded ? { upgraded } : {};
  },
  head: () =>
    buildPageHead({
      title: "Circle Diet Bareng — DietYuk",
      description: "Komunitas dan circle suportif untuk menjaga konsistensi diet Anda.",
      path: "/circle",
      noIndex: true,
    }),
  component: CircleRoutePage,
});

function CircleRoutePage() {
  const { upgraded } = Route.useSearch();
  return (
    <AppShell title="Bestie+ Circle">
      <CircleView showUpgradedBanner={upgraded === "bestie_plus"} />
    </AppShell>
  );
}
