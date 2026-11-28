import { createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/layout/AppShell";
import { ProfileView } from "@/components/profile/ProfileView";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profil Saya & Target Kalori — DietYuk" },
      {
        name: "description",
        content:
          "Profil lengkap pengguna, grafik progres berat badan, dan pengaturan akun DietYuk.",
      },
    ],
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
