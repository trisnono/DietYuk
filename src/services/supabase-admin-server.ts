import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const DeleteAuthUserSchema = z.object({
  accessToken: z.string().min(10),
});

/**
 * Menghapus user dari Supabase Auth (auth.users) di sisi server bila
 * SUPABASE_SERVICE_ROLE_KEY tersedia. Jika tidak tersedia, mengembalikan
 * fallback: true agar client tetap membersihkan seluruh tabel publik & signOut.
 */
export const deleteAuthUserServer = createServerFn({ method: "POST" })
  .validator((data: z.infer<typeof DeleteAuthUserSchema>) => DeleteAuthUserSchema.parse(data))
  .handler(async ({ data }) => {
    const supabaseUrl = process.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"];
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

    if (!supabaseUrl || !serviceRoleKey) {
      return { ok: false as const, fallback: true as const };
    }

    try {
      const adminClient = createClient(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });

      const { data: userRes, error: userErr } = await adminClient.auth.getUser(data.accessToken);
      if (userErr || !userRes.user) {
        return { ok: false as const, fallback: true as const };
      }

      const { error: delErr } = await adminClient.auth.admin.deleteUser(userRes.user.id);
      if (delErr) {
        return { ok: false as const, fallback: true as const };
      }

      return { ok: true as const, fallback: false as const };
    } catch {
      return { ok: false as const, fallback: true as const };
    }
  });
