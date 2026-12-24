import { createFileRoute } from "@tanstack/react-router";

import { CircleView } from "@/components/circle/CircleView";
import { AppShell } from "@/components/layout/AppShell";

interface CircleSearch {
  upgraded?: string | undefined;
}

export const Route = createFileRoute("/circle")({
  validateSearch: (search: Record<string, unknown>): CircleSearch => {
    const upgraded = typeof search["upgraded"] === "string" ? search["upgraded"] : undefined;
    return upgraded ? { upgraded } : {};
  },
  head: () => ({
    meta: [{ title: "Bestie+ Circle & Diet Bareng — DietYuk" }],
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
