import { createFileRoute } from "@tanstack/react-router";

import { CircleView } from "@/components/circle/CircleView";
import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/circle")({
  head: () => ({
    meta: [{ title: "Bestie+ Circle & Diet Bareng — DietYuk" }],
  }),
  component: CircleRoutePage,
});

function CircleRoutePage() {
  return (
    <AppShell title="Bestie+ Circle">
      <CircleView />
    </AppShell>
  );
}
