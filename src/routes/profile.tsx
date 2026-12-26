import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/profile/ProfileView";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/profile")({
  head: () =>
    buildPageHead({
      title: "Profil Saya & Target Kalori — DietYuk",
      description:
        "Profil lengkap pengguna, grafik progres berat badan, dan pengaturan akun DietYuk.",
      path: "/profile",
      noIndex: true,
    }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <AppShell title="Profil Saya">
      <ProfileView />
    </AppShell>
  );
}
