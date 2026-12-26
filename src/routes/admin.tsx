import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AdminView } from "@/components/admin/AdminView";
import { AppShell } from "@/components/layout/AppShell";
import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { useDietYuk } from "@/context/dietyuk-context";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () =>
    buildPageHead({
      title: "Admin Panel — DietYuk",
      description: "Panel administrasi internal DietYuk.",
      path: "/admin",
      noIndex: true,
    }),
  component: AdminRoutePage,
});

function AdminRoutePage() {
  const { db, authUser, hydrated } = useDietYuk();
  const navigate = useNavigate();

  const isAdmin = Boolean(
    authUser && (db.user.role === "admin" || isAuthorizedAdminEmail(authUser.email)),
  );

  useEffect(() => {
    if (hydrated && !isAdmin) {
      void navigate({ to: "/", replace: true });
    }
  }, [hydrated, isAdmin, navigate]);

  if (!hydrated) {
    return (
      <AppShell title="Admin Panel">
        <div className="py-24 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 border-2 border-[#5A8F6E] border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-xs font-medium text-[#8A8A8A]">Memeriksa hak akses admin...</p>
        </div>
      </AppShell>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <AppShell title="Admin Panel">
      <AdminView />
    </AppShell>
  );
}
