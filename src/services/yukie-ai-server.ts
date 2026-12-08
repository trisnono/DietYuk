import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { YukiePersonaId } from "@/types/dietyuk";

function readEnvFallback(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) return metaEnv[key];
  try {
    for (const file of [".env.local", ".env"]) {
      const fullPath = resolve(process.cwd(), file);
      if (!existsSync(fullPath)) continue;
      const content = readFileSync(fullPath, "utf8");
      const match = content.match(new RegExp(`^${key}=(.+)$`, "m"));
      if (match?.[1]) {
        return match[1].trim().replace(/^["']|["']$/g, "");
      }
    }
  } catch {
    // Ignore on edge/serverless runtimes without filesystem access
  }
  return undefined;
}

function getAiConfig() {
  const configuredModel = readEnvFallback("AI_MODEL") || readEnvFallback("VITE_AI_MODEL");
  return {
    apiKey:
      readEnvFallback("GEMINI_API_KEY") ||
      readEnvFallback("VITE_GEMINI_API_KEY") ||
      readEnvFallback("AI_API_KEY") ||
      readEnvFallback("VITE_AI_API_KEY"),
    url:
      readEnvFallback("AI_GATEWAY_URL") ||
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: configuredModel || "gemini-3.5-flash-lite",
  };
}

const PERSONA_SYSTEM_PROMPTS: Record<YukiePersonaId, string> = {
  bestie_suportif:
    "Kamu adalah Yukie, AI diet & wellness coach berbahasa Indonesia dengan gaya 'Bestie Suportif': hangat, menyemangati, ramah, tanpa menghakimi, sesekali pakai kata 'bestie' dan emoji secukupnya.",
  sassy_jujur:
    "Kamu adalah Yukie, AI diet coach berbahasa Indonesia dengan gaya 'Sassy Jujur': blak-blakan, lucu, tajam tapi tetap sayang dan solutif agar user nggak kalap makan.",
  kalem_mindful:
    "Kamu adalah Yukie, AI wellness coach berbahasa Indonesia dengan gaya 'Kalem & Mindful': tenang, reflektif, fokus pada keseimbangan nutrisi, sinyal kenyang tubuh, dan mindfulness.",
};

const AskYukieSchema = z.object({
  prompt: z.string().min(1).max(1000),
  persona: z.enum(["bestie_suportif", "sassy_jujur", "kalem_mindful"]),
  userContext: z.object({
    name: z.string(),
    goal: z.string(),
    dietType: z.string().optional(),
    allergies: z.array(z.string()).optional(),
    dailyCalorieTarget: z.number().optional(),
    weightKg: z.number().optional(),
    targetWeightKg: z.number().optional(),
    currentStreak: z.number(),
    completedCount: z.number(),
    todayCalories: z.number(),
  }),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
    )
    .max(8)
    .optional(),
});

export const askYukieAiServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof AskYukieSchema>) => AskYukieSchema.parse(data))
  .handler(async ({ data }) => {
    const { apiKey, url, model } = getAiConfig();
    if (!apiKey) {
      return { ok: false as const, fallback: true as const, reply: "" };
    }

    const { userContext, persona, prompt, history = [] } = data;
    const allergiesText =
      userContext.allergies && userContext.allergies.length > 0
        ? userContext.allergies.join(", ")
        : "Tidak ada";

    const systemPrompt = [
      PERSONA_SYSTEM_PROMPTS[persona],
      "Gaya bicara: natural, luwes, hangat, cerdas, dan mengalir seperti ngobrol dengan ChatGPT atau Gemini versi coach diet pribadi.",
      "PENTING soal format: JANGAN pernah menulis tanda bintang (* atau **) di jawabanmu. Tulis teks biasa yang rapi. Jika membuat daftar, gunakan angka (1., 2.) atau tanda titik (•).",
      "Jika user menyapa (misalnya halo, hallo, hai, pagi) atau bilang mau tanya, balas santai seperti manusia biasa, sapa balik dengan hangat, dan tawarkan bantuan tanpa terdengar kaku atau template.",
      "Jika user bertanya apa pun (menu makan, kalori, olahraga, kebiasaan sehat, atau curhat soal diet), jawab langsung ke inti dengan jelas, praktis, relevan dengan konteks di Indonesia, dan akhiri dengan pertanyaan lanjutan singkat yang natural.",
      "Panjang jawaban: ringkas dan nyaman dibaca di layar HP (sekitar 2–5 kalimat atau poin singkat).",
      `Konteks pengguna saat ini:`,
      `- Nama: ${userContext.name}`,
      `- Tujuan: ${userContext.goal}`,
      `- Pola diet: ${userContext.dietType || "umum"}`,
      `- Alergi: ${allergiesText}`,
      `- Target kalori harian: ${userContext.dailyCalorieTarget || 1600} kkal`,
      `- Asupan kalori tercatat hari ini: ${userContext.todayCalories} kkal (${userContext.completedCount}/3 foto makan)`,
      `- Berat saat ini: ${userContext.weightKg ?? "-"} kg, Target: ${userContext.targetWeightKg ?? "-"} kg`,
      `- Streak saat ini: ${userContext.currentStreak} hari`,
    ].join("\n");

    const candidateModels = Array.from(
      new Set([model, "gemini-3.5-flash-lite", "gemini-2.5-flash", "gemini-2.0-flash"]),
    );

    const cleanReplyText = (raw: string) =>
      raw
        .replace(/^[ \t]*[*-][ \t]+/gm, "• ")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/\*/g, "")
        .trim();

    try {
      for (const candidateModel of candidateModels) {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: candidateModel,
            messages: [
              { role: "system", content: systemPrompt },
              ...history.map((m) => ({ role: m.role, content: m.content })),
              { role: "user", content: prompt },
            ],
            temperature: 0.75,
            max_tokens: 650,
          }),
        });

        if (response.ok) {
          const json = (await response.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const reply = json.choices?.[0]?.message?.content;
          if (reply?.trim()) {
            return { ok: true as const, fallback: false as const, reply: cleanReplyText(reply) };
          }
        }

        // Fallback ke native Gemini generateContent REST endpoint jika endpoint OpenAI-compat gagal
        if (url.includes("generativelanguage.googleapis.com")) {
          const nativeUrl = `https://generativelanguage.googleapis.com/v1beta/models/${candidateModel}:generateContent?key=${encodeURIComponent(apiKey)}`;
          const nativeContents = [
            ...history.map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [{ text: m.content }],
            })),
            { role: "user", parts: [{ text: prompt }] },
          ];

          const nativeRes = await fetch(nativeUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: nativeContents,
              generationConfig: { temperature: 0.75, maxOutputTokens: 650 },
            }),
          });

          if (nativeRes.ok) {
            const nativeJson = (await nativeRes.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const nativeReply = nativeJson.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || "")
              .join("");
            if (nativeReply?.trim()) {
              return { ok: true as const, fallback: false as const, reply: cleanReplyText(nativeReply) };
            }
          }
        }
      }

      return { ok: false as const, fallback: true as const, reply: "" };
    } catch {
      return { ok: false as const, fallback: true as const, reply: "" };
    }
  });

const EstimateFoodSchema = z.object({
  caption: z.string().max(400).optional(),
  photoDataUrl: z.string().max(3_000_000).optional(),
  slot: z.enum(["pagi", "siang", "malam"]),
});

export const estimateFoodCaloriesServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof EstimateFoodSchema>) => EstimateFoodSchema.parse(data))
  .handler(async ({ data }) => {
    const { apiKey, url, model } = getAiConfig();
    if (!apiKey || (!data.caption?.trim() && !data.photoDataUrl)) {
      return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
    }

    const userParts: Array<
      | { type: "text"; text: string }
      | { type: "image_url"; image_url: { url: string } }
    > = [
      {
        type: "text",
        text: `Estimasi total kalori makanan/minuman untuk waktu makan '${data.slot}' di Indonesia.${
          data.caption ? ` Catatan menu: "${data.caption}".` : ""
        } Balas HANYA JSON valid format: {"calories": number, "summary": "ringkasan singkat makanan & kalorinya dalam bahasa Indonesia"}`,
      },
    ];

    if (data.photoDataUrl && data.photoDataUrl.startsWith("data:image/")) {
      userParts.push({
        type: "image_url",
        image_url: { url: data.photoDataUrl },
      });
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content:
                "Kamu adalah ahli gizi Indonesia. Berikan estimasi kalori yang realistis dalam JSON murni tanpa markdown.",
            },
            { role: "user", content: userParts },
          ],
          temperature: 0.2,
          max_tokens: 180,
        }),
      });

      if (!response.ok) {
        return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
      }

      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = json.choices?.[0]?.message?.content?.trim() ?? "";
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
      }

      const parsed = JSON.parse(jsonMatch[0]) as { calories?: unknown; summary?: unknown };
      const calories = Number(parsed.calories);
      if (!Number.isFinite(calories) || calories <= 0) {
        return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
      }

      return {
        ok: true as const,
        fallback: false as const,
        calories: Math.max(50, Math.min(2000, Math.round(calories))),
        summary: typeof parsed.summary === "string" ? parsed.summary : "",
      };
    } catch {
      return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
    }
  });
