import type {
  DietYukDatabase,
  SubscriptionPlanSpec,
  YukiePersonaId,
  YukiePersonaMeta,
} from "@/types/dietyuk";

export const ADMIN_EMAIL = "trisnono70565@gmail.com";
export const AUTHORIZED_ADMIN_EMAILS = [
  "trisnono@gmail.com",
  "trisnono70565@gmail.com",
];

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (
    AUTHORIZED_ADMIN_EMAILS.includes(normalized) ||
    normalized.startsWith("trisnono")
  );
}

export const YUKIE_PERSONAS: Record<YukiePersonaId, YukiePersonaMeta> = {
  bestie_suportif: {
    id: "bestie_suportif",
    name: "Bestie Suportif",
    emoji: "🤗",
    tagline: "Hangat, nyemangatin, kayak sahabat deket",
    isVipOnly: false,
    sampleMessages: {
      "0/3": [
        "Pagi bestie! 🤗 Hari baru, energi baru. Yuk mulai dari foto sarapan Fuel Up dulu — roti, bubur, atau kopi susuless juga sah kok!",
        "Tap link kamera 1-klik di bawah biar nggak ke-distract notif lain ya 💜",
      ],
      "1/3": [
        "Niceee 1/3 udah masuk! 🌤️ Sekarang jam makan siang nih. Makan warteg atau bekel kantor tetep sah asal porsi terkontrol.",
        "Jangan lupa setor foto Siang (Balanced & Move) biar makin deket ke Auto-Unlock!",
      ],
      "2/3": [
        "Haii bestie! 🤗 Progres hari ini udah 2/3 lho, keren banget!",
        "Tinggal 1 foto Mindful Closing malam aja, abis itu streak-mu naik & besok auto-unlock 🔥 Aku percaya kamu bisa! 💜",
      ],
    },
  },
  sassy_jujur: {
    id: "sassy_jujur",
    name: "Sassy & Jujur",
    emoji: "💅",
    tagline: "Sentilan lucu menohok biar langsung sadar",
    isVipOnly: true,
    sampleMessages: {
      "0/3": [
        "Halo kak 💅 Jam segini masih 0/3? Sarapannya jangan cuma es kopi gula aren doang dong.",
        "10 detik jepret foto Fuel Up sekarang sebelum aku julidin di grup Bestie+ ya 👀✨",
      ],
      "1/3": [
        "Oke udah 1/3, lumayan lah daripada wacana. 🙄 Siang ini jangan lupa Balanced & Move — jalan kaki ke minimarket juga kehitung gerak kok.",
        "Gas foto ke-2 sekarang, biar nggak numpuk malem!",
      ],
      "2/3": [
        "Halo kak 💅 Progres masih 2/3. Foto ke-3-nya lagi healing ke Bali apa gimana?",
        "Streak udah bagus masa mau dibuang gitu aja? Sayang banget sih. Jepret sekarang, 10 detik doang ✨",
      ],
    },
  },
  kalem_mindful: {
    id: "kalem_mindful",
    name: "Kalem & Mindful",
    emoji: "🍃",
    tagline: "Tenang tanpa tekanan, fokus ke konsistensi",
    isVipOnly: true,
    sampleMessages: {
      "0/3": [
        "Selamat pagi 🍃 Tarik napas pelan sebelum mulai aktivitas. Progresmu hari ini masih 0/3.",
        "Saat sarapan nanti, cukup abadikan 1 foto untuk Fuel Up. Nggak perlu sempurna, cukup hadir.",
      ],
      "1/3": [
        "Langkah pertama hari ini sudah tercatat (1/3) 🌿 Di tengah sibuknya siang ini, pilih makan siang yang bikin badan nyaman.",
        "Jika sempat, jalan santai 10 menit dan setor foto Balanced & Move ya.",
      ],
      "2/3": [
        "Selamat malam 🍃 Hari ini kamu udah sampai 2/3. Itu pencapaian yang baik.",
        "Kalau sudah siap, abadikan makan malammu dengan tenang + pilih mood hari ini. 🌙",
      ],
    },
  },
};

export const SUBSCRIPTION_PLANS: SubscriptionPlanSpec[] = [
  {
    id: "starter",
    tier: "starter",
    cycle: null,
    name: "Starter",
    priceIdr: 0,
    dailyEquivalentLabel: "Gratis selamanya",
    features: [
      "Mekanisme 3 Form Foto = 1 Auto-Unlock penuh",
      "Notifikasi pengingat di dalam aplikasi",
      "1 Persona Yukie AI (Bestie Suportif)",
    ],
  },
  {
    id: "bestie_monthly",
    tier: "bestie_plus",
    cycle: "monthly",
    name: "DietYuk Bestie+ • Bulanan",
    badge: "FLEKSIBEL",
    priceIdr: 29000,
    dailyEquivalentLabel: "≈ Rp 967/hari — lebih murah dari es kopi susu ☕",
    features: [
      "Semua fitur lengkap DietYuk Bestie+ selama 30 hari",
      "Yukie AI WhatsApp Reminder + 1-Klik Direct Camera Link",
      "Akses penuh Grup Chat Eksklusif & semua sesi Diet Bareng",
      "Integrasi Strava Club & Auto-Sync Olahraga ke Misi Harian",
      "3 Persona Yukie AI bebas ganti kapan saja",
      "Streak Freeze (1x/Minggu) + Kolase Rekap Mingguan ke WA",
    ],
  },
  {
    id: "bestie_quarterly",
    tier: "bestie_plus",
    cycle: "quarterly",
    name: "DietYuk Bestie+ • Hemat 3 Bulan",
    badge: "PALING BANYAK DIPILIH",
    priceIdr: 59000,
    originalPriceIdr: 87000,
    discountLabel: "Hemat 33% (Rp 28.000)",
    dailyEquivalentLabel: "≈ Rp 19.667/bulan • cuma Rp 656/hari 🤯",
    features: [
      "Semua fitur lengkap DietYuk Bestie+ selama 90 hari",
      "Yukie AI WhatsApp Reminder + 1-Klik Direct Camera Link",
      "Akses penuh Grup Chat Eksklusif & semua sesi Diet Bareng",
      "Integrasi Strava Club & Auto-Sync Olahraga ke Misi Harian",
      "3 Persona Yukie AI bebas ganti kapan saja",
      "Streak Freeze (1x/Minggu) + Kolase Rekap Mingguan ke WA",
    ],
  },
];

export const MOOD_OPTIONS = [
  { id: "happy" as const, emoji: "😄", label: "Happy & Ringan" },
  { id: "neutral" as const, emoji: "😐", label: "Biasa Aja" },
  { id: "tired" as const, emoji: "😮‍💨", label: "Capek tapi Jalan" },
];

export function createInitialDietYukState(options?: {
  onboardingCompleted?: boolean;
}): DietYukDatabase {
  const onboardingCompleted = options?.onboardingCompleted ?? false;

  return {
    schemaVersion: 1,
    user: {
      id: "usr_nadia_01",
      name: "Nadia",
      fullName: "Nadia Rahmawati",
      role: "user",
      city: "Sekitar Kamu",
      locationCoords: null,
      locationSource: "manual",
      whatsappNumber: "0812-8890-4321",
      goal: "turun_berat",
      activityRole: "pekerja_muda",
      planTier: "starter",
      billingCycle: null,
      subscriptionExpiresAt: null,
      onboardingCompleted,
      avatarEmoji: "🙋‍♀️",
      avatarUrl: null,
      createdAt: "2026-11-22T07:00:00+07:00",
      birthDate: "2001-05-14",
      gender: "perempuan",
      heightCm: 160,
      weightKg: 58,
      targetWeightKg: 52,
      activityLevel: "cukup_aktif",
      allergies: ["Kacang"],
      dietType: "tidak_ada",
      bmi: 22.7,
      bmr: 1354,
      dailyCalorieTarget: 1600,
      weightHistory: [
        {
          id: "wt_01",
          weightKg: 60,
          date: "2026-11-01",
          note: "Awal mulai DietYuk",
          recordedAt: "2026-11-01T07:00:00+07:00",
        },
        {
          id: "wt_02",
          weightKg: 59.2,
          date: "2026-11-14",
          note: "Progres minggu ke-2",
          recordedAt: "2026-11-14T07:00:00+07:00",
        },
        {
          id: "wt_03",
          weightKg: 58,
          date: "2026-11-28",
          note: "Badan terasa lebih enteng!",
          recordedAt: "2026-11-28T07:00:00+07:00",
        },
      ],
    },
    streak: {
      currentStreak: 6,
      longestStreak: 6,
      freezeAvailablePerWeek: 1,
      freezeUsedThisWeek: 0,
      weeklyCollageReady: true,
    },
    days: [
      {
        dayNumber: 1,
        date: "2026-11-27",
        status: "completed",
        unlockedAt: "2026-11-27T00:00:00+07:00",
        moodTag: "happy",
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Sarapan porsi wajar tanpa ribet",
            completed: true,
            photoEmoji: "🥪",
            caption: "Roti gandum panggang + telur ceplok + kopi item",
            uploadedAt: "2026-11-27T07:45:00+07:00",
          },
          siang: {
            slot: "siang",
            title: "Siang • Balanced & Move",
            subtitle: "Makan siang seimbang / bukti gerak",
            completed: true,
            photoEmoji: "🍛",
            caption: "Warteg 15rb: nasi setengah, sayur asem, tempe orek",
            uploadedAt: "2026-11-27T12:30:00+07:00",
          },
          malam: {
            slot: "malam",
            title: "Malam • Mindful Closing",
            subtitle: "Makan malam ringan + tag mood",
            completed: true,
            photoEmoji: "🥗",
            caption: "Gado-gado bumbu dipisah + jalan sore 4.500 langkah",
            uploadedAt: "2026-11-27T19:15:00+07:00",
          },
        },
      },
      {
        dayNumber: 2,
        date: "2026-11-28",
        status: "active",
        unlockedAt: "2026-11-28T06:00:00+07:00",
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Roti, bubur, atau nasi uduk porsi wajar — sah!",
            completed: true,
            photoEmoji: "🍳",
            caption: "Bubur ayam setengah porsi tanpa kerupuk berlebih",
            uploadedAt: "2026-11-28T08:10:00+07:00",
          },
          siang: {
            slot: "siang",
            title: "Siang • Balanced & Move",
            subtitle: "Makan siang seimbang atau bukti gerak (jalan/tangga)",
            completed: true,
            photoEmoji: "🥗",
            caption: "Nasi merah + ayam bakar + lalapan + naik tangga kantor",
            uploadedAt: "2026-11-28T12:42:00+07:00",
          },
          malam: {
            slot: "malam",
            title: "Malam • Mindful Closing",
            subtitle: "Makan malam ringan + 1 tag mood hari ini",
            completed: false,
          },
        },
      },
      {
        dayNumber: 3,
        date: "2026-11-29",
        status: "locked",
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Terbuka otomatis setelah Day 2 tuntas 3/3",
            completed: false,
          },
          siang: {
            slot: "siang",
            title: "Siang • Balanced & Move",
            subtitle: "Terbuka otomatis setelah Day 2 tuntas 3/3",
            completed: false,
          },
          malam: {
            slot: "malam",
            title: "Malam • Mindful Closing",
            subtitle: "Terbuka otomatis setelah Day 2 tuntas 3/3",
            completed: false,
          },
        },
      },
      {
        dayNumber: 4,
        date: "2026-11-30",
        status: "locked",
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Selesaikan Day 3 dulu ya",
            completed: false,
          },
          siang: {
            slot: "siang",
            title: "Siang • Balanced & Move",
            subtitle: "Selesaikan Day 3 dulu ya",
            completed: false,
          },
          malam: {
            slot: "malam",
            title: "Malam • Mindful Closing",
            subtitle: "Selesaikan Day 3 dulu ya",
            completed: false,
          },
        },
      },
    ],
    yukie: {
      selectedPersona: "bestie_suportif",
      whatsappConnected: true,
      isPaused: false,
      quietHoursEnabled: true,
      quietHoursStart: "22:00",
      quietHoursEnd: "06:30",
      directCameraLinkToken: "dy-cam-nadia-day2-malam",
      lastReminderSentAt: "2026-11-28T19:30:00+07:00",
    },
    sessions: [
      {
        id: "ses_lari_cfd",
        category: "lari",
        eventType: "cfd",
        title: "Lari Bareng (Sunday Morning CFD)",
        subtitle: "Car Free Day / Taman Kota • Pace Santai Pemula 3–5 KM • No Judge!",
        location: "Area Car Free Day / Taman Kota Terdekat",
        mapsQuery: "taman lari car free day terdekat",
        scheduleLabel: "Minggu, 06.15 WIB",
        paceOrLevel: "CFD • Pace Santai 8–9 min/km",
        participantCount: 0,
        maxParticipants: 25,
        isJoined: false,
        isClosed: false,
        hostName: "Admin Yukie",
        hostCity: "Sekitar Kamu",
        participants: [],
      },
    ],
    circleMessages: [
      {
        id: "pin_intro",
        senderName: "Admin Yukie 🛡️",
        senderEmoji: "🛡️",
        senderRole: "admin",
        isPinned: true,
        text: "👋 Selamat datang di Circle! Yuk kenalan dulu: kamu dari kota mana & lagi di hari ke-berapa program DietYuk?",
        timestamp: "PIN",
      },
      {
        id: "pin_sarapan",
        senderName: "Admin Yukie 🛡️",
        senderEmoji: "🛡️",
        senderRole: "admin",
        isPinned: true,
        text: "🍳 Spill menu sarapan kamu hari ini dong! Bebas — dari roti, bubur, sampai nasi uduk porsi wajar sah semua.",
        timestamp: "PIN",
      },
      {
        id: "pin_rules",
        senderName: "Admin Yukie 🛡️",
        senderEmoji: "🛡️",
        senderRole: "admin",
        isPinned: true,
        text: "📌 Aturan Circle: Boleh banget curhat kalau lagi gagal/khilaf makan, tapi DILARANG keras body-shaming ya. Kita saling dukung!",
        timestamp: "PIN",
      },
    ],
    activeOrder: null,
    strava: {
      connected: false,
      athleteName: "Nadia Putri",
      athleteHandle: "@nadiaputri.run",
      clubName: "DietYuk Bestie+ Run Club 🇮🇩",
      clubMembersCount: 184,
      weeklyTargetKm: 15,
      autoSyncToSiangMission: true,
      lastSyncedAt: null,
      activities: [
        {
          id: "stv_01",
          title: "Morning Easy Run • Taman Kota Terdekat",
          type: "Run",
          distanceKm: 4.2,
          durationMinutes: 28,
          paceLabel: "6:40 /km",
          steps: 5420,
          recordedAt: "2026-11-27T06:45:00+07:00",
          syncedToMission: true,
          kudosCount: 12,
        },
        {
          id: "stv_02",
          title: "Brisk Walk Sore • Sekitar Lokasimu",
          type: "Walk",
          distanceKm: 2.8,
          durationMinutes: 34,
          paceLabel: "12:08 /km",
          steps: 3710,
          recordedAt: "2026-11-26T18:10:00+07:00",
          syncedToMission: true,
          kudosCount: 8,
        },
      ],
    },
  };
}

export function createGuestDietYukState(options?: {
  onboardingCompleted?: boolean;
}): DietYukDatabase {
  const onboardingCompleted = options?.onboardingCompleted ?? false;
  const base = createInitialDietYukState({ onboardingCompleted });
  const today = new Date().toISOString().slice(0, 10);

  return {
    ...base,
    user: {
      id: "guest",
      name: "Tamu",
      fullName: "Mode Tamu",
      role: "user",
      city: "Sekitar Kamu",
      locationCoords: null,
      locationSource: "manual",
      whatsappNumber: "",
      goal: "turun_berat",
      activityRole: "pekerja_muda",
      planTier: "starter",
      billingCycle: null,
      subscriptionExpiresAt: null,
      onboardingCompleted,
      avatarEmoji: "👤",
      avatarUrl: null,
      createdAt: new Date().toISOString(),
      gender: "perempuan",
      activityLevel: "cukup_aktif",
      allergies: [],
      dietType: "tidak_ada",
      dailyCalorieTarget: 1600,
      weightHistory: [],
    },
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      freezeAvailablePerWeek: 1,
      freezeUsedThisWeek: 0,
      weeklyCollageReady: false,
    },
    days: [
      {
        dayNumber: 1,
        date: today,
        status: "active",
        unlockedAt: new Date().toISOString(),
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Sarapan porsi wajar tanpa ribet",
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
      },
      {
        dayNumber: 2,
        date: today,
        status: "locked",
        missions: {
          pagi: {
            slot: "pagi",
            title: "Pagi • Fuel Up",
            subtitle: "Terbuka otomatis setelah Day 1 tuntas 3/3",
            completed: false,
          },
          siang: {
            slot: "siang",
            title: "Siang • Balanced & Move",
            subtitle: "Terbuka otomatis setelah Day 1 tuntas 3/3",
            completed: false,
          },
          malam: {
            slot: "malam",
            title: "Malam • Mindful Closing",
            subtitle: "Terbuka otomatis setelah Day 1 tuntas 3/3",
            completed: false,
          },
        },
      },
    ],
    yukie: {
      ...base.yukie,
      whatsappConnected: false,
      directCameraLinkToken: "dy-cam-guest",
      lastReminderSentAt: null,
    },
    activeOrder: null,
    strava: {
      ...base.strava,
      connected: false,
      athleteName: "Tamu",
      athleteHandle: "@guest",
      lastSyncedAt: null,
      activities: [],
    },
  };
}
