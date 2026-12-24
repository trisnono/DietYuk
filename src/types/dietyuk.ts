export type PlanTier = "starter" | "bestie_plus";
export type BillingCycle = "monthly" | "quarterly";

export type MissionSlot = "pagi" | "siang" | "malam";
export type MoodTag = "happy" | "neutral" | "tired";

export type YukiePersonaId = "bestie_suportif" | "sassy_jujur" | "kalem_mindful";

export type PaymentMethodType = "mayar" | "qris";
export type PaymentStatus = "pending" | "unpaid" | "paid" | "failed" | "expired";
export type UserRole = "user" | "admin";

export type Gender = "laki-laki" | "perempuan";
export type ActivityLevel = "jarang_bergerak" | "cukup_aktif" | "sangat_aktif";
export type HealthGoal = "turun_berat" | "naik_berat" | "jaga_berat" | "hidup_sehat";
export type DietType =
  "tidak_ada" | "vegetarian" | "vegan" | "keto" | "low_carb" | "intermittent_fasting" | "lainnya";

export interface WeightLogEntry {
  id: string;
  weightKg: number;
  date: string; // YYYY-MM-DD
  note?: string;
  recordedAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  fullName?: string;
  role: UserRole;
  city: string;
  locationCoords?: { lat: number; lng: number } | null;
  locationSource?: "auto_gps" | "manual";
  whatsappNumber: string;
  goal: HealthGoal | "turun_santai" | "energi_fit" | "kebiasaan_sehat";
  activityRole: "mahasiswa" | "pekerja_muda" | "freelancer";
  planTier: PlanTier;
  billingCycle: BillingCycle | null;
  subscriptionExpiresAt: string | null; // ISO timestamp for H-2 renewal check
  onboardingCompleted: boolean;
  avatarEmoji: string;
  avatarUrl?: string | null;
  createdAt: string;

  // Profil Kesehatan Lengkap & Onboarding 4 Langkah
  birthDate?: string; // YYYY-MM-DD
  gender?: Gender;
  heightCm?: number;
  weightKg?: number;
  targetWeightKg?: number;
  activityLevel?: ActivityLevel;
  allergies?: string[];
  dietType?: DietType;
  bmi?: number;
  bmr?: number;
  dailyCalorieTarget?: number;
  weightHistory?: WeightLogEntry[];
}

export interface PhotoMissionEntry {
  slot: MissionSlot;
  title: string;
  subtitle: string;
  completed: boolean;
  photoUrl?: string;
  photoEmoji?: string;
  caption?: string;
  calories?: number;
  uploadedAt?: string;
}

export interface DailyProgress {
  dayNumber: number;
  date: string; // YYYY-MM-DD
  status: "completed" | "active" | "locked";
  unlockedAt?: string;
  moodTag?: MoodTag;
  streakFreezeUsed?: boolean;
  missions: Record<MissionSlot, PhotoMissionEntry>;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastStreakDate?: string; // YYYY-MM-DD in Asia/Jakarta
  freezeAvailablePerWeek: number;
  freezeUsedThisWeek: number;
  weeklyCollageReady: boolean;
}

export interface YukieSettings {
  selectedPersona: YukiePersonaId;
  whatsappConnected: boolean;
  isPaused: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // "22:00"
  quietHoursEnd: string; // "06:30"
  directCameraLinkToken: string;
  lastReminderSentAt: string | null;
}

export interface YukiePersonaMeta {
  id: YukiePersonaId;
  name: string;
  emoji: string;
  tagline: string;
  isVipOnly: boolean;
  sampleMessages: Record<"0/3" | "1/3" | "2/3", string[]>;
}

export interface DietBarengParticipant {
  id: string;
  name: string;
  avatarEmoji?: string;
  joinedAt?: string;
}

export interface DietBarengSession {
  id: string;
  category: "lari" | "gym" | "virtual";
  eventType?: "lari" | "gym" | "cfd" | "virtual";
  title: string;
  subtitle: string;
  location: string;
  mapsQuery?: string;
  mapsUrl?: string;
  scheduleLabel: string;
  paceOrLevel: string;
  participantCount: number;
  maxParticipants: number;
  isJoined: boolean;
  isClosed?: boolean;
  hostName: string;
  hostCity: string;
  participants?: DietBarengParticipant[];
}

export interface CircleChatMessage {
  id: string;
  senderName: string;
  senderEmoji: string;
  senderRole: "member" | "admin" | "me";
  streakBadge?: number;
  isPinned?: boolean;
  text: string;
  photoEmoji?: string;
  photoCaption?: string;
  timestamp: string;
}

export interface SubscriptionPlanSpec {
  id: string;
  tier: PlanTier;
  cycle: BillingCycle | null;
  name: string;
  badge?: string;
  priceIdr: number;
  originalPriceIdr?: number;
  dailyEquivalentLabel: string;
  discountLabel?: string;
  features: string[];
}

export interface PaymentOrder {
  id: string;
  planCycle: BillingCycle;
  amountIdr: number;
  method: PaymentMethodType;
  status: PaymentStatus;
  createdAt: string;
  expiresAt: string; // +15 minutes for Mayar invoice
  paidAt?: string;
  qrisPayload: string;
  provider?: "mayar" | "qris";
  mayarInvoiceId?: string;
  mayarTransactionId?: string;
  paymentUrl?: string;
  gatewayStatus?: string;
  voucherCode?: string;
}

export interface StravaActivity {
  id: string;
  title: string;
  type: "Run" | "Walk" | "WeightTraining";
  distanceKm: number;
  durationMinutes: number;
  paceLabel: string;
  steps: number;
  recordedAt: string;
  syncedToMission: boolean;
  kudosCount: number;
}

export interface StravaConnectionState {
  connected: boolean;
  athleteName: string;
  athleteHandle: string;
  clubName: string;
  clubMembersCount: number;
  weeklyTargetKm: number;
  autoSyncToSiangMission: boolean;
  lastSyncedAt: string | null;
  activities: StravaActivity[];
}

export interface DietYukDatabase {
  schemaVersion: number;
  user: UserProfile;
  streak: StreakState;
  days: DailyProgress[];
  completedWorkoutDays?: number[];
  yukie: YukieSettings;
  sessions: DietBarengSession[];
  circleMessages: CircleChatMessage[];
  activeOrder: PaymentOrder | null;
  strava: StravaConnectionState;
}
