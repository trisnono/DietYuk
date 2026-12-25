import type { MissionSlot } from "@/types/dietyuk";

export interface FoodCalorieItem {
  keywords: string[];
  label: string;
  calories: number;
}

/**
 * Database referensi kalori makanan & minuman populer Indonesia (per porsi standar).
 */
export const INDONESIAN_FOOD_CALORIES: FoodCalorieItem[] = [
  { keywords: ["nasi putih", "nasi"], label: "Nasi putih (1 centong)", calories: 175 },
  {
    keywords: ["nasi setengah", "setengah porsi", "1/2 nasi", "separuh"],
    label: "Nasi putih (1/2 porsi)",
    calories: 100,
  },
  { keywords: ["nasi merah"], label: "Nasi merah (1 centong)", calories: 145 },
  { keywords: ["warteg"], label: "Paket Warteg seimbang", calories: 420 },
  {
    keywords: ["dada ayam", "ayam panggang", "ayam bakar", "ayam suwir"],
    label: "Dada ayam panggang/bakar",
    calories: 195,
  },
  { keywords: ["ayam goreng", "fried chicken"], label: "Ayam goreng", calories: 290 },
  {
    keywords: ["telur rebus", "telur ceplok", "telur dadar", "telur"],
    label: "Telur (1 butir)",
    calories: 95,
  },
  { keywords: ["tempe", "tahu"], label: "Tempe / Tahu", calories: 110 },
  { keywords: ["ikan", "salmon", "dori", "lele", "tuna"], label: "Ikan / Seafood", calories: 210 },
  { keywords: ["bubur ayam"], label: "Bubur ayam", calories: 320 },
  {
    keywords: ["gado-gado", "gado gado", "pecel", "ketoprak"],
    label: "Gado-gado / Pecel",
    calories: 350,
  },
  { keywords: ["soto"], label: "Soto ayam", calories: 310 },
  { keywords: ["bakso"], label: "Bakso kuah", calories: 360 },
  {
    keywords: ["mie instan", "indomie", "ramen", "mie ayam"],
    label: "Mie instan / Mie ayam",
    calories: 390,
  },
  { keywords: ["nasi goreng"], label: "Nasi goreng", calories: 520 },
  { keywords: ["oatmeal", "oat", "rolled oat"], label: "Oatmeal", calories: 220 },
  {
    keywords: ["roti gandum", "roti tawar", "roti"],
    label: "Roti gandum (2 lembar)",
    calories: 160,
  },
  {
    keywords: ["sayur", "bayam", "kangkung", "brokoli", "salad", "lalapan", "buncis"],
    label: "Sayuran / Salad",
    calories: 65,
  },
  { keywords: ["sup", "sop"], label: "Sup bening", calories: 180 },
  {
    keywords: ["gorengan", "bakwan", "tahu isi", "pisang goreng", "tempe mendoan"],
    label: "Gorengan",
    calories: 140,
  },
  {
    keywords: ["kopi susu", "gula aren", "latte", "boba"],
    label: "Kopi susu kekinian",
    calories: 260,
  },
  {
    keywords: ["kopi hitam", "americano", "cold brew"],
    label: "Kopi hitam / Americano",
    calories: 15,
  },
  { keywords: ["pisang", "apel", "pepaya", "semangka", "buah"], label: "Buah segar", calories: 85 },
  { keywords: ["yogurt", "yoghurt"], label: "Greek yogurt", calories: 110 },
  { keywords: ["susu"], label: "Susu rendah lemak", calories: 120 },
];

export const SLOT_DEFAULT_CALORIES: Record<MissionSlot, number> = {
  pagi: 320,
  siang: 480,
  malam: 350,
};

export interface CalorieEstimateResult {
  calories: number;
  matchedItems: string[];
}

/**
 * Mengestimasi kalori dari deskripsi makanan Indonesia.
 * Menghindari double-counting jika kata lebih spesifik (mis. "nasi merah") sudah cocok.
 */
export function estimateIndonesianFoodCalories(
  text: string,
  fallbackSlot?: MissionSlot,
): CalorieEstimateResult {
  const q = text.toLowerCase().trim();
  if (!q) {
    return {
      calories: fallbackSlot ? SLOT_DEFAULT_CALORIES[fallbackSlot] : 350,
      matchedItems: [],
    };
  }

  let total = 0;
  const matched: string[] = [];

  const hasHalfRice =
    q.includes("nasi setengah") ||
    q.includes("setengah porsi") ||
    q.includes("1/2 nasi") ||
    q.includes("separuh");
  const hasRedRice = q.includes("nasi merah");
  const hasFriedChicken = q.includes("ayam goreng");
  const hasWarteg = q.includes("warteg");
  const hasKopiSusu = q.includes("kopi susu") || q.includes("gula aren") || q.includes("latte");

  for (const item of INDONESIAN_FOOD_CALORIES) {
    // Hindari tumpang tindih spesifik vs umum
    if (item.label.startsWith("Nasi putih (1 centong)") && (hasHalfRice || hasRedRice || hasWarteg))
      continue;
    if (item.label === "Paket Warteg seimbang" && (hasHalfRice || hasFriedChicken)) {
      // Tetap hitung warteg sebagai base jika tidak ada detail lauk lain, atau lewati jika dirinci
    }
    if (item.label === "Kopi hitam / Americano" && hasKopiSusu) continue;

    if (item.keywords.some((kw) => q.includes(kw))) {
      total += item.calories;
      matched.push(item.label);
    }
  }

  if (total === 0) {
    return {
      calories: fallbackSlot ? SLOT_DEFAULT_CALORIES[fallbackSlot] : 350,
      matchedItems: [],
    };
  }

  // Batas wajar per satu kali makan (100 - 1800 kkal)
  const clamped = Math.max(60, Math.min(1800, Math.round(total)));
  return { calories: clamped, matchedItems: matched };
}
