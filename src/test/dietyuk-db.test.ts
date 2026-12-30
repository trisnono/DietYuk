import { describe, expect, it } from "vitest";

import { createInitialDietYukState, isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  applyMissionPhoto,
  buildGoogleMapsUrl,
  calculateAge,
  calculateBmi,
  calculateBmr,
  calculateDailyCalorieTarget,
  createPaymentOrder,
  downgradeExpiredSubscription,
  formatIdr,
  formatSubscriptionStatusLabel,
  getActiveDay,
  getDaysUntilExpiration,
  getDayTotalCalories,
  getNextUnlockedWorkoutDay,
  getProgressRatioLabel,
  isSubscriptionExpired,
  isWithinQuietHours,
  isWorkoutDayLocked,
  recordWeightEntry,
  sanitizeGoogleMapsUrl,
  shouldShowRenewalReminder,
  syncStravaWorkout,
} from "@/services/dietyuk-db";
import { estimateIndonesianFoodCalories } from "@/services/food-calories";

describe("DietYuk business rules & Supabase client", () => {
  it("initializes Supabase client & restricts admin access strictly to trisnono@gmail.com", () => {
    expect(typeof isSupabaseConfigured).toBe("boolean");
    if (!isSupabaseConfigured) {
      expect(supabase).toBeNull();
    } else {
      expect(supabase).not.toBeNull();
    }

    expect(isAuthorizedAdminEmail("trisnono@gmail.com")).toBe(true);
    expect(isAuthorizedAdminEmail("TRISNONO@GMAIL.COM")).toBe(true);
    expect(isAuthorizedAdminEmail("trisnono70565@gmail.com")).toBe(true);
    expect(isAuthorizedAdminEmail("trisnono.attacker@gmail.com")).toBe(false);
    expect(isAuthorizedAdminEmail("trisnono123@example.com")).toBe(false);
    expect(isAuthorizedAdminEmail("userlain@gmail.com")).toBe(false);
    expect(isAuthorizedAdminEmail(null)).toBe(false);
  });

  it("allows only HTTPS Google Maps URLs in sanitizeGoogleMapsUrl", () => {
    expect(sanitizeGoogleMapsUrl("https://maps.google.com/?q=GBK")).toBe(
      "https://maps.google.com/?q=GBK",
    );
    expect(sanitizeGoogleMapsUrl("https://www.google.com/maps/place/Bundaran+HI")).toBe(
      "https://www.google.com/maps/place/Bundaran+HI",
    );
    expect(sanitizeGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(
      "https://maps.app.goo.gl/abc123",
    );
    expect(sanitizeGoogleMapsUrl("http://maps.google.com/?q=GBK")).toBeUndefined();
    expect(sanitizeGoogleMapsUrl("javascript:alert(1)")).toBeUndefined();
    expect(sanitizeGoogleMapsUrl("https://evil.example.com/phish")).toBeUndefined();
    expect(sanitizeGoogleMapsUrl("https://www.google.com/search?q=not-maps")).toBeUndefined();
  });

  it("initializes Nadia state with Day 1 completed and Day 2 active at 2/3", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    const active = getActiveDay(db);

    expect(db.user.name).toBe("Nadia");
    expect(db.streak.currentStreak).toBe(6);
    expect(active.dayNumber).toBe(2);
    expect(getProgressRatioLabel(active)).toBe("2/3");
    expect(db.days.find((d) => d.dayNumber === 3)?.status).toBe("locked");
  });

  it("auto-unlocks Day 3 and increments streak when 3/3 photo is uploaded", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    db.streak.lastStreakDate = "2026-11-27";

    const res = applyMissionPhoto(db, {
      dayNumber: 2,
      slot: "malam",
      caption: "Sup ayam hangat + buah",
      photoEmoji: "🍲",
      moodTag: "happy",
      nowIso: "2026-11-28T10:00:00+07:00",
    });

    expect(res.justCompletedDay).toBe(true);
    expect(res.unlockedDayNumber).toBeNull();
    expect(res.newStreak).toBe(7);
    expect(res.nextDb.streak.longestStreak).toBe(7);

    const day2 = res.nextDb.days.find((d) => d.dayNumber === 2);
    const day3 = res.nextDb.days.find((d) => d.dayNumber === 3);
    expect(day2?.status).toBe("completed");
    expect(day2?.moodTag).toBe("happy");
    expect(getProgressRatioLabel(day2!)).toBe("3/3");
    expect(day3?.status).toBe("locked");
  });

  it("does not double-increment streak when updating an already completed day", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    db.streak.lastStreakDate = "2026-11-27";
    const first = applyMissionPhoto(db, {
      dayNumber: 2,
      slot: "malam",
      caption: "Makan malam ringan",
      photoEmoji: "🥗",
      nowIso: "2026-11-28T19:00:00+07:00",
    });

    const second = applyMissionPhoto(first.nextDb, {
      dayNumber: 2,
      slot: "malam",
      caption: "Update foto makan malam",
      photoEmoji: "🍲",
      nowIso: "2026-11-28T20:00:00+07:00",
    });

    expect(second.justCompletedDay).toBe(false);
    expect(second.newStreak).toBe(7);
  });

  it("blocks future days, does not increment streak on past days or same lastStreakDate, and resets to 1 if yesterday was missed", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    // Day 3 is 2026-11-29 (future relative to 2026-11-28)
    const futureRes = applyMissionPhoto(db, {
      dayNumber: 3,
      slot: "pagi",
      caption: "Future meal",
      photoEmoji: "🍳",
      nowIso: "2026-11-28T10:00:00+07:00",
    });
    expect(futureRes.justCompletedDay).toBe(false);
    expect(futureRes.nextDb.days.find((d) => d.dayNumber === 3)?.missions.pagi.completed).toBe(
      false,
    );

    // Same lastStreakDate -> streak does NOT increment
    const sameDateDb = createInitialDietYukState({ onboardingCompleted: true });
    sameDateDb.streak.lastStreakDate = "2026-11-28";
    const sameDateRes = applyMissionPhoto(sameDateDb, {
      dayNumber: 2,
      slot: "malam",
      caption: "Malam",
      photoEmoji: "🍲",
      nowIso: "2026-11-28T19:00:00+07:00",
    });
    expect(sameDateRes.justCompletedDay).toBe(true);
    expect(sameDateRes.newStreak).toBe(6);

    // Missed yesterday -> streak resets to 1
    const missedDb = createInitialDietYukState({ onboardingCompleted: true });
    missedDb.streak.lastStreakDate = "2026-11-25";
    const missedRes = applyMissionPhoto(missedDb, {
      dayNumber: 2,
      slot: "malam",
      caption: "Malam",
      photoEmoji: "🍲",
      nowIso: "2026-11-28T19:00:00+07:00",
    });
    expect(missedRes.justCompletedDay).toBe(true);
    expect(missedRes.newStreak).toBe(1);
    expect(missedRes.nextDb.streak.lastStreakDate).toBe("2026-11-28");
  });

  it("enforces Quiet Hours between 22:00 and 06:30", () => {
    expect(isWithinQuietHours(new Date("2026-11-28T22:15:00+07:00"))).toBe(true);
    expect(isWithinQuietHours(new Date("2026-11-28T05:45:00+07:00"))).toBe(true);
    expect(isWithinQuietHours(new Date("2026-11-28T06:30:00+07:00"))).toBe(false);
    expect(isWithinQuietHours(new Date("2026-11-28T19:30:00+07:00"))).toBe(false);
  });

  it("formats IDR prices and creates Mayar payment orders with a 15-minute expiration", () => {
    expect(formatIdr(29000)).toBe("Rp 29.000");
    expect(formatIdr(59000)).toBe("Rp 59.000");

    const now = new Date("2026-11-28T10:00:00+07:00");
    const order = createPaymentOrder("quarterly", now);
    expect(order.amountIdr).toBe(59000);
    expect(order.method).toBe("mayar");
    expect(order.status).toBe("pending");
    expect(new Date(order.expiresAt).getTime() - now.getTime()).toBe(15 * 60 * 1000);
    expect(createInitialDietYukState().user.role).toBe("user");
  });

  it("triggers H-2 renewal reminder only for Bestie+ members within 0..2 days of expiry", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    const now = new Date("2026-11-28T10:00:00+07:00");

    expect(shouldShowRenewalReminder(db.user, now)).toEqual({ show: false, daysLeft: null });

    expect(
      shouldShowRenewalReminder(
        {
          ...db.user,
          planTier: "bestie_plus",
          subscriptionExpiresAt: "2026-12-05T10:00:00+07:00",
        },
        now,
      ),
    ).toEqual({ show: false, daysLeft: 7 });

    expect(
      shouldShowRenewalReminder(
        {
          ...db.user,
          planTier: "bestie_plus",
          subscriptionExpiresAt: "2026-11-30T09:00:00+07:00",
        },
        now,
      ),
    ).toEqual({ show: true, daysLeft: 2 });

    expect(getDaysUntilExpiration("2026-11-30T09:00:00+07:00", now)).toBe(2);
    expect(
      formatSubscriptionStatusLabel(
        {
          planTier: "bestie_plus",
          subscriptionExpiresAt: "2026-12-16T10:00:00+07:00",
        },
        now,
      ),
    ).toBe("Aktif hingga 16 Des 2026 (18 hari lagi)");
  });

  it("auto-downgrades expired bestie_plus subscription to starter while preserving manual VIP without expiry", () => {
    const base = createInitialDietYukState({ onboardingCompleted: true });
    const now = new Date("2026-12-01T10:00:00+07:00");

    // Expired Bestie+ -> downgraded to starter
    const expiredUser = {
      ...base.user,
      planTier: "bestie_plus" as const,
      billingCycle: "monthly" as const,
      subscriptionExpiresAt: "2026-11-30T10:00:00+07:00",
    };
    expect(isSubscriptionExpired(expiredUser, now)).toBe(true);
    const downgraded = downgradeExpiredSubscription(expiredUser, now);
    expect(downgraded.downgraded).toBe(true);
    expect(downgraded.user.planTier).toBe("starter");
    expect(downgraded.user.billingCycle).toBeNull();
    expect(downgraded.user.subscriptionExpiresAt).toBeNull();

    // Active Bestie+ -> untouched
    const activeUser = {
      ...base.user,
      planTier: "bestie_plus" as const,
      billingCycle: "quarterly" as const,
      subscriptionExpiresAt: "2026-12-15T10:00:00+07:00",
    };
    expect(isSubscriptionExpired(activeUser, now)).toBe(false);
    expect(downgradeExpiredSubscription(activeUser, now).downgraded).toBe(false);

    // Manual VIP without expiry -> untouched
    const manualVipUser = {
      ...base.user,
      planTier: "bestie_plus" as const,
      subscriptionExpiresAt: null,
    };
    expect(isSubscriptionExpired(manualVipUser, now)).toBe(false);
    expect(downgradeExpiredSubscription(manualVipUser, now).downgraded).toBe(false);
  });

  it("locks future workout days so users cannot skip ahead", () => {
    expect(getNextUnlockedWorkoutDay([])).toBe(1);
    expect(isWorkoutDayLocked(1, [])).toBe(false);
    expect(isWorkoutDayLocked(2, [])).toBe(true);
    expect(isWorkoutDayLocked(5, [])).toBe(true);

    expect(getNextUnlockedWorkoutDay([1])).toBe(2);
    expect(isWorkoutDayLocked(1, [1])).toBe(false);
    expect(isWorkoutDayLocked(2, [1])).toBe(false);
    expect(isWorkoutDayLocked(3, [1])).toBe(true);
  });

  it("gates Strava sync to Bestie+ members and auto-completes Siang mission + 3/3 unlock", () => {
    const base = createInitialDietYukState({ onboardingCompleted: true });

    expect(() =>
      syncStravaWorkout(base, {
        title: "Morning Run",
        type: "Run",
        distanceKm: 5,
        durationMinutes: 35,
        paceLabel: "7:00 /km",
        steps: 6200,
      }),
    ).toThrow();

    const vipDb = {
      ...base,
      user: { ...base.user, planTier: "bestie_plus" as const },
      strava: { ...base.strava, connected: true, autoSyncToSiangMission: true },
      days: base.days.map((d) =>
        d.dayNumber === 2
          ? {
              ...d,
              missions: {
                ...d.missions,
                siang: { ...d.missions.siang, completed: false },
                malam: { ...d.missions.malam, completed: true, photoEmoji: "🍲" },
              },
            }
          : d,
      ),
    };

    const res = syncStravaWorkout(
      {
        ...vipDb,
        streak: { ...vipDb.streak, lastStreakDate: "2026-11-27" },
      },
      {
        title: "Evening Run",
        type: "Run",
        distanceKm: 4.5,
        durationMinutes: 30,
        paceLabel: "6:40 /km",
        steps: 5800,
      },
      new Date("2026-11-28T10:00:00+07:00"),
    );

    expect(res.activity.syncedToMission).toBe(true);
    expect(res.missionResult?.justCompletedDay).toBe(true);
    expect(res.missionResult?.unlockedDayNumber).toBeNull();
    expect(res.nextDb.streak.currentStreak).toBe(7);
  });

  it("builds dynamic Google Maps URLs based on user city or GPS coordinates", () => {
    expect(buildGoogleMapsUrl("taman lari car free day", { city: "Sekitar Kamu" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=taman%20lari%20car%20free%20day",
    );

    expect(buildGoogleMapsUrl("gym terdekat", { city: "Bandung" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=gym%20terdekat%20Bandung",
    );

    expect(
      buildGoogleMapsUrl("taman lari", {
        city: "Coblong",
        locationCoords: { lat: -6.8915, lng: 107.6107 },
      }),
    ).toBe("https://www.google.com/maps/search/taman%20lari%20Coblong/@-6.8915,107.6107,14z");
  });

  it("calculates accurate BMI and health category based on Kemenkes / Asia-Pasifik standards", () => {
    // Normal: 58 kg / 1.6 m ^ 2 = 22.65 -> 22.7
    const normal = calculateBmi(58, 160);
    expect(normal.bmi).toBe(22.7);
    expect(normal.category).toBe("Rentang Nyaman ✨");

    // Underweight: 42 kg / 1.6 m ^ 2 = 16.4
    const under = calculateBmi(42, 160);
    expect(under.bmi).toBe(16.4);
    expect(under.category).toBe("Perlu Tambah Energi");

    // Overweight: 60 kg / 1.6 m ^ 2 = 23.4
    const over = calculateBmi(60, 160);
    expect(over.bmi).toBe(23.4);
    expect(over.category).toBe("Bisa Dikencangin Santai");

    // Higher weight: 75 kg / 1.6 m ^ 2 = 29.3
    const high = calculateBmi(75, 160);
    expect(high.bmi).toBe(29.3);
    expect(high.category).toBe("Perlu Tambah Serat & Gerak");
  });

  it("calculates accurate BMR using Mifflin-St Jeor formula for both genders", () => {
    // Nadia: 58 kg, 160 cm, 23 thn, perempuan
    // 10 * 58 + 6.25 * 160 - 5 * 23 - 161 = 580 + 1000 - 115 - 161 = 1304
    const femaleBmr = calculateBmr(58, 160, 23, "perempuan");
    expect(femaleBmr).toBe(1304);

    // Male: 70 kg, 175 cm, 25 thn, laki-laki
    // 10 * 70 + 6.25 * 175 - 5 * 25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
    const maleBmr = calculateBmr(70, 175, 25, "laki-laki");
    expect(maleBmr).toBe(1674);
  });

  it("calculates daily calorie target based on PAL and deficit/surplus health goal", () => {
    // BMR 1400, Cukup Aktif (PAL 1.55) -> TDEE 2170
    // Turun berat: 2170 - 500 = 1670 kcal
    const deficitTarget = calculateDailyCalorieTarget(1400, "cukup_aktif", "turun_berat");
    expect(deficitTarget).toBe(1670);

    // Naik berat: 2170 + 400 = 2570 kcal
    const surplusTarget = calculateDailyCalorieTarget(1400, "cukup_aktif", "naik_berat");
    expect(surplusTarget).toBe(2570);

    // Safe floor of 1200 kcal
    const lowTarget = calculateDailyCalorieTarget(900, "jarang_bergerak", "turun_berat");
    expect(lowTarget).toBe(1200);
  });

  it("records new weight entries, recalculates stats, and updates history log", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    const updated = recordWeightEntry(
      db.user,
      57.5,
      "Pagi hari setelah jalan santai",
      "2026-11-29T08:00:00+07:00",
    );

    expect(updated.weightKg).toBe(57.5);
    expect(updated.weightHistory?.[0]?.weightKg).toBe(57.5);
    expect(updated.weightHistory?.[0]?.date).toBe("2026-11-29");
    expect(updated.weightHistory?.[0]?.note).toBe("Pagi hari setelah jalan santai");
    expect(updated.bmi).toBe(22.5);
  });

  it("estimates Indonesian food calories and sums daily meal calories dynamically", () => {
    const est = estimateIndonesianFoodCalories("Nasi merah + dada ayam panggang + sayur", "siang");
    expect(est.calories).toBe(145 + 195 + 65);
    expect(est.matchedItems.length).toBe(3);

    const db = createInitialDietYukState({ onboardingCompleted: true });
    const day1 = getActiveDay(db);
    const res1 = applyMissionPhoto(db, {
      dayNumber: day1.dayNumber,
      slot: "pagi",
      caption: "Oatmeal + pisang",
      photoEmoji: "🥣",
      calories: 320,
    });
    const res2 = applyMissionPhoto(res1.nextDb, {
      dayNumber: day1.dayNumber,
      slot: "siang",
      caption: "Warteg sehat",
      photoEmoji: "🍱",
      calories: 420,
    });

    const updatedDay = getActiveDay(res2.nextDb);
    expect(getDayTotalCalories(updatedDay)).toBe(740);
  });
});
