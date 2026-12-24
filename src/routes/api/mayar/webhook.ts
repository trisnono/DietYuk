import { createFileRoute } from "@tanstack/react-router";

import { processMayarWebhookRequest } from "@/services/mayar-server";

export const Route = createFileRoute("/api/mayar/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const token =
            url.searchParams.get("token") ||
            request.headers.get("x-mayar-webhook-token") ||
            request.headers.get("x-webhook-token") ||
            request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
            null;

          const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
          if (!body || typeof body !== "object") {
            return Response.json({ ok: false, message: "Invalid JSON payload" }, { status: 400 });
          }

          const result = await processMayarWebhookRequest(body, token);
          return Response.json(
            { ok: result.ok, message: result.message },
            { status: result.statusCode },
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Webhook processing error";
          return Response.json({ ok: false, message }, { status: 500 });
        }
      },
    },
  },
});
