import { describe, expect, it } from "vitest";

import { createInitialDietYukState } from "@/config/dietyuk-constants";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  applyMissionPhoto,
  buildGoogleMapsUrl,
  createPaymentOrder,
  formatIdr,
  getActiveDay,
  getDaysUntilExpiration,
  getProgressRatioLabel,
  isWithinQuietHours,
  shouldShowRenewalReminder,
  syncStravaWorkout,
} from "@/services/dietyuk-db";
import { signInWithGoogleSupabase } from "@/services/supabase-dietyuk";

describe("DietYuk business rules & Supabase client", () => {
  it("initializes Supabase client when configured or handles missing env gracefully", async () => {
    expect(typeof isSupabaseConfigured).toBe("boolean");
    if (!isSupabaseConfigured) {
      expect(supabase).toBeNull();
      const res = await signInWithGoogleSupabase("/");
      expect(res.ok).toBe(false);
    } else {
      expect(supabase).not.toBeNull();
      const originalFetch = globalThis.fetch;
      globalThis.fetch = (async () =>
        new Response(JSON.stringify({ external: { google: false, email: true } }), {
          status: 200,
          headers: { "content-type": "application/json" },
        })) as typeof fetch;
      try {
        const res = await signInWithGoogleSupabase("/");
        expect(res.ok).toBe(false);
        expect(res.errorCode).toBe("provider_not_enabled");
      } finally {
        globalThis.fetch = originalFetch;
      }
    }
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

    const res = applyMissionPhoto(db, {
      dayNumber: 2,
      slot: "malam",
      caption: "Sup ayam hangat + buah",
      photoEmoji: "🍲",
      moodTag: "happy",
    });

    expect(res.justCompletedDay).toBe(true);
    expect(res.unlockedDayNumber).toBe(3);
    expect(res.newStreak).toBe(7);
    expect(res.nextDb.streak.longestStreak).toBe(7);

    const day2 = res.nextDb.days.find((d) => d.dayNumber === 2);
    const day3 = res.nextDb.days.find((d) => d.dayNumber === 3);
    expect(day2?.status).toBe("completed");
    expect(day2?.moodTag).toBe("happy");
    expect(getProgressRatioLabel(day2!)).toBe("3/3");
    expect(day3?.status).toBe("active");
  });

  it("does not double-increment streak when updating an already completed day", () => {
    const db = createInitialDietYukState({ onboardingCompleted: true });
    const first = applyMissionPhoto(db, {
      dayNumber: 2,
      slot: "malam",
      caption: "Makan malam ringan",
      photoEmoji: "🥗",
    });

    const second = applyMissionPhoto(first.nextDb, {
      dayNumber: 2,
      slot: "malam",
      caption: "Update foto makan malam",
      photoEmoji: "🍲",
    });

    expect(second.justCompletedDay).toBe(false);
    expect(second.newStreak).toBe(7);
  });

  it("enforces Quiet Hours between 22:00 and 06:30", () => {
    expect(isWithinQuietHours(new Date("2026-11-28T22:15:00+07:00"))).toBe(true);
    expect(isWithinQuietHours(new Date("2026-11-28T05:45:00+07:00"))).toBe(true);
    expect(isWithinQuietHours(new Date("2026-11-28T06:30:00+07:00"))).toBe(false);
    expect(isWithinQuietHours(new Date("2026-11-28T19:30:00+07:00"))).toBe(false);
  });

  it("formats IDR prices and creates payment orders with a 15-minute expiration", () => {
    expect(formatIdr(29000)).toBe("Rp 29.000");
    expect(formatIdr(59000)).toBe("Rp 59.000");

    const now = new Date("2026-11-28T10:00:00+07:00");
    const order = createPaymentOrder("quarterly", now);
    expect(order.amountIdr).toBe(59000);
    expect(order.method).toBe("qris");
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

    const res = syncStravaWorkout(vipDb, {
      title: "Evening Run",
      type: "Run",
      distanceKm: 4.5,
      durationMinutes: 30,
      paceLabel: "6:40 /km",
      steps: 5800,
    });

    expect(res.activity.syncedToMission).toBe(true);
    expect(res.missionResult?.justCompletedDay).toBe(true);
    expect(res.missionResult?.unlockedDayNumber).toBe(3);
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
});
