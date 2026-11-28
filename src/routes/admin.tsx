import { createFileRoute } from "@tanstack/react-router";

import { AdminView } from "@/components/admin/AdminView";
import { AppShell } from "@/components/layout/AppShell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin Panel — DietYuk" }],
  }),
  component: AdminRoutePage,
});

function AdminRoutePage() {
  return (
    <AppShell title="Admin Panel">
      <AdminView />
    </AppShell>
  );
}
