import { createFileRoute } from "@tanstack/react-router";

import { LoginView } from "@/components/auth/LoginView";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/login")({
  head: () =>
    buildPageHead({
      title: "Masuk / Daftar — DietYuk",
      description: "Masuk atau daftar akun DietYuk untuk mengakses program diet personal Anda.",
      path: "/login",
      noIndex: true,
    }),
  component: LoginPage,
});

function LoginPage() {
  return <LoginView />;
}
