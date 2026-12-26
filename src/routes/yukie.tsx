import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { YukieView } from "@/components/yukie/YukieView";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/yukie")({
  head: () =>
    buildPageHead({
      title: "Yukie AI WhatsApp Agent — DietYuk",
      description: "Asisten diet Yukie AI di WhatsApp untuk pengingat makan dan progres harian.",
      path: "/yukie",
      noIndex: true,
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
