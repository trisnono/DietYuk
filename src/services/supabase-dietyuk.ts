import { isAuthorizedAdminEmail, createInitialDietYukState } from "@/config/dietyuk-constants";
import {
  isSupabaseConfigured,
  supabase,
  supabaseAnonKey,
  supabaseUrl,
} from "@/integrations/supabase/client";
import { downgradeExpiredSubscription, sanitizeGoogleMapsUrl } from "@/services/dietyuk-db";
import { hydratePaymentOrderFromRow } from "@/services/mayar-helpers";
import { syncExpiredSubscriptionServer } from "@/services/mayar-server";
import { deleteAuthUserServer } from "@/services/supabase-admin-server";
import type {
  CircleChatMessage,
  DailyProgress,
  DietBarengSession,
  DietType,
  DietYukDatabase,
  Gender,
  MissionSlot,
  PaymentOrder,
  StravaActivity,
  UserProfile,
  YukieSettings,
} from "@/types/dietyuk";

export interface SupabaseAuthResult {
  ok: boolean;
  message: string;
  userId?: string;
  email?: string | null;
  displayName?: string;
  hasSession?: boolean;
  errorCode?: "not_configured" | "provider_not_enabled" | "auth_error";
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  avatarEmoji: string;
  city: string;
  planTier: "starter" | "bestie_plus";
  currentStreak: number;
  longestStreak: number;
}

function formatAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "Email atau password salah, atau akun belum dikonfirmasi via email. Jika belum punya akun, pilih tab 'Daftar Baru'.";
  }
  if (
    lower.includes("email not confirmed") ||
    lower.includes("email link is invalid or has expired") ||
    lower.includes("otp_expired")
  ) {
    return "Email belum diverifikasi atau link verifikasi telah kedaluwarsa. Silakan kirim ulang link verifikasi baru di bawah.";
  }
  if (lower.includes("user already registered")) {
    return "Email ini sudah terdaftar. Silakan masuk di tab 'Masuk'.";
  }
  if (lower.includes("password should be at least")) {
    return "Password minimal 6 karakter.";
  }
  if (lower.includes("unable to validate email")) {
    return "Format email tidak valid. Periksa kembali alamat email kamu.";
  }
  return rawMessage;
}

export async function resendVerificationEmail(email: string): Promise<SupabaseAuthResult> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ok: false,
      errorCode: "not_configured",
      message:
        "Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.",
    };
  }

  const emailRedirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: email.trim(),
    options: {
      ...(emailRedirectTo ? { emailRedirectTo } : {}),
    },
  });

  if (error) {
    return {
      ok: false,
      errorCode: "auth_error",
      message: formatAuthErrorMessage(error.message),
    };
  }

  return {
    ok: true,
    message:
      "Link verifikasi baru telah dikirim ke email kamu! Silakan cek kotak masuk atau folder spam.",
  };
}

export async function signUpWithSupabase(
  email: string,
  password: string,
  name: string,
): Promise<SupabaseAuthResult> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ok: false,
      errorCode: "not_configured",
      message:
        "Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.",
    };
  }

  const emailRedirectTo =
    typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;

  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { name: name.trim() || "Bestie" },
      ...(emailRedirectTo ? { emailRedirectTo } : {}),
    },
  });

  if (error) {
    return {
      ok: false,
      errorCode: "auth_error",
      message: formatAuthErrorMessage(error.message),
    };
  }

  const displayName = name.trim() || email.split("@")[0] || "Bestie";
  const userId = data.user?.id;
  const hasSession = Boolean(data.session);
  if (userId && hasSession) {
    await bootstrapNewSupabaseUser(userId, displayName);
  }

  return {
    ok: true,
    message: hasSession
      ? "Akun Supabase berhasil dibuat & langsung login!"
      : "Akun berhasil dibuat! Cek email untuk verifikasi lalu masuk kembali.",
    ...(userId ? { userId } : {}),
    email: data.user?.email ?? email,
    displayName,
    hasSession,
  };
}

export async function signInWithSupabase(
  email: string,
  password: string,
): Promise<SupabaseAuthResult> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ok: false,
      errorCode: "not_configured",
      message:
        "Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env.",
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    return {
      ok: false,
      errorCode: "auth_error",
      message: formatAuthErrorMessage(error.message),
    };
  }

  const displayName =
    (data.user.user_metadata?.["full_name"] as string | undefined) ||
    (data.user.user_metadata?.["name"] as string | undefined) ||
    data.user.email?.split("@")[0] ||
    "Bestie";

  return {
    ok: true,
    message: "Berhasil masuk ke akun DietYuk!",
    userId: data.user.id,
    email: data.user.email ?? email,
    displayName,
    hasSession: Boolean(data.session),
  };
}

async function checkGoogleProviderEnabled(): Promise<boolean | null> {
  if (!supabaseUrl || !supabaseAnonKey || typeof fetch === "undefined") return null;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeout = controller ? globalThis.setTimeout(() => controller.abort(), 4000) : null;
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
      headers: { apikey: supabaseAnonKey },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { external?: Record<string, boolean> };
    if (payload?.external && typeof payload.external["google"] === "boolean") {
      return payload.external["google"];
    }
    return null;
  } catch {
    return null;
  } finally {
    if (timeout !== null) globalThis.clearTimeout(timeout);
  }
}

export async function signInWithGoogleSupabase(redirectPath = "/"): Promise<SupabaseAuthResult> {
  if (!supabase || !isSupabaseConfigured) {
    return {
      ok: false,
      errorCode: "not_configured",
      message:
        "Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env, lalu aktifkan Google Provider di Supabase Auth.",
    };
  }

  const googleEnabled = await checkGoogleProviderEnabled();
  if (googleEnabled === false) {
    return {
      ok: false,
      errorCode: "provider_not_enabled",
      message:
        "Login Google belum diaktifkan di Supabase Dashboard project ini (Authentication → Providers → Google).",
    };
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const redirectTo = origin ? `${origin}${redirectPath}` : undefined;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      ...(redirectTo ? { redirectTo } : {}),
      queryParams: {
        access_type: "offline",
        prompt: "select_account",
      },
    },
  });

  if (error) {
    const isDisabledProvider =
      error.message.toLowerCase().includes("not enabled") ||
      error.message.toLowerCase().includes("unsupported provider");
    return {
      ok: false,
      errorCode: isDisabledProvider ? "provider_not_enabled" : "auth_error",
      message: isDisabledProvider
        ? "Login Google belum diaktifkan di Supabase Dashboard (Authentication → Providers → Google)."
        : error.message,
    };
  }

  return {
    ok: true,
    message: "Mengalihkan ke halaman login Google...",
  };
}

export async function signOutFromSupabase(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function bootstrapNewSupabaseUser(
  userId: string,
  name: string,
  _userEmail?: string | null,
): Promise<void> {
  if (!supabase) return;
  const seed = createInitialDietYukState({ onboardingCompleted: false });

  await supabase.from("profiles").upsert({
    id: userId,
    name,
    full_name: name,
    city: seed.user.city,
    whatsapp_number: seed.user.whatsappNumber,
    goal: seed.user.goal,
    activity_role: seed.user.activityRole,
    onboarding_completed: false,
    avatar_emoji: seed.user.avatarEmoji,
    birth_date: seed.user.birthDate ?? null,
    gender: seed.user.gender ?? null,
    height_cm: seed.user.heightCm ?? null,
    weight_kg: seed.user.weightKg ?? null,
    target_weight_kg: seed.user.targetWeightKg ?? null,
    activity_level: seed.user.activityLevel ?? null,
    allergies: seed.user.allergies ?? [],
    diet_type: seed.user.dietType ?? null,
    bmi: seed.user.bmi ?? null,
    bmr: seed.user.bmr ?? null,
    daily_calorie_target: seed.user.dailyCalorieTarget ?? null,
  });

  await supabase.from("streaks").upsert({
    user_id: userId,
    current_streak: 0,
    longest_streak: 0,
    freeze_available_per_week: 1,
    freeze_used_this_week: 0,
    weekly_collage_ready: false,
  });

  await supabase.from("yukie_settings").upsert({
    user_id: userId,
    selected_persona: seed.yukie.selectedPersona,
    whatsapp_connected: false,
    is_paused: false,
    quiet_hours_enabled: true,
    quiet_hours_start: "22:00",
    quiet_hours_end: "06:30",
    direct_camera_link_token: `dy-cam-${userId.slice(0, 8)}`,
  });

  await supabase.from("strava_connections").upsert({
    user_id: userId,
    connected: false,
    athlete_name: name,
    athlete_handle: `@${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "bestie"}.run`,
    club_name: seed.strava.clubName,
    club_members_count: seed.strava.clubMembersCount,
    weekly_target_km: seed.strava.weeklyTargetKm,
    auto_sync_to_siang_mission: true,
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  const { data: dayRow } = await supabase
    .from("daily_progress")
    .upsert(
      {
        user_id: userId,
        day_number: 1,
        progress_date: todayStr,
        status: "active",
        unlocked_at: new Date().toISOString(),
      },
      { onConflict: "user_id,day_number" },
    )
    .select("id")
    .single();

  if (dayRow?.id) {
    await supabase.from("meals").upsert([
      {
        user_id: userId,
        daily_progress_id: dayRow.id,
        day_number: 1,
        slot: "pagi",
        title: "Pagi • Fuel Up",
        subtitle: "Roti, bubur, atau nasi uduk porsi wajar — sah!",
        completed: false,
      },
      {
        user_id: userId,
        daily_progress_id: dayRow.id,
        day_number: 1,
        slot: "siang",
        title: "Siang • Balanced & Move",
        subtitle: "Makan siang seimbang atau bukti gerak (jalan/tangga)",
        completed: false,
      },
      {
        user_id: userId,
        daily_progress_id: dayRow.id,
        day_number: 1,
        slot: "malam",
        title: "Malam • Mindful Closing",
        subtitle: "Makan malam ringan + 1 tag mood hari ini",
        completed: false,
      },
    ]);
  }
}

export async function fetchUserStateFromSupabase(userId: string): Promise<DietYukDatabase | null> {
  if (!supabase) return null;

  const [
    profileRes,
    streakRes,
    daysRes,
    mealsRes,
    yukieRes,
    challengesRes,
    participantsRes,
    messagesRes,
    ordersRes,
    stravaConnRes,
    stravaActsRes,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("streaks").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("daily_progress")
      .select("*")
      .eq("user_id", userId)
      .order("day_number", { ascending: true }),
    supabase.from("meals").select("*").eq("user_id", userId),
    supabase.from("yukie_settings").select("*").eq("user_id", userId).maybeSingle(),
    supabase.from("challenges").select("*").order("created_at", { ascending: false }),
    supabase.from("challenge_participants").select("challenge_id, user_id"),
    supabase.from("circle_messages").select("*").order("created_at", { ascending: true }).limit(50),
    supabase
      .from("payment_orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1),
    supabase.from("strava_connections").select("*").eq("user_id", userId).maybeSingle(),
    supabase
      .from("strava_activities")
      .select("*")
      .eq("user_id", userId)
      .order("recorded_at", { ascending: false }),
  ]);

  const seed = createInitialDietYukState({ onboardingCompleted: false });
  const profile = profileRes.data;
  if (!profile) {
    return null;
  }

  const rawUser: UserProfile = {
    id: profile.id,
    name: profile.full_name || profile.name || "Bestie",
    fullName: profile.full_name || profile.name || "Bestie",
    role: profile.role === "admin" ? "admin" : "user",
    city: profile.city,
    locationCoords:
      profile.location_lat !== null && profile.location_lng !== null
        ? { lat: profile.location_lat, lng: profile.location_lng }
        : null,
    locationSource: profile.location_source,
    whatsappNumber: profile.whatsapp_number,
    goal: profile.goal,
    activityRole: profile.activity_role,
    planTier: profile.plan_tier,
    billingCycle: profile.billing_cycle,
    subscriptionExpiresAt: profile.subscription_expires_at,
    onboardingCompleted: profile.onboarding_completed,
    avatarEmoji: profile.avatar_emoji || "🙋‍♀️",
    avatarUrl: profile.avatar_url ?? null,
    createdAt: profile.created_at,
    birthDate: profile.birth_date ?? seed.user.birthDate ?? "2001-05-14",
    gender:
      profile.gender === "male"
        ? "laki-laki"
        : profile.gender === "female"
          ? "perempuan"
          : ((profile.gender as Gender | null) ?? seed.user.gender ?? "perempuan"),
    heightCm: profile.height_cm ? Number(profile.height_cm) : (seed.user.heightCm ?? 160),
    weightKg: profile.weight_kg ? Number(profile.weight_kg) : (seed.user.weightKg ?? 58),
    targetWeightKg: profile.target_weight_kg
      ? Number(profile.target_weight_kg)
      : (seed.user.targetWeightKg ?? 52),
    activityLevel: profile.activity_level ?? seed.user.activityLevel ?? "cukup_aktif",
    allergies: Array.isArray(profile.allergies) ? profile.allergies : (seed.user.allergies ?? []),
    dietType: (profile.diet_type as DietType | null) ?? seed.user.dietType ?? "tidak_ada",
    bmi: profile.bmi ? Number(profile.bmi) : (seed.user.bmi ?? 22.7),
    bmr: profile.bmr ? Number(profile.bmr) : (seed.user.bmr ?? 1350),
    dailyCalorieTarget: profile.daily_calorie_target
      ? Number(profile.daily_calorie_target)
      : (seed.user.dailyCalorieTarget ?? 1600),
    weightHistory: seed.user.weightHistory ?? [],
  };

  const { user, downgraded: subscriptionDowngraded } = downgradeExpiredSubscription(rawUser);
  if (subscriptionDowngraded && supabase) {
    void supabase.auth
      .getSession()
      .then(({ data }) => {
        const token = data.session?.access_token;
        if (token) {
          return syncExpiredSubscriptionServer({ data: { accessToken: token } });
        }
        return undefined;
      })
      .catch(() => {
        // Non-fatal: state client sudah otomatis diturunkan ke starter
      });
  }

  const mealRows = mealsRes.data ?? [];
  const days: DailyProgress[] = (daysRes.data ?? []).map((dp) => {
    const getSlot = (slot: MissionSlot) => {
      const m = mealRows.find((r) => r.daily_progress_id === dp.id && r.slot === slot);
      return {
        slot,
        title: m?.title ?? slot,
        subtitle: m?.subtitle ?? "",
        completed: m?.completed ?? false,
        ...(m?.photo_url ? { photoUrl: m.photo_url } : {}),
        ...(m?.photo_emoji ? { photoEmoji: m.photo_emoji } : {}),
        ...(m?.caption ? { caption: m.caption } : {}),
        ...(m?.uploaded_at ? { uploadedAt: m.uploaded_at } : {}),
      };
    };

    return {
      dayNumber: dp.day_number,
      date: dp.progress_date,
      status: dp.status,
      ...(dp.unlocked_at ? { unlockedAt: dp.unlocked_at } : {}),
      ...(dp.mood_tag ? { moodTag: dp.mood_tag } : {}),
      streakFreezeUsed: dp.streak_freeze_used,
      missions: {
        pagi: getSlot("pagi"),
        siang: getSlot("siang"),
        malam: getSlot("malam"),
      },
    };
  });

  const participantRows = participantsRes.data ?? [];
  const sessions: DietBarengSession[] =
    (challengesRes.data ?? []).length > 0
      ? (challengesRes.data ?? []).map((ch) => {
          const joinedList = participantRows.filter((p) => p.challenge_id === ch.id);
          const rawPace = ch.pace_or_level ?? "";
          const isClosed = rawPace.includes("[TUTUP]");
          const cleanPace = rawPace.replace("[TUTUP]", "").trim();
          const isCfd =
            ch.category === "lari" &&
            (cleanPace.toUpperCase().includes("CFD") || ch.title.toUpperCase().includes("CFD"));
          const mapsUrl = sanitizeGoogleMapsUrl(ch.maps_query);

          return {
            id: ch.id,
            category: ch.category,
            eventType: isCfd ? "cfd" : ch.category,
            title: ch.title,
            subtitle: ch.subtitle,
            location: ch.location,
            ...(ch.maps_query && !mapsUrl ? { mapsQuery: ch.maps_query } : {}),
            ...(mapsUrl ? { mapsUrl } : {}),
            scheduleLabel: ch.schedule_label,
            paceOrLevel: cleanPace,
            participantCount: joinedList.length,
            maxParticipants: ch.max_participants,
            isJoined: joinedList.some((p) => p.user_id === userId),
            isClosed,
            hostName: ch.host_name,
            hostCity: ch.host_city,
            participants: joinedList.map((p) => ({
              id: p.user_id,
              name: p.user_id === userId ? user.name : `Member (${p.user_id.slice(0, 6)})`,
              ...(p.user_id === userId ? { avatarEmoji: user.avatarEmoji } : {}),
            })),
          };
        })
      : seed.sessions;

  const LEGACY_TEST_TEXTS = new Set(["besok", "halo", "124"]);
  const LEGACY_SEED_IDS = new Set(["msg_1", "msg_2", "msg_3", "msg_4"]);

  const loadedMessages: CircleChatMessage[] = (messagesRes.data ?? [])
    .filter((msg) => {
      if (LEGACY_SEED_IDS.has(msg.id)) return false;
      if (LEGACY_TEST_TEXTS.has(msg.text.trim().toLowerCase())) return false;
      return true;
    })
    .map((msg) => {
      const hasPinPrefix = msg.text.startsWith("[PIN] ");
      const cleanText = hasPinPrefix ? msg.text.slice(6) : msg.text;
      const isPinned = hasPinPrefix || msg.id.startsWith("pin_");
      return {
        id: msg.id,
        senderName: msg.sender_name,
        senderEmoji: msg.sender_emoji,
        senderRole: msg.user_id === userId ? "me" : msg.sender_role,
        ...(msg.streak_badge !== null ? { streakBadge: msg.streak_badge } : {}),
        ...(isPinned ? { isPinned: true } : {}),
        text: cleanText,
        ...(msg.photo_emoji ? { photoEmoji: msg.photo_emoji } : {}),
        ...(msg.photo_caption ? { photoCaption: msg.photo_caption } : {}),
        timestamp: msg.timestamp_label,
      };
    });

  const hasPinnedAdminMsg = loadedMessages.some((m) => m.senderRole === "admin" && m.isPinned);
  const circleMessages: CircleChatMessage[] = hasPinnedAdminMsg
    ? loadedMessages
    : [...seed.circleMessages, ...loadedMessages];

  const latestOrder = ordersRes.data?.[0];
  const hydratedOrder = latestOrder ? hydratePaymentOrderFromRow(latestOrder) : null;
  let activeOrder: PaymentOrder | null =
    hydratedOrder && hydratedOrder.provider === "mayar" && hydratedOrder.status !== "paid"
      ? hydratedOrder
      : null;

  if (
    activeOrder &&
    (activeOrder.status === "pending" || activeOrder.status === "unpaid") &&
    new Date(activeOrder.expiresAt).getTime() <= Date.now()
  ) {
    activeOrder = { ...activeOrder, status: "expired", gatewayStatus: "expired" };
    void supabase
      .from("payment_orders")
      .update({ status: "expired" })
      .eq("id", activeOrder.id)
      .eq("user_id", userId);
  }

  const streak = streakRes.data;
  const yukie = yukieRes.data;
  const stravaConn = stravaConnRes.data;
  const stravaActs: StravaActivity[] = (stravaActsRes.data ?? []).map((a) => ({
    id: a.id,
    title: a.title,
    type: a.type,
    distanceKm: Number(a.distance_km),
    durationMinutes: a.duration_minutes,
    paceLabel: a.pace_label,
    steps: a.steps,
    recordedAt: a.recorded_at,
    syncedToMission: a.synced_to_mission,
    kudosCount: a.kudos_count,
  }));

  const { data: sessionData } = await supabase.auth.getSession();
  const rawMetaDays = sessionData.session?.user.user_metadata?.["completed_workout_days"];
  const cloudWorkoutDays = Array.isArray(rawMetaDays)
    ? rawMetaDays.filter(
        (d): d is number => typeof d === "number" && Number.isInteger(d) && d >= 1 && d <= 30,
      )
    : undefined;

  return {
    schemaVersion: 1,
    user,
    streak: streak
      ? {
          currentStreak: streak.current_streak,
          longestStreak: streak.longest_streak,
          freezeAvailablePerWeek: streak.freeze_available_per_week,
          freezeUsedThisWeek: streak.freeze_used_this_week,
          weeklyCollageReady: streak.weekly_collage_ready,
        }
      : seed.streak,
    days: days.length > 0 ? days : seed.days,
    ...(cloudWorkoutDays ? { completedWorkoutDays: cloudWorkoutDays } : {}),
    yukie: yukie
      ? {
          selectedPersona: yukie.selected_persona,
          whatsappConnected: yukie.whatsapp_connected,
          isPaused: yukie.is_paused,
          quietHoursEnabled: yukie.quiet_hours_enabled,
          quietHoursStart: yukie.quiet_hours_start,
          quietHoursEnd: yukie.quiet_hours_end,
          directCameraLinkToken: yukie.direct_camera_link_token,
          lastReminderSentAt: yukie.last_reminder_sent_at,
        }
      : seed.yukie,
    sessions,
    circleMessages,
    activeOrder,
    strava: stravaConn
      ? {
          connected: stravaConn.connected,
          athleteName: stravaConn.athlete_name,
          athleteHandle: stravaConn.athlete_handle,
          clubName: stravaConn.club_name,
          clubMembersCount: stravaConn.club_members_count,
          weeklyTargetKm: Number(stravaConn.weekly_target_km),
          autoSyncToSiangMission: stravaConn.auto_sync_to_siang_mission,
          lastSyncedAt: stravaConn.last_synced_at,
          activities: stravaActs,
        }
      : seed.strava,
  };
}

export async function syncProfileToSupabase(user: UserProfile): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  const fullPayload = {
    id: uid,
    name: user.name,
    full_name: user.fullName || user.name,
    city: user.city,
    location_lat: user.locationCoords?.lat ?? null,
    location_lng: user.locationCoords?.lng ?? null,
    location_source: user.locationSource ?? "manual",
    whatsapp_number: user.whatsappNumber,
    goal: user.goal,
    activity_role: user.activityRole,
    onboarding_completed: user.onboardingCompleted,
    avatar_emoji: user.avatarEmoji,
    avatar_url: user.avatarUrl ?? null,
    birth_date: user.birthDate ?? null,
    gender: user.gender ?? null,
    height_cm: user.heightCm ?? null,
    weight_kg: user.weightKg ?? null,
    target_weight_kg: user.targetWeightKg ?? null,
    activity_level: user.activityLevel ?? null,
    allergies: user.allergies ?? [],
    diet_type: user.dietType ?? null,
    bmi: user.bmi ?? null,
    bmr: user.bmr ?? null,
    daily_calorie_target: user.dailyCalorieTarget ?? null,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("profiles").upsert(fullPayload);

  // Fallback graceful jika skema DB belum di-alter
  if (error) {
    console.warn("Retrying profile upsert with core columns:", error.message);
    await supabase.from("profiles").upsert({
      id: uid,
      name: user.name,
      city: user.city,
      location_lat: user.locationCoords?.lat ?? null,
      location_lng: user.locationCoords?.lng ?? null,
      location_source: user.locationSource ?? "manual",
      whatsapp_number: user.whatsappNumber,
      goal: user.goal,
      activity_role: user.activityRole,
      onboarding_completed: user.onboardingCompleted,
      avatar_emoji: user.avatarEmoji,
      updated_at: new Date().toISOString(),
    });
  }
}

export async function uploadAvatarToSupabase(
  userId: string,
  file: File,
): Promise<{ ok: boolean; url?: string; message: string }> {
  if (!supabase || !isSupabaseConfigured) {
    // Local fallback data URL jika supabase belum terkoneksi
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          ok: true,
          url: reader.result as string,
          message: "Foto profil berhasil diperbarui secara lokal.",
        });
      };
      reader.onerror = () => {
        resolve({ ok: false, message: "Gagal membaca file gambar." });
      };
      reader.readAsDataURL(file);
    });
  }

  const fileExt = file.name.split(".").pop() || "png";
  const filePath = `${userId}/${Date.now()}.${fileExt}`;

  try {
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      console.warn("Storage upload error (fallback ke data URL):", uploadError.message);
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            ok: true,
            url: reader.result as string,
            message: "Foto profil tersimpan (menggunakan penyimpanan lokal aman).",
          });
        };
        reader.onerror = () => {
          resolve({ ok: false, message: uploadError.message });
        };
        reader.readAsDataURL(file);
      });
    }

    const { data: publicUrlData } = supabase.storage.from("avatars").getPublicUrl(filePath);
    return {
      ok: true,
      url: publicUrlData.publicUrl,
      message: "Foto profil berhasil diunggah ke Supabase Storage!",
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Terjadi kesalahan upload";
    return { ok: false, message: errorMsg };
  }
}

export async function deleteAccountInSupabase(): Promise<{ ok: boolean; message: string }> {
  if (!supabase) {
    return { ok: true, message: "Akun dan seluruh data lokal berhasil dihapus." };
  }

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData.session;
    const uid = session?.user.id;

    if (uid) {
      // Hapus seluruh data milik user di semua tabel publik agar tidak tersisa / nyangkut
      // (karena tabel-tabel ini mereferensikan auth.users, bukan profiles)
      const tablesByUserId = [
        "meals",
        "diet_logs",
        "daily_progress",
        "streaks",
        "yukie_settings",
        "bestie_subscriptions",
        "payment_orders",
        "strava_connections",
        "challenge_participants",
        "circle_messages",
      ] as const;

      for (const table of tablesByUserId) {
        await supabase.from(table).delete().eq("user_id", uid);
      }

      await supabase.from("profiles").delete().eq("id", uid);

      // Coba hapus akun auth.users di server jika SUPABASE_SERVICE_ROLE_KEY tersedia
      if (session?.access_token) {
        try {
          await deleteAuthUserServer({ data: { accessToken: session.access_token } });
        } catch {
          // Abaikan jika server admin key tidak dikonfigurasi
        }
      }
    }

    await supabase.auth.signOut({ scope: "local" });
    return {
      ok: true,
      message: "Akun dan seluruh data berhasil dihapus serta sesi telah diakhiri.",
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Gagal menghapus akun";
    return { ok: false, message: msg };
  }
}

export async function syncDaysAndStreakToSupabase(db: DietYukDatabase): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  await supabase.from("streaks").upsert({
    user_id: uid,
    current_streak: db.streak.currentStreak,
    longest_streak: db.streak.longestStreak,
    freeze_available_per_week: db.streak.freezeAvailablePerWeek,
    freeze_used_this_week: db.streak.freezeUsedThisWeek,
    weekly_collage_ready: db.streak.weeklyCollageReady,
    updated_at: new Date().toISOString(),
  });

  for (const day of db.days) {
    const { data: dpRow } = await supabase
      .from("daily_progress")
      .upsert(
        {
          user_id: uid,
          day_number: day.dayNumber,
          progress_date: day.date,
          status: day.status,
          unlocked_at: day.unlockedAt ?? null,
          mood_tag: day.moodTag ?? null,
          streak_freeze_used: day.streakFreezeUsed ?? false,
        },
        { onConflict: "user_id,day_number" },
      )
      .select("id")
      .single();

    if (dpRow?.id) {
      const slots: MissionSlot[] = ["pagi", "siang", "malam"];
      await supabase.from("meals").upsert(
        slots.map((slot) => {
          const m = day.missions[slot];
          return {
            user_id: uid,
            daily_progress_id: dpRow.id,
            day_number: day.dayNumber,
            slot,
            title: m.title,
            subtitle: m.subtitle,
            completed: m.completed,
            photo_url: m.photoUrl ?? null,
            photo_emoji: m.photoEmoji ?? null,
            caption: m.caption ?? null,
            uploaded_at: m.uploadedAt ?? null,
          };
        }),
        { onConflict: "daily_progress_id,slot" },
      );
    }
  }
}

export async function logDietActionToSupabase(
  dayNumber: number,
  slot: MissionSlot,
  actionType: "photo_upload" | "strava_sync" | "auto_unlock" | "streak_freeze",
  notes?: string,
): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  await supabase.from("diet_logs").insert({
    user_id: uid,
    day_number: dayNumber,
    slot,
    action_type: actionType,
    notes: notes ?? null,
  });
}

export async function syncYukieToSupabase(yukie: YukieSettings): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  await supabase.from("yukie_settings").upsert({
    user_id: uid,
    selected_persona: yukie.selectedPersona,
    whatsapp_connected: yukie.whatsappConnected,
    is_paused: yukie.isPaused,
    quiet_hours_enabled: yukie.quietHoursEnabled,
    quiet_hours_start: yukie.quietHoursStart,
    quiet_hours_end: yukie.quietHoursEnd,
    direct_camera_link_token: yukie.directCameraLinkToken,
    last_reminder_sent_at: yukie.lastReminderSentAt,
  });
}

export async function syncCompletedWorkoutDaysToSupabase(days: number[]): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session?.user) return;
  const sanitized = Array.from(
    new Set(days.filter((d) => Number.isInteger(d) && d >= 1 && d <= 30)),
  ).sort((a, b) => a - b);

  await supabase.auth.updateUser({
    data: { completed_workout_days: sanitized },
  });
}

export async function syncChallengeToggleToSupabase(
  challengeId: string,
  joined: boolean,
  currentStreak: number,
): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  if (joined) {
    await supabase.from("challenge_participants").upsert({
      challenge_id: challengeId,
      user_id: uid,
      streak_score: currentStreak,
    });
  } else {
    await supabase
      .from("challenge_participants")
      .delete()
      .eq("challenge_id", challengeId)
      .eq("user_id", uid);
  }
}

export async function createChallengeInSupabase(session: DietBarengSession): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  const paceWithFlags = [session.paceOrLevel, session.isClosed ? "[TUTUP]" : ""]
    .filter(Boolean)
    .join(" ")
    .trim();

  const safeMapsUrl = sanitizeGoogleMapsUrl(session.mapsUrl);
  await supabase.from("challenges").insert({
    id: session.id,
    category: session.category,
    title: session.title,
    subtitle: session.subtitle,
    location: session.location,
    maps_query: safeMapsUrl || session.mapsQuery || null,
    schedule_label: session.scheduleLabel,
    pace_or_level: paceWithFlags || "Pemula Friendly",
    max_participants: session.maxParticipants,
    host_name: session.hostName,
    host_city: session.hostCity,
    created_by: uid,
  });
}

export async function adminUpdateChallengeInSupabase(session: DietBarengSession): Promise<void> {
  if (!supabase) return;
  const paceWithFlags = [session.paceOrLevel, session.isClosed ? "[TUTUP]" : ""]
    .filter(Boolean)
    .join(" ")
    .trim();

  const safeMapsUrl = sanitizeGoogleMapsUrl(session.mapsUrl);
  await supabase
    .from("challenges")
    .update({
      category: session.category,
      title: session.title,
      subtitle: session.subtitle,
      location: session.location,
      maps_query: safeMapsUrl || session.mapsQuery || null,
      schedule_label: session.scheduleLabel,
      pace_or_level: paceWithFlags || "Pemula Friendly",
      max_participants: session.maxParticipants,
      host_name: session.hostName,
      host_city: session.hostCity,
    })
    .eq("id", session.id);
}

export async function sendCircleMessageToSupabase(msg: CircleChatMessage): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  const persistedText =
    msg.isPinned && !msg.text.startsWith("[PIN] ") ? `[PIN] ${msg.text}` : msg.text;

  await supabase.from("circle_messages").insert({
    id: msg.id,
    user_id: uid,
    sender_name: msg.senderName,
    sender_emoji: msg.senderEmoji,
    sender_role: msg.senderRole,
    streak_badge: msg.streakBadge ?? null,
    text: persistedText,
    photo_emoji: msg.photoEmoji ?? null,
    photo_caption: msg.photoCaption ?? null,
    timestamp_label: msg.timestamp,
  });
}

export async function adminTogglePinMessageInSupabase(
  messageId: string,
  text: string,
  isPinned: boolean,
): Promise<void> {
  if (!supabase) return;
  const cleanText = text.startsWith("[PIN] ") ? text.slice(6) : text;
  const persistedText = isPinned ? `[PIN] ${cleanText}` : cleanText;
  await supabase.from("circle_messages").update({ text: persistedText }).eq("id", messageId);
}

type SupabaseRpcResult = { data: unknown; error: { message: string } | null };
type SupabaseRpcClient = {
  rpc: (fn: string, params?: Record<string, unknown>) => Promise<SupabaseRpcResult>;
};

interface RawAdminMemberRow {
  id: string;
  name: string;
  email?: string;
  avatarEmoji?: string;
  avatar_emoji?: string;
  city?: string;
  role?: string;
  planTier?: string;
  plan_tier?: string;
  currentStreak?: number;
  current_streak?: number;
  createdAt?: string;
  created_at?: string;
  whatsappNumber?: string;
  whatsapp_number?: string;
}

interface RawAdminOrderRow {
  id: string;
  userId?: string;
  user_id?: string;
  userName?: string;
  user_name?: string;
  planCycle?: "monthly" | "quarterly";
  plan_cycle?: "monthly" | "quarterly";
  amountIdr?: number;
  amount_idr?: number;
  status: AdminQrisOrderRecord["status"];
  createdAt?: string;
  created_at?: string;
  expiresAt?: string;
  expires_at?: string;
}

export async function syncOrderToSupabase(order: PaymentOrder, _user?: UserProfile): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  // Client tidak boleh menandai order 'paid'; status lunas hanya diproses server via Mayar webhook/verify
  const safeStatus = order.status === "paid" ? "pending" : order.status;

  try {
    const { error: orderErr } = await supabase.from("payment_orders").upsert({
      id: order.id,
      user_id: uid,
      plan_cycle: order.planCycle,
      amount_idr: order.amountIdr,
      method: "qris",
      status: safeStatus,
      created_at: order.createdAt,
      expires_at: order.expiresAt,
      paid_at: null,
      qris_payload: order.qrisPayload,
    });
    if (orderErr) {
      console.warn("syncOrderToSupabase upsert payment_orders notice:", orderErr.message);
    }
  } catch (err) {
    console.warn("syncOrderToSupabase upsert payment_orders exception:", err);
  }
}

export async function syncStravaToSupabase(
  db: DietYukDatabase,
  newActivity?: StravaActivity,
): Promise<void> {
  if (!supabase) return;
  const { data: sessionData } = await supabase.auth.getSession();
  const uid = sessionData.session?.user.id;
  if (!uid) return;

  await supabase.from("strava_connections").upsert({
    user_id: uid,
    connected: db.strava.connected,
    athlete_name: db.strava.athleteName,
    athlete_handle: db.strava.athleteHandle,
    club_name: db.strava.clubName,
    club_members_count: db.strava.clubMembersCount,
    weekly_target_km: db.strava.weeklyTargetKm,
    auto_sync_to_siang_mission: db.strava.autoSyncToSiangMission,
    last_synced_at: db.strava.lastSyncedAt,
  });

  if (newActivity) {
    await supabase.from("strava_activities").upsert({
      id: newActivity.id,
      user_id: uid,
      title: newActivity.title,
      type: newActivity.type,
      distance_km: newActivity.distanceKm,
      duration_minutes: newActivity.durationMinutes,
      pace_label: newActivity.paceLabel,
      steps: newActivity.steps,
      recorded_at: newActivity.recordedAt,
      synced_to_mission: newActivity.syncedToMission,
      kudos_count: newActivity.kudosCount,
    });
  }
}

export async function fetchLeaderboardFromSupabase(): Promise<LeaderboardEntry[]> {
  if (!supabase) return [];

  try {
    const { data: rpcData, error: rpcError } = await (supabase as unknown as SupabaseRpcClient).rpc(
      "get_leaderboard",
    );
    if (!rpcError && Array.isArray(rpcData)) {
      return (
        rpcData as Array<{
          user_id: string;
          name: string;
          avatar_emoji: string;
          city: string;
          plan_tier: "starter" | "bestie_plus";
          current_streak: number;
          longest_streak: number;
        }>
      ).map((row) => ({
        userId: row.user_id,
        name: row.name,
        avatarEmoji: row.avatar_emoji,
        city: row.city,
        planTier: row.plan_tier,
        currentStreak: row.current_streak,
        longestStreak: row.longest_streak,
      }));
    }
  } catch {
    // Fallback ke view leaderboard_view jika RPC belum dimigrasi
  }

  const { data, error } = await supabase
    .from("leaderboard_view")
    .select("*")
    .order("current_streak", { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row) => ({
    userId: row.user_id,
    name: row.name,
    avatarEmoji: row.avatar_emoji,
    city: row.city,
    planTier: row.plan_tier,
    currentStreak: row.current_streak,
    longestStreak: row.longest_streak,
  }));
}

export interface AdminMemberRecord {
  id: string;
  name: string;
  email?: string | undefined;
  avatarEmoji: string;
  city: string;
  role: "user" | "admin";
  planTier: "starter" | "bestie_plus";
  currentStreak: number;
  createdAt?: string | undefined;
  whatsappNumber?: string | undefined;
}

export interface AdminQrisOrderRecord {
  id: string;
  userId: string;
  userName: string;
  planCycle: "monthly" | "quarterly";
  amountIdr: number;
  status: "pending" | "unpaid" | "paid" | "failed" | "expired";
  createdAt: string;
  expiresAt: string;
}

export async function fetchAdminOverviewFromSupabase(): Promise<{
  members: AdminMemberRecord[];
  orders: AdminQrisOrderRecord[];
}> {
  if (!supabase) return { members: [], orders: [] };

  // 1. Coba panggil RPC get_admin_overview() yang mengembalikan members & orders secara realtime (Security Definer)
  try {
    const { data: overviewData, error: overviewErr } = await (
      supabase as unknown as SupabaseRpcClient
    ).rpc("get_admin_overview");
    const parsedOverview = overviewData as {
      members?: RawAdminMemberRow[];
      orders?: RawAdminOrderRow[];
    } | null;
    if (!overviewErr && parsedOverview && Array.isArray(parsedOverview.members)) {
      const members: AdminMemberRecord[] = parsedOverview.members.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        avatarEmoji: m.avatarEmoji || m.avatar_emoji || "🥑",
        city: m.city || "Sekitar Kamu",
        role: m.role === "admin" ? "admin" : "user",
        planTier:
          m.planTier === "bestie_plus" || m.plan_tier === "bestie_plus" ? "bestie_plus" : "starter",
        currentStreak: m.currentStreak ?? m.current_streak ?? 0,
        createdAt: m.createdAt || m.created_at,
        whatsappNumber: m.whatsappNumber || m.whatsapp_number,
      }));

      const orders: AdminQrisOrderRecord[] = (parsedOverview.orders ?? []).map((o) => ({
        id: o.id,
        userId: o.userId || o.user_id || "",
        userName: o.userName || o.user_name || "Member",
        planCycle: o.planCycle || o.plan_cycle || "monthly",
        amountIdr: o.amountIdr ?? o.amount_idr ?? 0,
        status: o.status,
        createdAt: o.createdAt || o.created_at || "",
        expiresAt: o.expiresAt || o.expires_at || "",
      }));

      return { members, orders };
    }
  } catch (err) {
    console.warn("RPC get_admin_overview notice:", err);
  }

  // 2. Fallback: Panggil RPC get_admin_users() yang membaca langsung dari auth.users & profiles
  try {
    const { data: rpcMembersData, error: rpcErr } = await (
      supabase as unknown as SupabaseRpcClient
    ).rpc("get_admin_users");
    const rpcMembers = rpcMembersData as RawAdminMemberRow[] | null;
    if (!rpcErr && Array.isArray(rpcMembers) && rpcMembers.length > 0) {
      const { data: ordersData, error: ordersErr } = await supabase
        .from("payment_orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);

      if (ordersErr) {
        console.warn("fetchAdminOverview payment_orders query warning:", ordersErr.message);
      }

      const orders: AdminQrisOrderRecord[] = ((ordersData ?? []) as RawAdminOrderRow[]).map(
        (o) => ({
          id: o.id,
          userId: o.user_id || "",
          userName: rpcMembers.find((m) => m.id === o.user_id)?.name ?? "Member",
          planCycle: o.plan_cycle || "monthly",
          amountIdr: o.amount_idr ?? 0,
          status: o.status,
          createdAt: o.created_at || "",
          expiresAt: o.expires_at || "",
        }),
      );

      return {
        members: rpcMembers.map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          avatarEmoji: m.avatar_emoji || "🥑",
          city: m.city || "Sekitar Kamu",
          role: m.role === "admin" ? "admin" : "user",
          planTier: m.plan_tier === "bestie_plus" ? "bestie_plus" : "starter",
          currentStreak: m.current_streak ?? 0,
          createdAt: m.created_at,
          whatsappNumber: m.whatsapp_number,
        })),
        orders,
      };
    }
  } catch (err) {
    console.warn("RPC get_admin_users fallback notice:", err);
  }

  // 3. Fallback query langsung dari tabel public.profiles, streaks, payment_orders
  const [profilesRes, streaksRes, ordersRes] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
    supabase.from("streaks").select("user_id, current_streak"),
    supabase
      .from("payment_orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (profilesRes.error) {
    console.warn("fetchAdminOverview profiles warning:", profilesRes.error.message);
  }
  if (ordersRes.error) {
    console.warn("fetchAdminOverview orders warning:", ordersRes.error.message);
  }

  const profiles = profilesRes.data ?? [];
  const streaks = streaksRes.data ?? [];

  const members: AdminMemberRecord[] = profiles.map((p) => ({
    id: p.id,
    name: p.name || p.full_name || "Member",
    avatarEmoji: p.avatar_emoji || "🥑",
    city: p.city || "Indonesia",
    role: p.role === "admin" ? "admin" : "user",
    planTier: p.plan_tier === "bestie_plus" ? "bestie_plus" : "starter",
    currentStreak: streaks.find((s) => s.user_id === p.id)?.current_streak ?? 0,
    createdAt: p.created_at,
    whatsappNumber: p.whatsapp_number,
  }));

  const orders: AdminQrisOrderRecord[] = (ordersRes.data ?? []).map((o) => ({
    id: o.id,
    userId: o.user_id,
    userName: profiles.find((p) => p.id === o.user_id)?.name ?? "Member",
    planCycle: o.plan_cycle,
    amountIdr: o.amount_idr,
    status: o.status,
    createdAt: o.created_at,
    expiresAt: o.expires_at,
  }));

  return { members, orders };
}

export async function adminSetOrderStatusInSupabase(
  orderId: string,
  userId: string,
  planCycle: "monthly" | "quarterly",
  status: "paid" | "expired",
): Promise<void> {
  if (!supabase) return;

  // 1. Coba panggil RPC admin_verify_order jika tersedia
  try {
    const { error: rpcErr } = await (supabase as unknown as SupabaseRpcClient).rpc(
      "admin_verify_order",
      {
        target_order_id: orderId,
        new_status: status,
      },
    );
    if (!rpcErr) return;
  } catch {
    // Fallback ke direct update
  }

  // 2. Direct update payment_orders dan profiles
  const nowIso = new Date().toISOString();
  await supabase
    .from("payment_orders")
    .update({
      status,
      paid_at: status === "paid" ? nowIso : null,
    })
    .eq("id", orderId);

  if (status === "paid") {
    const exp = new Date();
    exp.setDate(exp.getDate() + (planCycle === "quarterly" ? 90 : 30));
    await supabase
      .from("profiles")
      .update({
        plan_tier: "bestie_plus",
        billing_cycle: planCycle,
        subscription_expires_at: exp.toISOString(),
      })
      .eq("id", userId);
  }
}

export async function adminUpdateMemberInSupabase(
  userId: string,
  patch: { planTier?: "starter" | "bestie_plus"; role?: "user" | "admin" },
): Promise<void> {
  if (!supabase) return;

  // 1. Coba panggil RPC admin_set_member_plan jika tersedia
  try {
    const { error: rpcErr } = await (supabase as unknown as SupabaseRpcClient).rpc(
      "admin_set_member_plan",
      {
        target_user_id: userId,
        new_plan: patch.planTier ?? null,
        new_role: patch.role ?? null,
      },
    );
    if (!rpcErr) return;
  } catch {
    // Fallback ke direct update
  }

  // 2. Direct update profiles
  await supabase
    .from("profiles")
    .update({
      ...(patch.planTier ? { plan_tier: patch.planTier } : {}),
      ...(patch.role ? { role: patch.role } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);
}

export async function adminDeleteMessageInSupabase(messageId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from("circle_messages").delete().eq("id", messageId);
}

export async function adminDeleteChallengeInSupabase(challengeId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from("challenges").delete().eq("id", challengeId);
}

export async function fetchChallengeParticipantsForAdmin(): Promise<
  Array<{ challengeId: string; userId: string; joinedAt: string }>
> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("challenge_participants")
    .select("challenge_id, user_id, joined_at")
    .order("joined_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    challengeId: row.challenge_id,
    userId: row.user_id,
    joinedAt: row.joined_at,
  }));
}
