import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { checkRateLimit, getClientRateLimitKey } from "@/lib/rate-limit";
import type { YukiePersonaId } from "@/types/dietyuk";

async function readEnvFallback(key: string): Promise<string | undefined> {
  if (typeof process !== "undefined" && process.env?.[key]) {
    return process.env[key];
  }
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) return metaEnv[key];
  try {
    const [{ existsSync, readFileSync }, { resolve }] = await Promise.all([
      import("node:fs"),
      import("node:path"),
    ]);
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

async function getAiConfig() {
  const configuredModel =
    (await readEnvFallback("AI_MODEL")) || (await readEnvFallback("VITE_AI_MODEL"));
  return {
    apiKey:
      (await readEnvFallback("GEMINI_API_KEY")) ||
      (await readEnvFallback("AI_API_KEY")) ||
      (await readEnvFallback("VITE_GEMINI_API_KEY")),
    url:
      (await readEnvFallback("AI_GATEWAY_URL")) ||
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: configuredModel || "gemini-3.5-flash-lite",
  };
}

function sanitizePromptField(value: string | undefined, maxLen = 80): string {
  if (!value) return "";
  return value
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

const PERSONA_SYSTEM_PROMPTS: Record<YukiePersonaId, string> = {
  bestie_suportif:
    "Kamu adalah Yukie AI, asisten AI cerdas serba bisa berbasis Google Gemini dengan gaya bicara hangat, ramah, dan santai seperti sahabat dekat.",
  sassy_jujur:
    "Kamu adalah Yukie AI, asisten AI cerdas serba bisa berbasis Google Gemini dengan gaya bicara blak-blakan, lucu, tajam tapi tetap suportif dan solutif.",
  kalem_mindful:
    "Kamu adalah Yukie AI, asisten AI cerdas serba bisa berbasis Google Gemini dengan gaya bicara tenang, reflektif, jelas, dan bijaksana.",
};

const AskYukieSchema = z.object({
  prompt: z.string().min(1).max(1000),
  persona: z.enum(["bestie_suportif", "sassy_jujur", "kalem_mindful"]),
  userContext: z.object({
    name: z.string().max(80),
    goal: z.string().max(60),
    dietType: z.string().max(60).optional(),
    allergies: z.array(z.string().max(40)).max(15).optional(),
    dailyCalorieTarget: z.number().min(500).max(10000).optional(),
    weightKg: z.number().min(20).max(400).optional(),
    targetWeightKg: z.number().min(20).max(400).optional(),
    currentStreak: z.number().min(0).max(10000),
    completedCount: z.number().min(0).max(10),
    todayCalories: z.number().min(0).max(30000),
  }),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(1500),
      }),
    )
    .max(8)
    .optional(),
});

export const askYukieAiServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof AskYukieSchema>) => AskYukieSchema.parse(data))
  .handler(async ({ data }) => {
    const rateKey = await getClientRateLimitKey("yukie_ai");
    if (!checkRateLimit(rateKey, 20, 60_000).allowed) {
      return { ok: false as const, fallback: true as const, reply: "" };
    }

    const { apiKey, url, model } = await getAiConfig();
    if (!apiKey) {
      return { ok: false as const, fallback: true as const, reply: "" };
    }

    const { userContext, persona, prompt, history = [] } = data;
    const safeName = sanitizePromptField(userContext.name, 80) || "Bestie";
    const safeGoal = sanitizePromptField(userContext.goal, 60) || "hidup_sehat";
    const safeDietType = sanitizePromptField(userContext.dietType, 60) || "umum";
    const safeAllergies = (userContext.allergies ?? [])
      .map((a) => sanitizePromptField(a, 40))
      .filter(Boolean);
    const allergiesText = safeAllergies.length > 0 ? safeAllergies.join(", ") : "Tidak ada";

    const nowWib = new Date().toLocaleString("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const systemPrompt = [
      PERSONA_SYSTEM_PROMPTS[persona],
      `Waktu saat ini (WIB): ${nowWib}. Gunakan informasi hari, tanggal, dan jam ini jika user bertanya soal waktu/hari/tanggal sekarang.`,
      "Kamu bisa membahas APA SAJA selayaknya Google Gemini / ChatGPT: pengetahuan umum, teknologi, pekerjaan, ide kreatif, curhat, kesehatan, olahraga, maupun diet dan nutrisi.",
      "PENTING: Jawab sesuai topik yang ditanyakan user secara akurat, jujur, dan natural. JANGAN membelokkan atau memaksakan jawaban ke topik diet/kalori/berat badan jika user bertanya hal lain di luar diet!",
      "Jika user bertanya tentang model AI yang kamu gunakan, jawab jujur bahwa kamu didukung oleh model Google Gemini.",
      "Jika user baru menyapa atau bertanya hal umum, jawab dengan natural dan langsung membantu tanpa kalimat template.",
      "Jika user memang bertanya seputar diet, makanan, kalori, atau olahraga, barulah manfaatkan data profil mereka di bawah ini agar saranmu personal.",
      "Format teks: JANGAN pernah menulis tanda bintang (* atau **) di jawabanmu. Tulis teks biasa yang rapi; gunakan angka (1., 2.) atau tanda titik (•) untuk daftar.",
      `Data profil pengguna (gunakan hanya bila relevan dengan pertanyaan):`,
      `- Nama: ${safeName}`,
      `- Tujuan: ${safeGoal}`,
      `- Pola diet: ${safeDietType}`,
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
            max_tokens: 1200,
          }),
          signal: AbortSignal.timeout(15000),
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
              generationConfig: { temperature: 0.75, maxOutputTokens: 1200 },
            }),
            signal: AbortSignal.timeout(15000),
          });

          if (nativeRes.ok) {
            const nativeJson = (await nativeRes.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const nativeReply = nativeJson.candidates?.[0]?.content?.parts
              ?.map((p) => p.text || "")
              .join("");
            if (nativeReply?.trim()) {
              return {
                ok: true as const,
                fallback: false as const,
                reply: cleanReplyText(nativeReply),
              };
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
    const rateKey = await getClientRateLimitKey("food_cal");
    if (!checkRateLimit(rateKey, 15, 60_000).allowed) {
      return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
    }

    const { apiKey, url, model } = await getAiConfig();
    if (!apiKey || (!data.caption?.trim() && !data.photoDataUrl)) {
      return { ok: false as const, fallback: true as const, calories: 0, summary: "" };
    }

    const safeCaption = sanitizePromptField(data.caption, 400);
    const userParts: Array<
      { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }
    > = [
      {
        type: "text",
        text: `Estimasi total kalori makanan/minuman untuk waktu makan '${data.slot}' di Indonesia.${
          safeCaption ? ` Catatan menu: "${safeCaption}".` : ""
        } Balas HANYA JSON valid format: {"calories": number, "summary": "ringkasan singkat makanan & kalorinya dalam bahasa Indonesia"}`,
      },
    ];

    if (
      data.photoDataUrl &&
      /^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(data.photoDataUrl)
    ) {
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
        signal: AbortSignal.timeout(15000),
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
