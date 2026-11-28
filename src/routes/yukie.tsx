import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { YukieView } from "@/components/yukie/YukieView";

export const Route = createFileRoute("/yukie")({
  head: () => ({
    meta: [{ title: "Yukie AI WhatsApp Agent — DietYuk" }],
  }),
  component: YukieRoutePage,
});

function YukieRoutePage() {
  return (
    <AppShell title="Yukie AI">
      <YukieView />
    </AppShell>
  );
}
