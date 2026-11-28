import { createFileRoute } from "@tanstack/react-router";

import { BestieOfferView } from "@/components/bestie/BestieOfferView";
import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/bestie")({
  head: () => ({
    meta: [{ title: "DietYuk Bestie+ — VIP Circle Pass" }],
  }),
  component: BestieRoutePage,
});

function BestieRoutePage() {
  return (
    <AppShell title="DietYuk Bestie+">
      <BestieOfferView />
    </AppShell>
  );
}
