import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId, RouterProvider } from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

describe("App routing", () => {
  it.each([
    "/",
    "/login",
    "/admin",
    "/onboarding",
    "/track",
    "/circle",
    "/yukie",
    "/bestie",
    "/profile",
    "/legal",
    "/logo",
    "/api/mayar/webhook",
  ])("matches %s instead of falling back to not found", (path) => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes(path);

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("renders '/' route without throwing", async () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    await router.load();
    const { container } = render(<RouterProvider router={router} />);
    expect(container).toBeTruthy();
  });
});
