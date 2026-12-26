import { createFileRoute } from "@tanstack/react-router";

import { processMayarWebhookRequest } from "@/services/mayar-server";

export const Route = createFileRoute("/api/mayar/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const url = new URL(request.url);
          const token =
            request.headers.get("x-mayar-webhook-token") ||
            request.headers.get("x-webhook-token") ||
            request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
            url.searchParams.get("token") ||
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
          console.error("Mayar webhook processing error:", err);
          return Response.json({ ok: false, message: "Webhook processing error" }, { status: 500 });
        }
      },
    },
  },
});
