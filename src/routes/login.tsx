import { createFileRoute } from "@tanstack/react-router";

import { LoginView } from "@/components/auth/LoginView";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [{ title: "Masuk / Daftar — DietYuk" }],
  }),
  component: LoginPage,
});

function LoginPage() {
  return <LoginView />;
}
