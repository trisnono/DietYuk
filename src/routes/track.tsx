import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { TrackView } from "@/components/track/TrackView";
import { buildPageHead } from "@/lib/seo";
import type { MissionSlot } from "@/types/dietyuk";

interface TrackSearch {
  slot?: MissionSlot | undefined;
  source?: string | undefined;
}

const VALID_SLOTS: MissionSlot[] = ["pagi", "siang", "malam"];

export const Route = createFileRoute("/track")({
  head: () =>
    buildPageHead({
      title: "Setor Foto Progres — DietYuk",
      description: "Catat dan setor 3 foto progres makan harian Anda di DietYuk.",
      path: "/track",
      noIndex: true,
    }),
  validateSearch: (search: Record<string, unknown>): TrackSearch => {
    const rawSlot = typeof search["slot"] === "string" ? search["slot"] : undefined;
    const slot = VALID_SLOTS.includes(rawSlot as MissionSlot)
      ? (rawSlot as MissionSlot)
      : undefined;
    const source = typeof search["source"] === "string" ? search["source"] : undefined;
    return {
      ...(slot ? { slot } : {}),
      ...(source ? { source } : {}),
    };
  },
  component: TrackRoutePage,
});

function TrackRoutePage() {
  const { slot, source } = Route.useSearch();
  return (
    <AppShell title="Jepret Harian">
      <TrackView initialSlot={slot} source={source} />
    </AppShell>
  );
}
