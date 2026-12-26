import { createFileRoute } from "@tanstack/react-router";

import { BestieOfferView } from "@/components/bestie/BestieOfferView";
import { AppShell } from "@/components/layout/AppShell";
import { buildPageHead } from "@/lib/seo";

interface BestieSearch {
  payment_return?: string | undefined;
  order_id?: string | undefined;
}

export const Route = createFileRoute("/bestie")({
  head: () =>
    buildPageHead({
      title: "Program Bestie — DietYuk",
      description: "Ajak teman dan dapatkan dukungan ekstra di program Bestie DietYuk.",
      path: "/bestie",
      noIndex: true,
    }),
  validateSearch: (search: Record<string, unknown>): BestieSearch => {
    const paymentReturn =
      typeof search["payment_return"] === "string" || typeof search["payment_return"] === "number"
        ? String(search["payment_return"])
        : undefined;
    const orderId = typeof search["order_id"] === "string" ? search["order_id"] : undefined;
    return {
      ...(paymentReturn ? { payment_return: paymentReturn } : {}),
      ...(orderId ? { order_id: orderId } : {}),
    };
  },
  component: BestieRoutePage,
});

function BestieRoutePage() {
  const { payment_return, order_id } = Route.useSearch();
  return (
    <AppShell title="DietYuk Bestie+">
      <BestieOfferView
        paymentReturn={payment_return === "1"}
        {...(order_id ? { returnOrderId: order_id } : {})}
      />
    </AppShell>
  );
}
