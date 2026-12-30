import { createInitialDietYukState } from "@/config/dietyuk-constants";
import { estimateIndonesianFoodCalories } from "@/services/food-calories";
import type {
  ActivityLevel,
  BillingCycle,
  DailyProgress,
  DietType,
  DietYukDatabase,
  Gender,
  HealthGoal,
  MissionSlot,
  MoodTag,
  PaymentOrder,
  StravaActivity,
  UserProfile,
  WeightLogEntry,
} from "@/types/dietyuk";

export function createDefaultState(options?: { onboardingCompleted?: boolean }): DietYukDatabase {
  return createInitialDietYukState(options);
}

export function getActiveDay(db: DietYukDatabase): DailyProgress {
  return (
    db.days.find((d) => d.status === "active") ??
    db.days.find((d) => d.status === "completed") ??
    db.days[0]!
  );
}

export function getCompletedMissionCount(day: DailyProgress): number {
  const slots: MissionSlot[] = ["pagi", "siang", "malam"];
  return slots.reduce((acc, slot) => acc + (day.missions[slot].completed ? 1 : 0), 0);
}

export function getProgressRatioLabel(day: DailyProgress): "0/3" | "1/3" | "2/3" | "3/3" {
  const count = getCompletedMissionCount(day);
  if (count <= 0) return "0/3";
  if (count === 1) return "1/3";
  if (count === 2) return "2/3";
  return "3/3";
}

export function getNextIncompleteSlot(day: DailyProgress): MissionSlot {
  const slots: MissionSlot[] = ["pagi", "siang", "malam"];
  return slots.find((slot) => !day.missions[slot].completed) ?? "malam";
}

export function getJakartaDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return getJakartaDateString();
  const utc = new Date(Date.UTC(y, m - 1, d + days));
  return utc.toISOString().slice(0, 10);
}

export function getDayDateString(
  db: Pick<DietYukDatabase, "days">,
  dayNumber: number,
  fallbackDate?: string,
): string {
  const startDate = db.days[0]?.date ?? fallbackDate ?? getJakartaDateString();
  return addDaysToDateString(startDate, dayNumber - 1);
}

export function getDayTotalCalories(day: DailyProgress): number {
  const slots: MissionSlot[] = ["pagi", "siang", "malam"];
  return slots.reduce((sum, slot) => {
    const mission = day.missions[slot];
    if (!mission.completed) return sum;
    if (typeof mission.calories === "number" && mission.calories >= 0) {
      return sum + mission.calories;
    }
    if (mission.caption?.startsWith("[Strava Sync]")) {
      return sum;
    }
    return sum + estimateIndonesianFoodCalories(mission.caption ?? "", slot).calories;
  }, 0);
}

function createLockedDay(dayNumber: number, baseDateIso: string): DailyProgress {
  const dateStr = addDaysToDateString(baseDateIso, 1);

  return {
    dayNumber,
    date: dateStr,
    status: "locked",
    missions: {
      pagi: {
        slot: "pagi",
        title: "Pagi • Fuel Up",
        subtitle: `Selesaikan Day ${dayNumber - 1} dulu ya`,
        completed: false,
      },
      siang: {
        slot: "siang",
        title: "Siang • Balanced & Move",
        subtitle: `Selesaikan Day ${dayNumber - 1} dulu ya`,
        completed: false,
      },
      malam: {
        slot: "malam",
        title: "Malam • Mindful Closing",
        subtitle: `Selesaikan Day ${dayNumber - 1} dulu ya`,
        completed: false,
      },
    },
  };
}

export interface SubmitMissionPhotoInput {
  dayNumber: number;
  slot: MissionSlot;
  caption: string;
  photoEmoji: string;
  photoUrl?: string;
  calories?: number;
  moodTag?: MoodTag;
  nowIso?: string;
}

export interface SubmitMissionPhotoResult {
  nextDb: DietYukDatabase;
  justCompletedDay: boolean;
  unlockedDayNumber: number | null;
  newStreak: number;
}

export function applyMissionPhoto(
  db: DietYukDatabase,
  input: SubmitMissionPhotoInput,
): SubmitMissionPhotoResult {
  const now = input.nowIso ? new Date(input.nowIso) : new Date();
  const timestamp = input.nowIso ?? now.toISOString();
  const todayJakarta = getJakartaDateString(now);
  const yesterdayJakarta = addDaysToDateString(todayJakarta, -1);

  const targetDay = db.days.find((d) => d.dayNumber === input.dayNumber);
  const targetDayDate = targetDay
    ? getDayDateString(db, targetDay.dayNumber, todayJakarta)
    : todayJakarta;

  if (
    !targetDay ||
    targetDay.status === "locked" ||
    targetDay.status === "completed" ||
    targetDayDate > todayJakarta
  ) {
    return {
      nextDb: db,
      justCompletedDay: false,
      unlockedDayNumber: null,
      newStreak: db.streak.currentStreak,
    };
  }

  let justCompletedDay = false;
  const unlockedDayNumber: number | null = null;
  let nextStreakValue = db.streak.currentStreak;
  let nextLastStreakDate = db.streak.lastStreakDate;

  const updatedDays = db.days.map((day) => {
    if (day.dayNumber !== input.dayNumber) return day;

    const wasAlreadyCompleted = day.status === "completed";
    const updatedMission = {
      ...day.missions[input.slot],
      completed: true,
      caption: input.caption.trim() || "Jepretan sehat hari ini",
      photoEmoji: input.photoEmoji || "📸",
      ...(input.photoUrl ? { photoUrl: input.photoUrl } : {}),
      ...(typeof input.calories === "number" && input.calories >= 0
        ? { calories: Math.round(input.calories) }
        : {}),
      uploadedAt: timestamp,
    };

    const nextMissions = {
      ...day.missions,
      [input.slot]: updatedMission,
    };

    const completedAfter =
      (nextMissions.pagi.completed ? 1 : 0) +
      (nextMissions.siang.completed ? 1 : 0) +
      (nextMissions.malam.completed ? 1 : 0);

    const becameCompleted = completedAfter === 3 && !wasAlreadyCompleted;
    if (becameCompleted) {
      justCompletedDay = true;
    }

    return {
      ...day,
      date: todayJakarta,
      status: completedAfter === 3 ? ("completed" as const) : day.status,
      ...(input.moodTag ? { moodTag: input.moodTag } : {}),
      missions: nextMissions,
    };
  });

  let finalDays = updatedDays;

  if (justCompletedDay) {
    if (targetDayDate === todayJakarta && db.streak.lastStreakDate !== todayJakarta) {
      nextStreakValue =
        db.streak.lastStreakDate === yesterdayJakarta ? db.streak.currentStreak + 1 : 1;
      nextLastStreakDate = todayJakarta;
    }

    const maxDay = finalDays[finalDays.length - 1];
    if (maxDay && maxDay.status !== "locked") {
      finalDays = [...finalDays, createLockedDay(maxDay.dayNumber + 1, maxDay.date)];
    }
  }

  const nextDb: DietYukDatabase = {
    ...db,
    days: finalDays,
    streak: {
      ...db.streak,
      currentStreak: nextStreakValue,
      longestStreak: Math.max(db.streak.longestStreak, nextStreakValue),
      ...(nextLastStreakDate ? { lastStreakDate: nextLastStreakDate } : {}),
    },
  };

  return {
    nextDb,
    justCompletedDay,
    unlockedDayNumber,
    newStreak: nextStreakValue,
  };
}

export function isWithinQuietHours(date: Date, startHHMM = "22:00", endHHMM = "06:30"): boolean {
  const [sh = 22, sm = 0] = startHHMM.split(":").map(Number);
  const [eh = 6, em = 30] = endHHMM.split(":").map(Number);
  const currentMinutes = date.getHours() * 60 + date.getMinutes();
  const startMinutes = sh * 60 + sm;
  const endMinutes = eh * 60 + em;

  if (startMinutes > endMinutes) {
    return currentMinutes >= startMinutes || currentMinutes < endMinutes;
  }
  return currentMinutes >= startMinutes && currentMinutes < endMinutes;
}

export function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function getDaysUntilExpiration(
  expiresAtIso: string | null,
  now = new Date(),
): number | null {
  if (!expiresAtIso) return null;
  const exp = new Date(expiresAtIso).getTime();
  if (Number.isNaN(exp)) return null;
  const diffMs = exp - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function shouldShowRenewalReminder(
  user: UserProfile,
  now = new Date(),
): { show: boolean; daysLeft: number | null } {
  if (user.planTier !== "bestie_plus" || !user.subscriptionExpiresAt) {
    return { show: false, daysLeft: null };
  }
  const daysLeft = getDaysUntilExpiration(user.subscriptionExpiresAt, now);
  if (daysLeft === null || daysLeft < 0 || daysLeft > 2) {
    return { show: false, daysLeft };
  }
  return { show: true, daysLeft };
}

export function formatSubscriptionStatusLabel(
  user: Pick<UserProfile, "planTier" | "subscriptionExpiresAt">,
  now = new Date(),
): string | null {
  if (user.planTier !== "bestie_plus" || !user.subscriptionExpiresAt) {
    return null;
  }
  const daysLeft = getDaysUntilExpiration(user.subscriptionExpiresAt, now);
  if (daysLeft === null || daysLeft < 0) {
    return null;
  }
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(user.subscriptionExpiresAt));
  return daysLeft === 0
    ? `Aktif hingga ${dateLabel} (berakhir hari ini)`
    : `Aktif hingga ${dateLabel} (${daysLeft} hari lagi)`;
}

export function isSubscriptionExpired(
  user: Pick<UserProfile, "planTier" | "subscriptionExpiresAt">,
  now = new Date(),
): boolean {
  if (user.planTier !== "bestie_plus" || !user.subscriptionExpiresAt) {
    return false;
  }
  const expMs = new Date(user.subscriptionExpiresAt).getTime();
  if (!Number.isFinite(expMs)) {
    return false;
  }
  return expMs <= now.getTime();
}

export function downgradeExpiredSubscription(
  user: UserProfile,
  now = new Date(),
): { user: UserProfile; downgraded: boolean } {
  if (!isSubscriptionExpired(user, now)) {
    return { user, downgraded: false };
  }
  return {
    user: {
      ...user,
      planTier: "starter",
      billingCycle: null,
      subscriptionExpiresAt: null,
    },
    downgraded: true,
  };
}

export function getNextUnlockedWorkoutDay(
  completedWorkoutDays: number[],
  totalDays = 30,
): number {
  for (let day = 1; day <= totalDays; day += 1) {
    if (!completedWorkoutDays.includes(day)) {
      return day;
    }
  }
  return totalDays;
}

export function isWorkoutDayLocked(
  day: number,
  completedWorkoutDays: number[],
  totalDays = 30,
): boolean {
  if (completedWorkoutDays.includes(day)) {
    return false;
  }
  const nextUnlockedDay = getNextUnlockedWorkoutDay(completedWorkoutDays, totalDays);
  return day > nextUnlockedDay;
}

export function createPaymentOrder(planCycle: BillingCycle, now = new Date()): PaymentOrder {
  const amountIdr = planCycle === "monthly" ? 29000 : 59000;
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);
  const id = `ORD-${now.getTime().toString(36).toUpperCase()}`;

  return {
    id,
    planCycle,
    amountIdr,
    method: "mayar",
    status: "pending",
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    provider: "mayar",
    qrisPayload: JSON.stringify({
      provider: "mayar",
      orderId: id,
      gatewayStatus: "unpaid",
    }),
  };
}

export interface SyncStravaInput {
  title: string;
  type: StravaActivity["type"];
  distanceKm: number;
  durationMinutes: number;
  paceLabel: string;
  steps: number;
}

export function syncStravaWorkout(
  db: DietYukDatabase,
  workout: SyncStravaInput,
  now = new Date(),
): {
  nextDb: DietYukDatabase;
  activity: StravaActivity;
  missionResult: SubmitMissionPhotoResult | null;
} {
  if (db.user.planTier !== "bestie_plus" || !db.strava.connected) {
    throw new Error("Integrasi Strava hanya tersedia untuk member DietYuk Bestie+ yang terhubung.");
  }

  const nowIso = now.toISOString();
  const activeDay = getActiveDay(db);
  const shouldSyncMission = db.strava.autoSyncToSiangMission && !activeDay.missions.siang.completed;

  const activity: StravaActivity = {
    id: `stv_${now.getTime().toString(36)}`,
    title: workout.title,
    type: workout.type,
    distanceKm: workout.distanceKm,
    durationMinutes: workout.durationMinutes,
    paceLabel: workout.paceLabel,
    steps: workout.steps,
    recordedAt: nowIso,
    syncedToMission: shouldSyncMission,
    kudosCount: 1,
  };

  let nextDb: DietYukDatabase = {
    ...db,
    strava: {
      ...db.strava,
      lastSyncedAt: nowIso,
      activities: [activity, ...db.strava.activities],
    },
  };

  let missionResult: SubmitMissionPhotoResult | null = null;
  if (shouldSyncMission) {
    const emoji = workout.type === "Run" ? "🏃" : workout.type === "WeightTraining" ? "🏋️" : "🚶";
    missionResult = applyMissionPhoto(nextDb, {
      dayNumber: activeDay.dayNumber,
      slot: "siang",
      caption: `[Strava Sync] ${workout.title} • ${workout.distanceKm} km (${workout.durationMinutes} mnt)`,
      photoEmoji: emoji,
      nowIso,
    });
    nextDb = missionResult.nextDb;
  }

  return { nextDb, activity, missionResult };
}

export function isAllowedGoogleMapsUrl(urlStr?: string | null): boolean {
  if (!urlStr) return false;
  try {
    const parsed = new URL(urlStr.trim());
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "maps.google.com" ||
      host === "maps.app.goo.gl" ||
      ((host === "google.com" || host === "www.google.com") && parsed.pathname.startsWith("/maps"))
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function sanitizeGoogleMapsUrl(urlStr?: string | null): string | undefined {
  if (!urlStr) return undefined;
  const trimmed = urlStr.trim();
  return isAllowedGoogleMapsUrl(trimmed) ? trimmed : undefined;
}

export function buildGoogleMapsUrl(
  query: string,
  user: Pick<UserProfile, "city" | "locationCoords">,
): string {
  const cleanCity =
    user.city && user.city !== "Sekitar Kamu" && !user.city.startsWith("Koordinat ")
      ? user.city
      : "";
  const fullQuery = cleanCity ? `${query} ${cleanCity}` : query;
  if (user.locationCoords) {
    return `https://www.google.com/maps/search/${encodeURIComponent(fullQuery)}/@${user.locationCoords.lat},${user.locationCoords.lng},14z`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
}

export async function detectUserLocationFromBrowser(): Promise<{
  city: string;
  coords: { lat: number; lng: number } | null;
  error?: string;
}> {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return {
      city: "Sekitar Kamu",
      coords: null,
      error: "Browser belum mendukung GPS, isi area kamu secara manual ya.",
    };
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = {
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5)),
        };
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.lat}&lon=${coords.lng}&accept-language=id`,
          );
          if (resp.ok) {
            const data = (await resp.json()) as {
              address?: {
                suburb?: string;
                city_district?: string;
                city?: string;
                town?: string;
                municipality?: string;
                county?: string;
              };
            };
            const addr = data.address;
            const area =
              addr?.city_district ||
              addr?.suburb ||
              addr?.city ||
              addr?.town ||
              addr?.municipality ||
              addr?.county;
            if (area) {
              resolve({ city: area, coords });
              return;
            }
          }
        } catch {
          // Fallback to coordinate label when offline or rate-limited
        }
        resolve({
          city: `Koordinat ${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`,
          coords,
        });
      },
      () => {
        resolve({
          city: "Sekitar Kamu",
          coords: null,
          error: "Izin lokasi ditolak/tidak tersedia. Kamu bisa ketik area secara manual.",
        });
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 },
    );
  });
}

/**
 * Menghitung usia dari tanggal lahir (YYYY-MM-DD).
 */
export function calculateAge(birthDateStr?: string | null): number {
  if (!birthDateStr) return 23;
  const birth = new Date(birthDateStr);
  if (Number.isNaN(birth.getTime())) return 23;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(12, Math.min(100, age));
}

export interface BmiResult {
  bmi: number;
  category:
    | "Perlu Tambah Energi"
    | "Rentang Nyaman ✨"
    | "Bisa Dikencangin Santai"
    | "Perlu Tambah Serat & Gerak";
  color: string;
  badgeBg: string;
  advice: string;
}

/**
 * Menghitung BMI = berat_kg / ((tinggi_cm / 100) ^ 2)
 * Kategori Ramah & Menyenangkan (Non-Judgmental):
 * < 18.5: Perlu Tambah Energi
 * 18.5 - 22.9: Rentang Nyaman ✨
 * 23.0 - 24.9: Bisa Dikencangin Santai
 * >= 25.0: Perlu Tambah Serat & Gerak
 */
export function calculateBmi(weightKg?: number, heightCm?: number): BmiResult {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) {
    return {
      bmi: 0,
      category: "Rentang Nyaman ✨",
      color: "text-slate-600",
      badgeBg: "bg-slate-100 text-slate-700",
      advice: "Isi data tubuhmu ya biar tahu gambaran energi harianmu.",
    };
  }

  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (bmi < 18.5) {
    return {
      bmi,
      category: "Perlu Tambah Energi",
      color: "text-amber-600",
      badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
      advice: "Yuk tambah asupan bergizi & camilan sehat biar badan makin bertenaga!",
    };
  }
  if (bmi <= 22.9) {
    return {
      bmi,
      category: "Rentang Nyaman ✨",
      color: "text-emerald-600",
      badgeBg: "bg-emerald-50 text-emerald-700 border-emerald-200",
      advice: "Keren banget! Badanmu ada di rentang nyaman. Pertahankan jepret 3x sehari ya.",
    };
  }
  if (bmi <= 24.9) {
    return {
      bmi,
      category: "Bisa Dikencangin Santai",
      color: "text-amber-600",
      badgeBg: "bg-amber-50 text-amber-700 border-amber-200",
      advice: "Sedikit kontrol porsi & jalan santai bakal bikin badan makin enteng.",
    };
  }
  return {
    bmi,
    category: "Perlu Tambah Serat & Gerak",
    color: "text-emerald-700",
    badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200",
    advice: "Santai aja! Cukup perbanyak sayur, air putih, dan gerak santai bareng circle.",
  };
}

/**
 * Menghitung BMR menggunakan Rumus Mifflin-St Jeor:
 * - Laki-laki: 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
 * - Perempuan: 10 * weight_kg + 6.25 * height_cm - 5 * age - 161
 */
export function calculateBmr(
  weightKg?: number,
  heightCm?: number,
  age = 23,
  gender: Gender | string = "perempuan",
): number {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) {
    return 1450;
  }
  const isMale = gender === "laki-laki" || gender === "male";
  const base = 10 * weightKg + 6.25 * heightCm - 5 * Math.max(12, age);
  return Math.round(isMale ? base + 5 : base - 161);
}

/**
 * Menghitung Target Kalori Harian:
 * TDEE = BMR * Faktor Aktivitas
 * - Jarang Bergerak (sedentary): 1.2
 * - Cukup Aktif (moderate): 1.55
 * - Sangat Aktif (active): 1.725
 *
 * Penyesuaian Tujuan:
 * - Turun Berat: TDEE - 500 kcal (batas bawah aman 1.200 kcal)
 * - Naik Berat: TDEE + 400 kcal
 * - Jaga Berat / Hidup Sehat: TDEE
 */
export function calculateDailyCalorieTarget(
  bmr: number,
  activityLevel: ActivityLevel | string = "cukup_aktif",
  goal: HealthGoal | string = "turun_berat",
): number {
  let multiplier = 1.55;
  if (activityLevel === "jarang_bergerak") {
    multiplier = 1.2;
  } else if (activityLevel === "sangat_aktif") {
    multiplier = 1.725;
  }

  const tdee = bmr * multiplier;
  let target = tdee;

  if (goal === "turun_berat" || goal === "turun_santai") {
    target = tdee - 500;
  } else if (goal === "naik_berat") {
    target = tdee + 400;
  }

  return Math.max(1200, Math.round(target));
}

/**
 * Mencatat progres berat badan baru ke dalam UserProfile
 */
export function recordWeightEntry(
  user: UserProfile,
  newWeightKg: number,
  note?: string,
  nowIso?: string,
): UserProfile {
  const timestamp = nowIso ?? new Date().toISOString();
  const dateStr = timestamp.slice(0, 10);
  const height = user.heightCm ?? 160;
  const age = calculateAge(user.birthDate);
  const gender = user.gender ?? "perempuan";
  const activity = user.activityLevel ?? "cukup_aktif";
  const goal = user.goal ?? "turun_berat";

  const bmiCalc = calculateBmi(newWeightKg, height);
  const bmrCalc = calculateBmr(newWeightKg, height, age, gender);
  const calorieTarget = calculateDailyCalorieTarget(bmrCalc, activity, goal);

  const existingHistory = user.weightHistory ?? [];
  const trimmedNote = note?.trim();
  const newEntry: WeightLogEntry = {
    id: `wt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    weightKg: newWeightKg,
    date: dateStr,
    ...(trimmedNote ? { note: trimmedNote } : {}),
    recordedAt: timestamp,
  };

  return {
    ...user,
    weightKg: newWeightKg,
    bmi: bmiCalc.bmi,
    bmr: bmrCalc,
    dailyCalorieTarget: calorieTarget,
    weightHistory: [newEntry, ...existingHistory.filter((item) => item.date !== dateStr)],
  };
}
