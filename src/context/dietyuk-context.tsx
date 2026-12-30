import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { createGuestDietYukState, isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import {
  applyMissionPhoto,
  calculateAge,
  calculateBmi,
  calculateBmr,
  calculateDailyCalorieTarget,
  createDefaultState,
  downgradeExpiredSubscription,
  getActiveDay,
  getCompletedMissionCount,
  getProgressRatioLabel,
  recordWeightEntry,
  sanitizeGoogleMapsUrl,
  syncStravaWorkout,
  type SubmitMissionPhotoInput,
  type SubmitMissionPhotoResult,
  type SyncStravaInput,
} from "@/services/dietyuk-db";
import {
  createMayarCheckoutServer,
  syncExpiredSubscriptionServer,
  validateVoucherServer,
  verifyMayarOrderServer,
} from "@/services/mayar-server";
import {
  adminDeleteChallengeInSupabase,
  adminDeleteMessageInSupabase,
  adminTogglePinMessageInSupabase,
  adminUpdateChallengeInSupabase,
  bootstrapNewSupabaseUser,
  createChallengeInSupabase,
  deleteAccountInSupabase,
  fetchLeaderboardFromSupabase,
  fetchUserStateFromSupabase,
  logDietActionToSupabase,
  resendVerificationEmail,
  sendCircleMessageToSupabase,
  signInWithGoogleSupabase,
  signInWithSupabase,
  signOutFromSupabase,
  signUpWithSupabase,
  syncChallengeToggleToSupabase,
  syncCompletedWorkoutDaysToSupabase,
  syncDaysAndStreakToSupabase,
  syncOrderToSupabase,
  syncProfileToSupabase,
  syncStravaToSupabase,
  syncYukieToSupabase,
  uploadAvatarToSupabase,
  type LeaderboardEntry,
  type SupabaseAuthResult,
} from "@/services/supabase-dietyuk";
import type {
  ActivityLevel,
  BillingCycle,
  CircleChatMessage,
  DailyProgress,
  DietBarengSession,
  DietType,
  DietYukDatabase,
  Gender,
  HealthGoal,
  MoodTag,
  PaymentOrder,
  UserProfile,
  WeightLogEntry,
  YukiePersonaId,
  YukieSettings,
} from "@/types/dietyuk";

export interface OnboardingPayload {
  name?: string;
  fullName?: string;
  birthDate?: string;
  gender?: Gender;
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  activityLevel?: ActivityLevel;
  goal?: HealthGoal | "turun_santai" | "energi_fit" | "kebiasaan_sehat";
  allergies?: string[];
  dietType?: DietType;
  bmi?: number;
  bmr?: number;
  dailyCalorieTarget?: number;
  city?: string;
  locationCoords?: { lat: number; lng: number } | null;
  whatsappNumber?: string;
  activityRole?: UserProfile["activityRole"];
  avatarEmoji?: string;
  avatarUrl?: string | null;
  selectedPersona?: YukiePersonaId;
}

interface CreateSessionPayload {
  category: DietBarengSession["category"];
  eventType?: DietBarengSession["eventType"];
  title: string;
  subtitle?: string;
  location: string;
  mapsUrl?: string;
  scheduleLabel: string;
  paceOrLevel: string;
  maxParticipants?: number;
}

export interface CreateMayarCheckoutResult {
  ok: boolean;
  alreadyPaid?: boolean;
  reusedExisting?: boolean;
  order?: PaymentOrder;
  paymentUrl?: string;
  message?: string;
}

export interface VerifyMayarOrderResult {
  ok: boolean;
  status: "paid" | "unpaid" | "expired" | "not_found" | "error";
  order?: PaymentOrder;
  paymentUrl?: string;
  subscriptionExpiresAt?: string | null;
  message?: string;
}

interface DietYukContextValue {
  db: DietYukDatabase;
  hydrated: boolean;
  supabaseConfigured: boolean;
  authUser: { id: string; email: string | null } | null;
  leaderboard: LeaderboardEntry[];
  activeDay: DailyProgress;
  completedMissionsCount: number;
  progressRatioLabel: "0/3" | "1/3" | "2/3" | "3/3";
  loginWithEmail: (email: string, password: string) => Promise<SupabaseAuthResult>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<SupabaseAuthResult>;
  loginWithGoogle: (redirectPath?: string) => Promise<SupabaseAuthResult>;
  resendVerification: (email: string) => Promise<SupabaseAuthResult>;
  logout: () => Promise<void>;
  refreshLeaderboard: () => Promise<void>;
  completeOnboarding: (payload: OnboardingPayload) => void;
  skipOnboarding: (partial?: Partial<UserProfile>) => void;
  updateFullProfile: (patch: Partial<UserProfile>) => Promise<void>;
  recordWeightProgress: (newWeightKg: number, note?: string) => Promise<void>;
  uploadAvatarImage: (file: File) => Promise<{ ok: boolean; url?: string; message: string }>;
  deleteUserAccount: () => Promise<{ ok: boolean; message: string }>;
  reopenOnboarding: () => void;
  resetAllDemoData: (onboardingCompleted?: boolean) => void;
  selectYukiePersona: (persona: YukiePersonaId) => void;
  updateYukieSettings: (patch: Partial<YukieSettings>) => void;
  toggleJoinSession: (sessionId: string) => void;
  createDietBarengSession: (payload: CreateSessionPayload) => void;
  updateUserLocation: (
    city: string,
    coords?: { lat: number; lng: number } | null,
    source?: "auto_gps" | "manual",
  ) => void;
  sendCircleMessage: (text: string, includeStreak?: boolean) => void;
  activateStreakFreeze: () => boolean;
  createMayarCheckout: (
    cycle: BillingCycle,
    options?: {
      customerName?: string;
      customerMobile?: string;
      voucherCode?: string;
      forceNew?: boolean;
    },
  ) => Promise<CreateMayarCheckoutResult>;
  validateVoucher: (
    code: string,
    cycle: BillingCycle,
  ) => Promise<
    | { ok: true; code: string; finalPriceIdr: number; message: string }
    | { ok: false; message: string }
  >;
  verifyMayarOrder: (orderId?: string) => Promise<VerifyMayarOrderResult>;
  expireActiveOrder: () => void;
  clearActiveOrder: () => void;
  adminBroadcastMessage: (text: string, isPinned?: boolean) => void;
  adminTogglePinMessage: (messageId: string) => void;
  adminDeleteCircleMessage: (messageId: string) => void;
  adminUpdateChallenge: (sessionId: string, patch: Partial<DietBarengSession>) => void;
  adminDeleteChallenge: (challengeId: string) => void;
  simulateRenewalH2: () => void;
  connectStravaAccount: () => void;
  disconnectStravaAccount: () => void;
  toggleStravaAutoSync: () => void;
  syncStravaActivity: (workout: SyncStravaInput) => ReturnType<typeof syncStravaWorkout> | null;
  giveStravaKudos: (activityId: string) => void;
  shareStravaToCircle: (activityId: string) => void;
  submitMissionPhoto: (input: SubmitMissionPhotoInput) => SubmitMissionPhotoResult;
  setDayMoodTag: (dayNumber: number, moodTag: MoodTag) => void;
  resetActiveDayToZero: () => void;
  completedWorkoutDays: number[];
  markWorkoutDayCompleted: (day: number) => void;
  resetWorkoutDays: () => void;
  lastServerSyncAt: string | null;
  syncNowToServer: () => Promise<{ ok: boolean; syncedAt: string }>;
  updateDb: (updater: (prev: DietYukDatabase) => DietYukDatabase) => void;
}

const ONBOARDING_COMPLETED_KEY = "dietyuk_onboarding_completed";

function getIsOnboardingCompleted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage?.getItem(ONBOARDING_COMPLETED_KEY) === "true";
  } catch {
    return false;
  }
}

function setIsOnboardingCompleted(userId?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(ONBOARDING_COMPLETED_KEY, "true");
    if (userId) {
      window.localStorage?.setItem(`${ONBOARDING_COMPLETED_KEY}_${userId}`, "true");
    }
  } catch {
    // ignore
  }
}

function clearIsOnboardingCompleted(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.removeItem(ONBOARDING_COMPLETED_KEY);
  } catch {
    // ignore
  }
}

function clearAllDietYukLocalStorage(userId?: string): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove = [
      ONBOARDING_COMPLETED_KEY,
      "dietyuk_completed_workout_days",
      "dietyuk_groceries",
      "dietyuk_meal_swaps",
      "dietyuk_if_timer",
    ];
    if (userId) {
      keysToRemove.push(`${ONBOARDING_COMPLETED_KEY}_${userId}`);
    }
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (k && (k.startsWith("dietyuk_") || keysToRemove.includes(k))) {
        window.localStorage.removeItem(k);
      }
    }
  } catch {
    // ignore
  }
}

const DietYukContext = createContext<DietYukContextValue | null>(null);

export function DietYukProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DietYukDatabase>(() =>
    createGuestDietYukState({ onboardingCompleted: getIsOnboardingCompleted() }),
  );
  const [hydrated, setHydrated] = useState(false);
  const [authUser, setAuthUser] = useState<{ id: string; email: string | null } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lastServerSyncAt, setLastServerSyncAt] = useState<string | null>(null);

  const loadFromSupabaseSession = useCallback(
    async (userId: string, fallbackName = "Bestie", userEmail?: string | null) => {
      let remote = await fetchUserStateFromSupabase(userId);
      if (!remote) {
        await bootstrapNewSupabaseUser(userId, fallbackName, userEmail);
        remote = await fetchUserStateFromSupabase(userId);
      }

      const isRemoteAdmin = remote?.user.role === "admin";
      const isEmailAdmin = isAuthorizedAdminEmail(userEmail);
      const effectiveRole: "admin" | "user" = isRemoteAdmin || isEmailAdmin ? "admin" : "user";

      // Pastikan akun email admin resmi memiliki role 'admin' di database Supabase
      if (isEmailAdmin && remote && remote.user.role !== "admin" && supabase) {
        void supabase.from("profiles").update({ role: "admin" }).eq("id", userId);
      }

      // Tandai bahwa pengguna terautentikasi sudah menyelesaikan onboarding / aktif
      setIsOnboardingCompleted(userId);
      if (remote && !remote.user.onboardingCompleted && supabase) {
        void supabase.from("profiles").update({ onboarding_completed: true }).eq("id", userId);
      }

      if (remote) {
        const isSeedName =
          remote.user.fullName === "Nadia Rahmawati" ||
          remote.user.name === "Nadia" ||
          !remote.user.fullName;
        const effectiveName = isSeedName ? fallbackName : remote.user.name;
        const effectiveFullName = isSeedName
          ? fallbackName
          : remote.user.fullName || remote.user.name;

        setDb({
          ...remote,
          user: {
            ...remote.user,
            name: effectiveName,
            fullName: effectiveFullName,
            role: effectiveRole,
            onboardingCompleted: true,
          },
        });
        setLastServerSyncAt(new Date().toISOString());
      } else {
        setDb((prev) => {
          const isSeedName =
            prev.user.fullName === "Nadia Rahmawati" ||
            prev.user.name === "Nadia" ||
            !prev.user.fullName;
          const finalName = fallbackName || prev.user.name;
          return {
            ...prev,
            user: {
              ...prev.user,
              id: userId,
              name: finalName,
              fullName: isSeedName ? finalName : prev.user.fullName || finalName,
              role: effectiveRole,
              onboardingCompleted: true,
            },
          };
        });
      }
      void fetchLeaderboardFromSupabase()
        .then((lb) => {
          if (lb.length > 0) {
            setLeaderboard(lb);
          }
        })
        .catch(() => {
          // Non-fatal: leaderboard gagal dimuat tidak boleh menghambat tampilan utama
        });
    },
    [],
  );

  useEffect(() => {
    let active = true;
    const safetyTimer = window.setTimeout(() => {
      if (active) setHydrated(true);
    }, 1500);

    const init = async () => {
      try {
        if (!supabase) {
          if (active) setHydrated(true);
          return;
        }

        const { data } = await supabase.auth.getSession();
        const sessionUser = data.session?.user ?? null;

        if (active && sessionUser) {
          setAuthUser({ id: sessionUser.id, email: sessionUser.email ?? null });
          const metaName =
            (sessionUser.user_metadata?.["full_name"] as string | undefined) ||
            (sessionUser.user_metadata?.["name"] as string | undefined) ||
            sessionUser.email?.split("@")[0] ||
            "Bestie";
          // Render UI segera setelah sesi diketahui; sinkronisasi data penuh berjalan di background
          if (active) setHydrated(true);
          void loadFromSupabaseSession(sessionUser.id, metaName, sessionUser.email).catch(() => {
            // Non-fatal: tetap gunakan state lokal/guest jika sinkronisasi awal gagal
          });
          return;
        }
      } catch {
        // Non-fatal: jangan pernah menahan layar loading jika getSession gagal/lambat
      } finally {
        window.clearTimeout(safetyTimer);
        if (active) setHydrated(true);
      }
    };

    void init();

    if (!supabase) {
      window.clearTimeout(safetyTimer);
      return () => {};
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION") return;
      const nextUser = session?.user ?? null;
      setAuthUser(nextUser ? { id: nextUser.id, email: nextUser.email ?? null } : null);
      if (nextUser) {
        const metaName =
          (nextUser.user_metadata?.["full_name"] as string | undefined) ||
          (nextUser.user_metadata?.["name"] as string | undefined) ||
          nextUser.email?.split("@")[0] ||
          "Bestie";
        void loadFromSupabaseSession(nextUser.id, metaName, nextUser.email).catch(() => {
          // Non-fatal
        });
      } else if (event === "SIGNED_OUT") {
        clearIsOnboardingCompleted();
        setDb(createGuestDietYukState({ onboardingCompleted: false }));
      }
    });

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      listener.subscription.unsubscribe();
    };
  }, [loadFromSupabaseSession]);

  // Otomatis turunkan paket ke Starter jika masa aktif Bestie+ berakhir saat sesi berjalan
  useEffect(() => {
    if (db.user.planTier !== "bestie_plus" || !db.user.subscriptionExpiresAt) {
      return;
    }
    const expMs = new Date(db.user.subscriptionExpiresAt).getTime();
    if (!Number.isFinite(expMs)) return;

    const triggerDowngrade = () => {
      setDb((prev) => {
        const { user: nextUser, downgraded } = downgradeExpiredSubscription(prev.user);
        if (!downgraded) return prev;
        return { ...prev, user: nextUser };
      });
      if (authUser && supabase) {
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
            // Non-fatal
          });
      }
    };

    const delayMs = expMs - Date.now();
    if (delayMs <= 0) {
      triggerDowngrade();
      return;
    }

    // Clamp setTimeout delay to max 24h to avoid 32-bit timer overflow
    const clampedDelay = Math.min(delayMs, 24 * 60 * 60 * 1000);
    const timer = window.setTimeout(() => {
      if (Date.now() >= expMs) {
        triggerDowngrade();
      }
    }, clampedDelay);

    return () => window.clearTimeout(timer);
  }, [db.user.planTier, db.user.subscriptionExpiresAt, authUser]);

  const updateDb = useCallback((updater: (prev: DietYukDatabase) => DietYukDatabase) => {
    setDb((prev) => updater(prev));
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<SupabaseAuthResult> => {
      const res = await signInWithSupabase(email, password);
      if (res.ok && res.userId) {
        setIsOnboardingCompleted(res.userId);
        const resolvedEmail = res.email ?? email;
        setAuthUser({ id: res.userId, email: resolvedEmail });
        await loadFromSupabaseSession(
          res.userId,
          res.displayName ?? email.split("@")[0] ?? "Bestie",
          resolvedEmail,
        );
      }
      return res;
    },
    [loadFromSupabaseSession],
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string, name: string): Promise<SupabaseAuthResult> => {
      const res = await signUpWithSupabase(email, password, name);
      if (res.ok && res.userId && res.hasSession) {
        setIsOnboardingCompleted(res.userId);
        const resolvedEmail = res.email ?? email;
        setAuthUser({ id: res.userId, email: resolvedEmail });
        await loadFromSupabaseSession(
          res.userId,
          name.trim() || res.displayName || email.split("@")[0] || "Bestie",
          resolvedEmail,
        );
      }
      return res;
    },
    [loadFromSupabaseSession],
  );

  const loginWithGoogle = useCallback(async (redirectPath = "/"): Promise<SupabaseAuthResult> => {
    return await signInWithGoogleSupabase(redirectPath);
  }, []);

  const resendVerification = useCallback(async (email: string): Promise<SupabaseAuthResult> => {
    return await resendVerificationEmail(email);
  }, []);

  const logout = useCallback(async () => {
    await signOutFromSupabase();
    clearIsOnboardingCompleted();
    setAuthUser(null);
    setDb(createGuestDietYukState({ onboardingCompleted: false }));
  }, []);

  const refreshLeaderboard = useCallback(async () => {
    const lb = await fetchLeaderboardFromSupabase();
    setLeaderboard(lb);
  }, []);

  const completeOnboarding = useCallback((payload: OnboardingPayload) => {
    const cleanCity = (payload.city ?? "").trim() || "Sekitar Kamu";
    const displayName = payload.fullName?.trim() || payload.name?.trim() || "Bestie";
    const height = payload.heightCm ?? 160;
    const weight = payload.weightKg ?? 58;
    const targetWeight = payload.targetWeightKg ?? Math.max(40, weight - 5);
    const age = calculateAge(payload.birthDate);
    const gender = payload.gender ?? "perempuan";
    const activity = payload.activityLevel ?? "cukup_aktif";
    const goal = payload.goal ?? "turun_berat";
    const bmiVal = payload.bmi ?? calculateBmi(weight, height).bmi;
    const bmrVal = payload.bmr ?? calculateBmr(weight, height, age, gender);
    const calorieTarget =
      payload.dailyCalorieTarget ?? calculateDailyCalorieTarget(bmrVal, activity, goal);

    setDb((prev) => {
      setIsOnboardingCompleted(prev.user.id);
      const initialHistory: WeightLogEntry[] = [
        {
          id: `wt_init_${Date.now()}`,
          weightKg: weight,
          date: new Date().toISOString().slice(0, 10),
          note: "Berat awal saat onboarding",
          recordedAt: new Date().toISOString(),
        },
      ];

      const resolvedAvatarUrl = payload.avatarUrl ?? prev.user.avatarUrl;
      const resolvedBirthDate = payload.birthDate ?? prev.user.birthDate;

      const next: DietYukDatabase = {
        ...prev,
        user: {
          ...prev.user,
          name: displayName,
          fullName: displayName,
          city: cleanCity,
          locationCoords: payload.locationCoords ?? null,
          locationSource: payload.locationCoords ? "auto_gps" : "manual",
          whatsappNumber: payload.whatsappNumber?.trim() || prev.user.whatsappNumber,
          goal,
          activityRole: payload.activityRole ?? prev.user.activityRole,
          avatarEmoji: payload.avatarEmoji ?? prev.user.avatarEmoji,
          ...(resolvedAvatarUrl !== undefined ? { avatarUrl: resolvedAvatarUrl } : {}),
          ...(resolvedBirthDate !== undefined ? { birthDate: resolvedBirthDate } : {}),
          gender,
          heightCm: height,
          weightKg: weight,
          targetWeightKg: targetWeight,
          activityLevel: activity,
          allergies: payload.allergies ?? [],
          dietType: payload.dietType ?? "tidak_ada",
          bmi: bmiVal,
          bmr: bmrVal,
          dailyCalorieTarget: calorieTarget,
          weightHistory: initialHistory,
          onboardingCompleted: true,
        },
        sessions: prev.sessions.map((ses) => {
          if (ses.id === "ses_lari_cfd") {
            return {
              ...ses,
              location:
                cleanCity === "Sekitar Kamu"
                  ? "Area Car Free Day / Taman Kota Terdekat"
                  : `Area Car Free Day / Taman Kota (${cleanCity})`,
              hostCity: cleanCity,
            };
          }
          if (ses.id === "ses_gym_buddy") {
            return {
              ...ses,
              location:
                cleanCity === "Sekitar Kamu"
                  ? "Gym Partner Terdekat di Sekitar Lokasimu"
                  : `Gym Partner Terdekat • ${cleanCity}`,
              hostCity: cleanCity,
            };
          }
          return ses;
        }),
        yukie: {
          ...prev.yukie,
          selectedPersona: payload.selectedPersona ?? prev.yukie.selectedPersona,
          whatsappConnected: Boolean(payload.whatsappNumber?.trim() || prev.user.whatsappNumber),
        },
      };
      void syncProfileToSupabase(next.user);
      void syncYukieToSupabase(next.yukie);
      return next;
    });
  }, []);

  const skipOnboarding = useCallback(
    (partial?: Partial<UserProfile>) => {
      setDb((prev) => {
        setIsOnboardingCompleted(authUser?.id);
        const nextUser: UserProfile = {
          ...prev.user,
          ...(partial || {}),
          onboardingCompleted: true,
        };
        if (authUser) {
          void syncProfileToSupabase(nextUser);
        }
        return {
          ...prev,
          user: nextUser,
        };
      });
    },
    [authUser],
  );

  const updateFullProfile = useCallback(async (patch: Partial<UserProfile>) => {
    setDb((prev) => {
      const mergedUser = { ...prev.user, ...patch };
      if (patch.fullName && !patch.name) {
        mergedUser.name = patch.fullName.trim().split(" ")[0] || patch.fullName.trim();
      } else if (patch.name && !patch.fullName) {
        mergedUser.fullName = patch.name.trim();
      }
      // Recalculate health stats if metrics changed
      if (
        patch.weightKg ||
        patch.heightCm ||
        patch.birthDate ||
        patch.gender ||
        patch.activityLevel ||
        patch.goal
      ) {
        const weight = mergedUser.weightKg ?? 60;
        const height = mergedUser.heightCm ?? 160;
        const age = calculateAge(mergedUser.birthDate);
        const gender = mergedUser.gender ?? "perempuan";
        const activity = mergedUser.activityLevel ?? "cukup_aktif";
        const goal = mergedUser.goal ?? "turun_berat";

        mergedUser.bmi = calculateBmi(weight, height).bmi;
        mergedUser.bmr = calculateBmr(weight, height, age, gender);
        mergedUser.dailyCalorieTarget = calculateDailyCalorieTarget(mergedUser.bmr, activity, goal);
      }

      const nextDb = { ...prev, user: mergedUser };
      void syncProfileToSupabase(mergedUser);
      return nextDb;
    });
  }, []);

  const recordWeightProgress = useCallback(async (newWeightKg: number, note?: string) => {
    setDb((prev) => {
      const updatedUser = recordWeightEntry(prev.user, newWeightKg, note);
      const nextDb = { ...prev, user: updatedUser };
      void syncProfileToSupabase(updatedUser);
      return nextDb;
    });
  }, []);

  const uploadAvatarImage = useCallback(
    async (file: File) => {
      const userId = authUser?.id || db.user.id;
      const res = await uploadAvatarToSupabase(userId, file);
      if (res.ok && res.url) {
        await updateFullProfile({ avatarUrl: res.url });
      }
      return res;
    },
    [authUser?.id, db.user.id, updateFullProfile],
  );

  const deleteUserAccount = useCallback(async () => {
    const res = await deleteAccountInSupabase();
    if (res.ok) {
      clearAllDietYukLocalStorage(authUser?.id || db.user.id);
      setAuthUser(null);
      setLeaderboard([]);
      setLastServerSyncAt(null);
      setDb(createGuestDietYukState({ onboardingCompleted: false }));
    }
    return res;
  }, [authUser?.id, db.user.id]);

  const reopenOnboarding = useCallback(() => {
    updateDb((prev) => ({
      ...prev,
      user: { ...prev.user, onboardingCompleted: false },
    }));
  }, [updateDb]);

  const resetAllDemoData = useCallback(
    (onboardingCompleted = true) => {
      clearAllDietYukLocalStorage(authUser?.id || db.user.id);
      setDb(createDefaultState({ onboardingCompleted }));
    },
    [authUser?.id, db.user.id],
  );

  const selectYukiePersona = useCallback((persona: YukiePersonaId) => {
    setDb((prev) => {
      const nextYukie = { ...prev.yukie, selectedPersona: persona };
      void syncYukieToSupabase(nextYukie);
      return { ...prev, yukie: nextYukie };
    });
  }, []);

  const updateYukieSettings = useCallback((patch: Partial<YukieSettings>) => {
    setDb((prev) => {
      const nextYukie = { ...prev.yukie, ...patch };
      void syncYukieToSupabase(nextYukie);
      return { ...prev, yukie: nextYukie };
    });
  }, []);

  const toggleJoinSession = useCallback((sessionId: string) => {
    setDb((prev) => {
      let toggledJoined = false;
      let changed = false;
      const sessions = prev.sessions.map((ses) => {
        if (ses.id !== sessionId) return ses;
        if (!ses.isJoined && (ses.isClosed || ses.participantCount >= ses.maxParticipants)) {
          return ses;
        }
        changed = true;
        toggledJoined = !ses.isJoined;
        const existingParticipants = ses.participants ?? [];
        const nextParticipants = toggledJoined
          ? [
              ...existingParticipants.filter((p) => p.id !== prev.user.id),
              {
                id: prev.user.id,
                name: prev.user.name,
                avatarEmoji: prev.user.avatarEmoji,
                joinedAt: new Date().toISOString(),
              },
            ]
          : existingParticipants.filter((p) => p.id !== prev.user.id);

        return {
          ...ses,
          isJoined: toggledJoined,
          participantCount: Math.max(0, ses.participantCount + (toggledJoined ? 1 : -1)),
          participants: nextParticipants,
        };
      });
      if (changed) {
        void syncChallengeToggleToSupabase(sessionId, toggledJoined, prev.streak.currentStreak);
      }
      return { ...prev, sessions };
    });
  }, []);

  const createDietBarengSession = useCallback((payload: CreateSessionPayload) => {
    setDb((prev) => {
      const eventType = payload.eventType ?? payload.category;
      const effectiveCategory: DietBarengSession["category"] =
        eventType === "cfd" ? "lari" : payload.category;
      const paceBase =
        payload.paceOrLevel.trim() ||
        (eventType === "cfd" ? "CFD • Pace Santai" : "Pemula Friendly");
      const safeMapsUrl = sanitizeGoogleMapsUrl(payload.mapsUrl);
      const newSession: DietBarengSession = {
        id: `ses_${Date.now()}`,
        category: effectiveCategory,
        eventType,
        title: payload.title.trim(),
        subtitle: payload.subtitle?.trim() || `${paceBase} • Bareng Member ${prev.user.city}`,
        location: payload.location.trim() || `Sekitar ${prev.user.city}`,
        ...(safeMapsUrl ? { mapsUrl: safeMapsUrl } : {}),
        ...(effectiveCategory !== "virtual"
          ? { mapsQuery: payload.location.trim() || payload.title.trim() }
          : {}),
        scheduleLabel: payload.scheduleLabel.trim() || "Minggu, 06.30 WIB",
        paceOrLevel: paceBase,
        participantCount: 0,
        maxParticipants:
          payload.maxParticipants && payload.maxParticipants > 0 ? payload.maxParticipants : 20,
        isJoined: false,
        isClosed: false,
        hostName: prev.user.role === "admin" ? "Admin Yukie" : prev.user.name,
        hostCity: prev.user.city,
        participants: [],
      };
      void createChallengeInSupabase(newSession);
      return { ...prev, sessions: [newSession, ...prev.sessions] };
    });
  }, []);

  const updateUserLocation = useCallback(
    (
      city: string,
      coords: { lat: number; lng: number } | null = null,
      source: "auto_gps" | "manual" = "manual",
    ) => {
      const cleanCity = city.trim() || "Sekitar Kamu";
      setDb((prev) => {
        const nextUser: UserProfile = {
          ...prev.user,
          city: cleanCity,
          locationCoords: coords,
          locationSource: source,
        };
        void syncProfileToSupabase(nextUser);
        return {
          ...prev,
          user: nextUser,
          sessions: prev.sessions.map((ses) => {
            if (ses.id === "ses_lari_cfd") {
              return {
                ...ses,
                location:
                  cleanCity === "Sekitar Kamu"
                    ? "Area Car Free Day / Taman Kota Terdekat"
                    : `Area Car Free Day / Taman Kota (${cleanCity})`,
                hostCity: cleanCity,
              };
            }
            if (ses.id === "ses_gym_buddy") {
              return {
                ...ses,
                location:
                  cleanCity === "Sekitar Kamu"
                    ? "Gym Partner Terdekat di Sekitar Lokasimu"
                    : `Gym Partner Terdekat • ${cleanCity}`,
                hostCity: cleanCity,
              };
            }
            return ses;
          }),
        };
      });
    },
    [],
  );

  const sendCircleMessage = useCallback((text: string, includeStreak = false) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setDb((prev) => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const newMsg: CircleChatMessage = {
        id: `msg_${Date.now()}`,
        senderName: prev.user.name,
        senderEmoji: prev.user.avatarEmoji,
        senderRole: "me",
        ...(includeStreak ? { streakBadge: prev.streak.currentStreak } : {}),
        text: trimmed,
        timestamp: `${hh}.${mm}`,
      };
      void sendCircleMessageToSupabase(newMsg);
      return { ...prev, circleMessages: [...prev.circleMessages, newMsg] };
    });
  }, []);

  const activateStreakFreeze = useCallback((): boolean => {
    const available = db.streak.freezeAvailablePerWeek - db.streak.freezeUsedThisWeek;
    if (available <= 0) return false;
    setDb((prev) => {
      const next: DietYukDatabase = {
        ...prev,
        streak: {
          ...prev.streak,
          freezeUsedThisWeek: prev.streak.freezeUsedThisWeek + 1,
        },
        days: prev.days.map((d) => (d.status === "active" ? { ...d, streakFreezeUsed: true } : d)),
      };
      void syncDaysAndStreakToSupabase(next);
      const active = getActiveDay(next);
      void logDietActionToSupabase(
        active.dayNumber,
        "malam",
        "streak_freeze",
        "Streak Freeze 1x/minggu",
      );
      return next;
    });
    return true;
  }, [db.streak.freezeAvailablePerWeek, db.streak.freezeUsedThisWeek]);

  const createMayarCheckout = useCallback(
    async (
      cycle: BillingCycle,
      options?: {
        customerName?: string;
        customerMobile?: string;
        voucherCode?: string;
        forceNew?: boolean;
      },
    ): Promise<CreateMayarCheckoutResult> => {
      if (!supabase) {
        return {
          ok: false,
          message:
            "Supabase belum dikonfigurasi. Silakan masuk akun untuk melanjutkan pembayaran Mayar.",
        };
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        return {
          ok: false,
          message: "Sesi login telah berakhir. Silakan masuk kembali sebelum checkout.",
        };
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const res = await createMayarCheckoutServer({
        data: {
          accessToken,
          planCycle: cycle,
          origin,
          ...(options?.customerName ? { customerName: options.customerName } : {}),
          ...(options?.customerMobile ? { customerMobile: options.customerMobile } : {}),
          ...(options?.voucherCode ? { voucherCode: options.voucherCode } : {}),
          ...(options?.forceNew ? { forceNew: true } : {}),
        },
      });

      if (!res.ok) {
        return { ok: false, message: res.message };
      }

      if (res.alreadyPaid && res.order) {
        const paidOrder = res.order;
        const expIso =
          res.subscriptionExpiresAt ??
          (() => {
            const d = new Date();
            d.setDate(d.getDate() + (paidOrder.planCycle === "quarterly" ? 90 : 30));
            return d.toISOString();
          })();

        setDb((prev) => ({
          ...prev,
          activeOrder: paidOrder,
          user: {
            ...prev.user,
            planTier: "bestie_plus",
            billingCycle: paidOrder.planCycle,
            subscriptionExpiresAt: expIso,
          },
        }));

        return {
          ok: true,
          alreadyPaid: true,
          order: paidOrder,
          paymentUrl: res.paymentUrl,
        };
      }

      if (res.order) {
        setDb((prev) => ({ ...prev, activeOrder: res.order ?? prev.activeOrder }));
        if (typeof window !== "undefined") {
          try {
            window.localStorage?.setItem(
              `dietyuk_pending_mayar_order_${sessionData.session?.user.id ?? "anon"}`,
              res.order.id,
            );
          } catch {
            // ignore storage errors
          }
        }
      }

      return {
        ok: true,
        alreadyPaid: false,
        reusedExisting: res.reusedExisting,
        order: res.order,
        paymentUrl: res.paymentUrl,
      };
    },
    [],
  );

  const validateVoucher = useCallback(async (code: string, cycle: BillingCycle) => {
    return await validateVoucherServer({
      data: {
        code: code.trim().toUpperCase(),
        planCycle: cycle,
      },
    });
  }, []);

  const verifyMayarOrder = useCallback(
    async (orderId?: string): Promise<VerifyMayarOrderResult> => {
      if (!supabase) {
        return {
          ok: false,
          status: "error",
          message: "Supabase belum dikonfigurasi.",
        };
      }

      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      const uid = sessionData.session?.user.id;
      if (!accessToken || !uid) {
        return {
          ok: false,
          status: "error",
          message: "Silakan masuk akun untuk memverifikasi status pembayaran.",
        };
      }

      let resolvedOrderId = orderId?.trim();
      if (!resolvedOrderId && typeof window !== "undefined") {
        try {
          resolvedOrderId =
            window.localStorage?.getItem(`dietyuk_pending_mayar_order_${uid}`) || undefined;
        } catch {
          // ignore
        }
      }

      const res = await verifyMayarOrderServer({
        data: {
          accessToken,
          ...(resolvedOrderId ? { orderId: resolvedOrderId } : {}),
        },
      });

      if (!res.ok) {
        return {
          ok: false,
          status: res.status,
          ...("order" in res && res.order ? { order: res.order } : {}),
          ...("paymentUrl" in res && res.paymentUrl ? { paymentUrl: res.paymentUrl } : {}),
          message: res.message,
        };
      }

      if (res.status === "paid") {
        if (typeof window !== "undefined") {
          try {
            window.localStorage?.removeItem(`dietyuk_pending_mayar_order_${uid}`);
          } catch {
            // ignore
          }
        }
        setDb((prev) => {
          const nextUser: UserProfile = {
            ...prev.user,
            planTier: "bestie_plus",
            billingCycle: res.order.planCycle,
            subscriptionExpiresAt: res.subscriptionExpiresAt ?? prev.user.subscriptionExpiresAt,
          };
          void syncProfileToSupabase(nextUser);
          return {
            ...prev,
            activeOrder: res.order,
            user: nextUser,
          };
        });
      } else if (res.order) {
        setDb((prev) => ({
          ...prev,
          activeOrder: res.order,
        }));
      }

      return {
        ok: true,
        status: res.status,
        order: res.order,
        ...("paymentUrl" in res && res.paymentUrl ? { paymentUrl: res.paymentUrl } : {}),
        ...("subscriptionExpiresAt" in res
          ? { subscriptionExpiresAt: res.subscriptionExpiresAt }
          : {}),
      };
    },
    [],
  );

  const adminBroadcastMessage = useCallback((text: string, isPinned = true) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setDb((prev) => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const msg: CircleChatMessage = {
        id: `msg_adm_${now.getTime()}`,
        senderName: "Admin Yukie 🛡️",
        senderEmoji: "🛡️",
        senderRole: "admin",
        isPinned,
        text: trimmed,
        timestamp: `${hh}.${mm}`,
      };
      void sendCircleMessageToSupabase(msg);
      return { ...prev, circleMessages: [...prev.circleMessages, msg] };
    });
  }, []);

  const adminTogglePinMessage = useCallback((messageId: string) => {
    setDb((prev) => {
      let target: CircleChatMessage | undefined;
      const circleMessages = prev.circleMessages.map((m) => {
        if (m.id !== messageId) return m;
        target = { ...m, isPinned: !m.isPinned };
        return target;
      });
      if (target) {
        void adminTogglePinMessageInSupabase(target.id, target.text, Boolean(target.isPinned));
      }
      return { ...prev, circleMessages };
    });
  }, []);

  const adminDeleteCircleMessage = useCallback((messageId: string) => {
    setDb((prev) => ({
      ...prev,
      circleMessages: prev.circleMessages.filter((m) => m.id !== messageId),
    }));
    void adminDeleteMessageInSupabase(messageId);
  }, []);

  const adminUpdateChallenge = useCallback(
    (sessionId: string, patch: Partial<DietBarengSession>) => {
      setDb((prev) => {
        let updatedTarget: DietBarengSession | undefined;
        const sessions = prev.sessions.map((s) => {
          if (s.id !== sessionId) return s;
          updatedTarget = { ...s, ...patch };
          return updatedTarget;
        });
        if (updatedTarget) {
          void adminUpdateChallengeInSupabase(updatedTarget);
        }
        return { ...prev, sessions };
      });
    },
    [],
  );

  const adminDeleteChallenge = useCallback((challengeId: string) => {
    setDb((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== challengeId),
    }));
    void adminDeleteChallengeInSupabase(challengeId);
  }, []);

  const expireActiveOrder = useCallback(() => {
    setDb((prev) => {
      const expired = prev.activeOrder ? { ...prev.activeOrder, status: "expired" as const } : null;
      if (expired) void syncOrderToSupabase(expired);
      return { ...prev, activeOrder: expired };
    });
  }, []);

  const clearActiveOrder = useCallback(() => {
    updateDb((prev) => ({ ...prev, activeOrder: null }));
  }, [updateDb]);

  const simulateRenewalH2 = useCallback(() => {
    setDb((prev) => {
      const exp = new Date();
      exp.setHours(exp.getHours() + 36);
      const nextUser: UserProfile = {
        ...prev.user,
        planTier: "bestie_plus",
        billingCycle: prev.user.billingCycle ?? "monthly",
        subscriptionExpiresAt: exp.toISOString(),
      };
      void syncProfileToSupabase(nextUser);
      return { ...prev, user: nextUser };
    });
  }, []);

  const connectStravaAccount = useCallback(() => {
    setDb((prev) => {
      if (prev.user.planTier !== "bestie_plus") return prev;
      const next: DietYukDatabase = {
        ...prev,
        strava: {
          ...prev.strava,
          connected: true,
          athleteName: prev.user.name,
          athleteHandle: `@${prev.user.name.toLowerCase().replace(/[^a-z0-9]/g, "") || "bestie"}.run`,
          lastSyncedAt: new Date().toISOString(),
        },
      };
      void syncStravaToSupabase(next);
      return next;
    });
  }, []);

  const disconnectStravaAccount = useCallback(() => {
    setDb((prev) => {
      const next: DietYukDatabase = {
        ...prev,
        strava: { ...prev.strava, connected: false },
      };
      void syncStravaToSupabase(next);
      return next;
    });
  }, []);

  const toggleStravaAutoSync = useCallback(() => {
    setDb((prev) => {
      const next: DietYukDatabase = {
        ...prev,
        strava: {
          ...prev.strava,
          autoSyncToSiangMission: !prev.strava.autoSyncToSiangMission,
        },
      };
      void syncStravaToSupabase(next);
      return next;
    });
  }, []);

  const syncStravaActivity = useCallback(
    (workout: SyncStravaInput): ReturnType<typeof syncStravaWorkout> | null => {
      if (db.user.planTier !== "bestie_plus" || !db.strava.connected) return null;
      const res = syncStravaWorkout(db, workout);
      setDb(res.nextDb);
      void syncStravaToSupabase(res.nextDb, res.activity);
      if (res.missionResult) {
        void syncDaysAndStreakToSupabase(res.nextDb);
        void logDietActionToSupabase(
          getActiveDay(db).dayNumber,
          "siang",
          "strava_sync",
          workout.title,
        );
      }
      return res;
    },
    [db],
  );

  const giveStravaKudos = useCallback(
    (activityId: string) => {
      updateDb((prev) => ({
        ...prev,
        strava: {
          ...prev.strava,
          activities: prev.strava.activities.map((a) =>
            a.id === activityId ? { ...a, kudosCount: a.kudosCount + 1 } : a,
          ),
        },
      }));
    },
    [updateDb],
  );

  const shareStravaToCircle = useCallback((activityId: string) => {
    setDb((prev) => {
      if (prev.user.planTier !== "bestie_plus") return prev;
      const act = prev.strava.activities.find((a) => a.id === activityId);
      if (!act) return prev;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const emoji = act.type === "Run" ? "🏃" : act.type === "WeightTraining" ? "🏋️" : "🚶";
      const newMsg: CircleChatMessage = {
        id: `msg_stv_${now.getTime()}`,
        senderName: prev.user.name,
        senderEmoji: prev.user.avatarEmoji,
        senderRole: "me",
        streakBadge: prev.streak.currentStreak,
        photoEmoji: `${emoji}⚡🏅`,
        photoCaption: `Strava • ${act.distanceKm} km (${act.paceLabel})`,
        text: `Baru sync Strava: "${act.title}" — ${act.distanceKm} km dalam ${act.durationMinutes} menit! Semangat bestie 🔥`,
        timestamp: `${hh}.${mm}`,
      };
      void sendCircleMessageToSupabase(newMsg);
      return { ...prev, circleMessages: [...prev.circleMessages, newMsg] };
    });
  }, []);

  const submitMissionPhoto = useCallback(
    (input: SubmitMissionPhotoInput): SubmitMissionPhotoResult => {
      const result = applyMissionPhoto(db, input);
      setDb(result.nextDb);
      void syncDaysAndStreakToSupabase(result.nextDb);
      void logDietActionToSupabase(input.dayNumber, input.slot, "photo_upload", input.caption);
      if (result.justCompletedDay) {
        void logDietActionToSupabase(
          input.dayNumber,
          input.slot,
          "auto_unlock",
          `Unlocked Day ${result.unlockedDayNumber ?? input.dayNumber + 1}`,
        );
      }
      return result;
    },
    [db],
  );

  const setDayMoodTag = useCallback((dayNumber: number, moodTag: MoodTag) => {
    setDb((prev) => {
      const next: DietYukDatabase = {
        ...prev,
        days: prev.days.map((d) => (d.dayNumber === dayNumber ? { ...d, moodTag } : d)),
      };
      void syncDaysAndStreakToSupabase(next);
      return next;
    });
  }, []);

  const resetActiveDayToZero = useCallback(() => {
    setDb((prev) => {
      const currentActive = getActiveDay(prev);
      const next: DietYukDatabase = {
        ...prev,
        days: prev.days.map((d) => {
          if (d.dayNumber !== currentActive.dayNumber) return d;
          return {
            ...d,
            status: "active",
            missions: {
              pagi: {
                slot: "pagi",
                title: "Pagi • Fuel Up",
                subtitle: "Roti, bubur, atau nasi uduk porsi wajar — sah!",
                completed: false,
              },
              siang: {
                slot: "siang",
                title: "Siang • Balanced & Move",
                subtitle: "Makan siang seimbang atau bukti gerak (jalan/tangga)",
                completed: false,
              },
              malam: {
                slot: "malam",
                title: "Malam • Mindful Closing",
                subtitle: "Makan malam ringan + 1 tag mood hari ini",
                completed: false,
              },
            },
          };
        }),
      };
      void syncDaysAndStreakToSupabase(next);
      return next;
    });
  }, []);

  const completedWorkoutDays = useMemo<number[]>(() => {
    if (Array.isArray(db.completedWorkoutDays)) {
      return db.completedWorkoutDays;
    }
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage?.getItem("dietyuk_completed_workout_days");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {
        // noop
      }
    }
    return [1];
  }, [db.completedWorkoutDays]);

  const markWorkoutDayCompleted = useCallback((day: number) => {
    setDb((prev) => {
      const current = Array.isArray(prev.completedWorkoutDays) ? prev.completedWorkoutDays : [1];
      if (current.includes(day)) return prev;
      const next = [...current, day].sort((a, b) => a - b);
      if (typeof window !== "undefined") {
        try {
          window.localStorage?.setItem("dietyuk_completed_workout_days", JSON.stringify(next));
        } catch {
          // noop
        }
      }
      void syncCompletedWorkoutDaysToSupabase(next);
      return { ...prev, completedWorkoutDays: next };
    });
  }, []);

  const resetWorkoutDays = useCallback(() => {
    setDb((prev) => {
      const next: number[] = [];
      if (typeof window !== "undefined") {
        try {
          window.localStorage?.setItem("dietyuk_completed_workout_days", JSON.stringify(next));
        } catch {
          // noop
        }
      }
      void syncCompletedWorkoutDaysToSupabase(next);
      return { ...prev, completedWorkoutDays: next };
    });
  }, []);

  const syncNowToServer = useCallback(async () => {
    if (!supabase || !authUser) {
      return { ok: false, syncedAt: new Date().toISOString() };
    }
    await Promise.all([
      syncProfileToSupabase(db.user),
      syncDaysAndStreakToSupabase(db),
      syncYukieToSupabase(db.yukie),
      syncStravaToSupabase(db),
      syncCompletedWorkoutDaysToSupabase(completedWorkoutDays),
    ]);
    const syncedAt = new Date().toISOString();
    setLastServerSyncAt(syncedAt);
    return { ok: true, syncedAt };
  }, [authUser, completedWorkoutDays, db]);

  const activeDay = useMemo(() => getActiveDay(db), [db]);
  const completedMissionsCount = useMemo(() => getCompletedMissionCount(activeDay), [activeDay]);
  const progressRatioLabel = useMemo(() => getProgressRatioLabel(activeDay), [activeDay]);

  const value = useMemo<DietYukContextValue>(
    () => ({
      db,
      hydrated,
      supabaseConfigured: isSupabaseConfigured,
      authUser,
      leaderboard,
      activeDay,
      completedMissionsCount,
      progressRatioLabel,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      resendVerification,
      logout,
      refreshLeaderboard,
      completeOnboarding,
      skipOnboarding,
      updateFullProfile,
      recordWeightProgress,
      uploadAvatarImage,
      deleteUserAccount,
      reopenOnboarding,
      resetAllDemoData,
      selectYukiePersona,
      updateYukieSettings,
      toggleJoinSession,
      createDietBarengSession,
      updateUserLocation,
      sendCircleMessage,
      activateStreakFreeze,
      createMayarCheckout,
      validateVoucher,
      verifyMayarOrder,
      expireActiveOrder,
      clearActiveOrder,
      adminBroadcastMessage,
      adminTogglePinMessage,
      adminDeleteCircleMessage,
      adminUpdateChallenge,
      adminDeleteChallenge,
      simulateRenewalH2,
      connectStravaAccount,
      disconnectStravaAccount,
      toggleStravaAutoSync,
      syncStravaActivity,
      giveStravaKudos,
      shareStravaToCircle,
      submitMissionPhoto,
      setDayMoodTag,
      resetActiveDayToZero,
      completedWorkoutDays,
      markWorkoutDayCompleted,
      resetWorkoutDays,
      lastServerSyncAt,
      syncNowToServer,
      updateDb,
    }),
    [
      db,
      hydrated,
      authUser,
      leaderboard,
      activeDay,
      completedMissionsCount,
      progressRatioLabel,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      resendVerification,
      logout,
      refreshLeaderboard,
      completeOnboarding,
      skipOnboarding,
      updateFullProfile,
      recordWeightProgress,
      uploadAvatarImage,
      deleteUserAccount,
      reopenOnboarding,
      resetAllDemoData,
      selectYukiePersona,
      updateYukieSettings,
      toggleJoinSession,
      createDietBarengSession,
      updateUserLocation,
      sendCircleMessage,
      activateStreakFreeze,
      createMayarCheckout,
      validateVoucher,
      verifyMayarOrder,
      expireActiveOrder,
      clearActiveOrder,
      adminBroadcastMessage,
      adminTogglePinMessage,
      adminDeleteCircleMessage,
      adminUpdateChallenge,
      adminDeleteChallenge,
      simulateRenewalH2,
      connectStravaAccount,
      disconnectStravaAccount,
      toggleStravaAutoSync,
      syncStravaActivity,
      giveStravaKudos,
      shareStravaToCircle,
      submitMissionPhoto,
      setDayMoodTag,
      resetActiveDayToZero,
      completedWorkoutDays,
      markWorkoutDayCompleted,
      resetWorkoutDays,
      lastServerSyncAt,
      syncNowToServer,
      updateDb,
    ],
  );

  return <DietYukContext.Provider value={value}>{children}</DietYukContext.Provider>;
}

export function useDietYuk() {
  const ctx = useContext(DietYukContext);
  if (!ctx) {
    throw new Error("useDietYuk must be used inside <DietYukProvider>");
  }
  return ctx;
}
