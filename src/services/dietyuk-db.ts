import { createInitialDietYukState } from "@/config/dietyuk-constants";
import type {
  BillingCycle,
  DailyProgress,
  DietYukDatabase,
  MissionSlot,
  MoodTag,
  PaymentOrder,
  StravaActivity,
  UserProfile,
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

function createLockedDay(dayNumber: number, baseDateIso: string): DailyProgress {
  const baseDate = new Date(baseDateIso);
  const nextDate = Number.isNaN(baseDate.getTime()) ? new Date() : new Date(baseDate.getTime());
  nextDate.setDate(nextDate.getDate() + 1);
  const dateStr = nextDate.toISOString().slice(0, 10);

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
  const timestamp = input.nowIso ?? new Date().toISOString();
  let justCompletedDay = false;
  let unlockedDayNumber: number | null = null;
  let nextStreakValue = db.streak.currentStreak;

  const updatedDays = db.days.map((day) => {
    if (day.dayNumber !== input.dayNumber) return day;

    const wasAlreadyCompleted = day.status === "completed";
    const updatedMission = {
      ...day.missions[input.slot],
      completed: true,
      caption: input.caption.trim() || "Jepretan sehat hari ini",
      photoEmoji: input.photoEmoji || "📸",
      ...(input.photoUrl ? { photoUrl: input.photoUrl } : {}),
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
      status: completedAfter === 3 ? ("completed" as const) : day.status,
      ...(input.moodTag ? { moodTag: input.moodTag } : {}),
      missions: nextMissions,
    };
  });

  let finalDays = updatedDays;

  if (justCompletedDay) {
    nextStreakValue = db.streak.currentStreak + 1;
    const nextDayNum = input.dayNumber + 1;
    const hasNextDay = updatedDays.some((d) => d.dayNumber === nextDayNum);

    if (hasNextDay) {
      finalDays = updatedDays.map((day) => {
        if (day.dayNumber === nextDayNum && day.status === "locked") {
          unlockedDayNumber = nextDayNum;
          return {
            ...day,
            status: "active" as const,
            unlockedAt: timestamp,
            missions: {
              pagi: {
                ...day.missions.pagi,
                subtitle: "Roti, bubur, atau nasi uduk porsi wajar — sah!",
              },
              siang: {
                ...day.missions.siang,
                subtitle: "Makan siang seimbang atau bukti gerak (jalan/tangga)",
              },
              malam: {
                ...day.missions.malam,
                subtitle: "Makan malam ringan + 1 tag mood hari ini",
              },
            },
          };
        }
        return day;
      });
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

export function createPaymentOrder(planCycle: BillingCycle, now = new Date()): PaymentOrder {
  const amountIdr = planCycle === "monthly" ? 29000 : 59000;
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);
  const id = `ORD-${now.getTime().toString(36).toUpperCase()}`;

  return {
    id,
    planCycle,
    amountIdr,
    method: "qris",
    status: "pending",
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
    qrisPayload: `00020101021226580014ID.DIETYUK.QR5204599953033605405${amountIdr}5802ID5911DIETYUKCLUB6007JAKARTA62140110${id}6304`,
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
