import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronRight,
  Clock,
  Flame,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Utensils,
  X,
} from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { IntermittentFastingTimer } from "@/components/dashboard/IntermittentFastingTimer";
import type { DietType } from "@/types/dietyuk";

interface MealOption {
  id: string;
  name: string;
  calories: number;
  time: string;
  desc: string;
  ingredients: string[];
  dietTags: DietType[];
  allergens: string[];
}

const ALL_DIET_TAGS: DietType[] = [
  "tidak_ada",
  "intermittent_fasting",
  "lainnya",
  "low_carb",
  "keto",
  "vegetarian",
  "vegan",
];

const MEAL_POOL: Record<"breakfast" | "lunch" | "dinner", MealOption[]> = {
  breakfast: [
    {
      id: "b-oat-chia",
      name: "Oatmeal Buah Segar & Chia Seed",
      calories: 320,
      time: "10 menit",
      desc: "Kaya serat dan protein pembuka metabolisme pagi.",
      ingredients: ["4 sdm rolled oat", "1 sdt chia seed", "Potongan pisang / apel", "1 sdm madu"],
      dietTags: ["tidak_ada", "intermittent_fasting", "vegetarian", "vegan", "lainnya"],
      allergens: ["gluten"],
    },
    {
      id: "b-telur-gandum",
      name: "Telur Rebus & Roti Gandum Panggang",
      calories: 310,
      time: "10 menit",
      desc: "Protein tinggi untuk kenyang lebih lama hingga siang.",
      ingredients: ["2 butir telur rebus", "2 lembar roti gandum", "Irisan tomat & timun"],
      dietTags: ["tidak_ada", "intermittent_fasting", "vegetarian", "lainnya"],
      allergens: ["telur", "gluten"],
    },
    {
      id: "b-alpukat-telur",
      name: "Alpukat Panggang & Telur Orak-Arik",
      calories: 360,
      time: "10 menit",
      desc: "Tinggi lemak sehat dan sangat rendah karbohidrat.",
      ingredients: ["1/2 buah alpukat", "2 butir telur", "Lada hitam & garam laut"],
      dietTags: ["tidak_ada", "keto", "low_carb", "intermittent_fasting", "vegetarian", "lainnya"],
      allergens: ["telur"],
    },
    {
      id: "b-smoothie-kedelai",
      name: "Smoothie Pisang Bayam & Susu Kedelai",
      calories: 280,
      time: "5 menit",
      desc: "Ringan, bebas susu sapi, dan kaya mikronutrisi.",
      ingredients: [
        "1 buah pisang",
        "1 genggam bayam",
        "250ml susu kedelai tanpa gula",
        "1 sdt chia seed",
      ],
      dietTags: ["tidak_ada", "vegetarian", "vegan", "intermittent_fasting", "lainnya"],
      allergens: ["kedelai"],
    },
    {
      id: "b-tahu-tumis",
      name: "Tahu Putih Orak-Arik & Buncis Bawang Putih",
      calories: 290,
      time: "12 menit",
      desc: "Menu rendah karbo berbasis nabati tanpa telur dan susu.",
      ingredients: ["150g tahu putih", "100g buncis", "1 sdt olive oil", "Bawang putih & kunyit"],
      dietTags: ["tidak_ada", "vegetarian", "vegan", "keto", "low_carb", "lainnya"],
      allergens: ["kedelai"],
    },
  ],
  lunch: [
    {
      id: "l-ayam-madu",
      name: "Dada Ayam Bakar Madu + Salad Bayam",
      calories: 520,
      time: "25 menit",
      desc: "Asupan protein tinggi tanpa minyak berlebih.",
      ingredients: [
        "150g dada ayam fillet",
        "1 mangkuk bayam & selada",
        "1/2 porsi nasi merah",
        "1 sdm olive oil",
      ],
      dietTags: ["tidak_ada", "intermittent_fasting", "low_carb", "lainnya"],
      allergens: ["ayam"],
    },
    {
      id: "l-ikan-kentang",
      name: "Ikan Panggang + Kentang Rebus & Brokoli",
      calories: 510,
      time: "25 menit",
      desc: "Kaya omega-3 dan karbohidrat kompleks yang stabil.",
      ingredients: [
        "150g ikan dori/salmon",
        "1 kentang rebus",
        "1 mangkuk brokoli kukus",
        "Lemon & lada",
      ],
      dietTags: ["tidak_ada", "intermittent_fasting", "low_carb", "lainnya"],
      allergens: ["ikan", "seafood"],
    },
    {
      id: "l-pecel-tempe",
      name: "Pecel Sayur Segar + Tahu & Tempe Kukus",
      calories: 460,
      time: "15 menit",
      desc: "Serat lengkap khas Indonesia dengan protein nabati.",
      ingredients: [
        "Kangkung, bayam, tauge rebus",
        "100g tempe & tahu kukus",
        "2 sdm bumbu kacang encer",
      ],
      dietTags: ["tidak_ada", "vegetarian", "vegan", "intermittent_fasting", "lainnya"],
      allergens: ["kacang", "kedelai"],
    },
    {
      id: "l-keto-ayam",
      name: "Ayam Panggang Mentega + Tumis Brokoli Alpukat",
      calories: 540,
      time: "20 menit",
      desc: "Formulasi rendah karbo & tinggi lemak baik untuk keto.",
      ingredients: ["150g paha/dada ayam", "1 mangkuk brokoli", "1/2 alpukat", "1 sdm olive oil"],
      dietTags: ["keto", "low_carb", "intermittent_fasting", "tidak_ada"],
      allergens: ["ayam"],
    },
    {
      id: "l-jamur-quinoa",
      name: "Tumis Jamur Tiram + Nasi Merah & Edamame",
      calories: 440,
      time: "20 menit",
      desc: "Alternatif nabati bebas daging, bebas kacang tanah, dan tinggi serat.",
      ingredients: [
        "150g jamur tiram",
        "1/2 porsi nasi merah",
        "80g edamame",
        "Bawang putih & saus tiram jamur",
      ],
      dietTags: ["tidak_ada", "vegetarian", "vegan", "low_carb", "lainnya"],
      allergens: ["kedelai"],
    },
  ],
  dinner: [
    {
      id: "d-sup-ikan",
      name: "Sup Ikan Dori Bening + Sayuran",
      calories: 360,
      time: "15 menit",
      desc: "Ringan untuk lambung, mencegah penumpukan lemak malam.",
      ingredients: [
        "120g ikan dori",
        "Wortel, buncis, brokoli",
        "Bawang putih, jahe, merica",
        "Kaldu bening",
      ],
      dietTags: ["tidak_ada", "keto", "low_carb", "intermittent_fasting", "lainnya"],
      allergens: ["ikan", "seafood"],
    },
    {
      id: "d-tempe-buncis",
      name: "Tumis Buncis Jagung Manis + Tempe Orek Sehat",
      calories: 350,
      time: "15 menit",
      desc: "Menu malam nabati yang mengenyangkan dan ramah pencernaan.",
      ingredients: [
        "120g tempe",
        "Wortel, buncis, jagung manis",
        "1 sdt minyak kelapa",
        "Bawang putih",
      ],
      dietTags: ["tidak_ada", "vegetarian", "vegan", "intermittent_fasting", "lainnya"],
      allergens: ["kedelai"],
    },
    {
      id: "d-sup-ayam-sayur",
      name: "Sup Ayam Bening + Wortel & Kembang Kol",
      calories: 340,
      time: "15 menit",
      desc: "Hangat, tinggi protein, dan rendah karbohidrat di malam hari.",
      ingredients: ["120g dada ayam suwir", "Kembang kol & wortel", "Seledri & bawang putih"],
      dietTags: ["tidak_ada", "keto", "low_carb", "intermittent_fasting", "lainnya"],
      allergens: ["ayam"],
    },
    {
      id: "d-salad-alpukat",
      name: "Salad Sayur Hijau + Alpukat & Biji Labu",
      calories: 310,
      time: "10 menit",
      desc: "Bebas kedelai, bebas telur, ringan dan tinggi serat.",
      ingredients: [
        "Selada, timun, tomat ceri",
        "1/2 buah alpukat",
        "1 sdm biji labu / chia",
        "Perasan lemon & olive oil",
      ],
      dietTags: ALL_DIET_TAGS,
      allergens: [],
    },
  ],
};

function isMealCompatible(
  meal: MealOption,
  dietType: DietType | undefined,
  allergies: string[],
): boolean {
  const normalizedAllergies = allergies.map((a) => a.toLowerCase().trim()).filter(Boolean);
  const hasAllergyConflict = normalizedAllergies.some(
    (al) =>
      meal.allergens.some((ma) => ma.includes(al) || al.includes(ma)) ||
      meal.name.toLowerCase().includes(al) ||
      meal.ingredients.some((ing) => ing.toLowerCase().includes(al)),
  );
  if (hasAllergyConflict) return false;

  if (!dietType || dietType === "tidak_ada" || dietType === "lainnya") return true;
  return meal.dietTags.includes(dietType);
}

function pickMealsForSlot(
  slot: "breakfast" | "lunch" | "dinner",
  dietType: DietType | undefined,
  allergies: string[],
): MealOption[] {
  const pool = MEAL_POOL[slot];
  const strict = pool.filter((m) => isMealCompatible(m, dietType, allergies));
  if (strict.length > 0) return strict;
  // Fallback: tetap hormati alergi meski dietType longgar
  const allergySafe = pool.filter((m) => isMealCompatible(m, "tidak_ada", allergies));
  return allergySafe.length > 0 ? allergySafe : pool;
}

// Daftar belanja terstruktur dengan tag alergen
export const GROCERY_CATEGORIES = [
  {
    category: "Sayuran & Buah Segar",
    items: [
      { id: "g1", name: "Alpukat Mentega (3 buah)", allergens: [] as string[] },
      { id: "g2", name: "Bayam Hijau & Kangkung Segar (2 ikat)", allergens: [] as string[] },
      { id: "g3", name: "Brokoli & Kembang Kol (500g)", allergens: [] as string[] },
      {
        id: "g4",
        name: "Pisang Cavendish & Apel Malang (1 sisir / 1 kg)",
        allergens: [] as string[],
      },
      { id: "g5", name: "Wortel & Buncis Muda (500g)", allergens: [] as string[] },
    ],
  },
  {
    category: "Sumber Protein Sehat",
    items: [
      {
        id: "g6",
        name: "Dada Ayam Fillet Tanpa Kulit (1 kg)",
        allergens: ["ayam"],
        hideForPlantBased: true,
      },
      {
        id: "g7",
        name: "Telur Ayam Kampung / Omega (1 tray)",
        allergens: ["telur"],
        hideForVegan: true,
      },
      {
        id: "g8",
        name: "Ikan Salmon / Tenggiri / Dori (500g)",
        allergens: ["ikan", "seafood"],
        hideForPlantBased: true,
      },
      { id: "g9", name: "Tempe Kedelai & Tahu Putih Organik", allergens: ["kedelai"] },
    ],
  },
  {
    category: "Karbohidrat Kompleks",
    items: [
      { id: "g10", name: "Rolled Oats Utuh (1 pack)", allergens: ["gluten"] },
      { id: "g11", name: "Beras Merah Organik (2 kg)", allergens: [] as string[] },
      { id: "g12", name: "Roti Gandum Utuh (Whole Wheat)", allergens: ["gluten"] },
      { id: "g13", name: "Ubi Cilembu / Kentang Rebus (1 kg)", allergens: [] as string[] },
    ],
  },
  {
    category: "Bumbu & Pelengkap Sehat",
    items: [
      { id: "g14", name: "Extra Virgin Olive Oil (250ml)", allergens: [] as string[] },
      { id: "g15", name: "Chia Seeds & Biji Labu", allergens: [] as string[] },
      { id: "g16", name: "Madu Murni Alami", allergens: [] as string[], hideForVegan: true },
      { id: "g17", name: "Bawang Putih, Jahe, Lada Hitam", allergens: [] as string[] },
    ],
  },
];

// Export kompatibilitas untuk referensi eksternal bila ada
export const RECIPE_DAYS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const breakfast = MEAL_POOL.breakfast[i % MEAL_POOL.breakfast.length]!;
  const lunch = MEAL_POOL.lunch[i % MEAL_POOL.lunch.length]!;
  const dinner = MEAL_POOL.dinner[i % MEAL_POOL.dinner.length]!;
  return {
    day,
    title: `Hari ${day}`,
    calories: breakfast.calories + lunch.calories + dinner.calories,
    breakfast,
    lunch,
    dinner,
    tips: "Minum minimal 500ml air putih sebelum makan siang untuk membantu metabolisme.",
  };
});

interface ResepTabProps {
  onSelectDayAction?: (day: number) => void;
}

export function ResepTab({ onSelectDayAction }: ResepTabProps) {
  const { db } = useDietYuk();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [mealSwaps, setMealSwaps] = useState<Record<string, number>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("dietyuk_meal_swaps");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [checkedGroceries, setCheckedGroceries] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("dietyuk_groceries");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const userDiet = db.user.dietType ?? "tidak_ada";
  const userAllergies = db.user.allergies ?? [];
  const targetCalories = db.user.dailyCalorieTarget ?? 1600;

  const breakfastOptions = useMemo(
    () => pickMealsForSlot("breakfast", userDiet, userAllergies),
    [userDiet, userAllergies],
  );
  const lunchOptions = useMemo(
    () => pickMealsForSlot("lunch", userDiet, userAllergies),
    [userDiet, userAllergies],
  );
  const dinnerOptions = useMemo(
    () => pickMealsForSlot("dinner", userDiet, userAllergies),
    [userDiet, userAllergies],
  );

  const personalizedDays = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => {
      const day = i + 1;
      const bOffset = mealSwaps[`${day}-breakfast`] ?? 0;
      const lOffset = mealSwaps[`${day}-lunch`] ?? 0;
      const dOffset = mealSwaps[`${day}-dinner`] ?? 0;

      const breakfast = breakfastOptions[(i + bOffset) % breakfastOptions.length]!;
      const lunch = lunchOptions[(i + lOffset) % lunchOptions.length]!;
      const dinner = dinnerOptions[(i + dOffset) % dinnerOptions.length]!;

      return {
        day,
        title: `Hari ${day}`,
        calories: breakfast.calories + lunch.calories + dinner.calories,
        breakfast,
        lunch,
        dinner,
        tips:
          userDiet === "intermittent_fasting"
            ? "Pastikan asupan nutrisi padat protein & serat saat jendela makan terbuka agar tidak lemas."
            : "Minum minimal 500ml air putih sebelum makan siang untuk membantu metabolisme.",
      };
    });
  }, [breakfastOptions, lunchOptions, dinnerOptions, mealSwaps, userDiet]);

  const filteredGroceries = useMemo(() => {
    const normAllergies = userAllergies.map((a) => a.toLowerCase().trim());
    return GROCERY_CATEGORIES.map((cat) => ({
      category: cat.category,
      items: cat.items.filter((item) => {
        if (userDiet === "vegan" && (item.hideForVegan || item.hideForPlantBased)) return false;
        if (userDiet === "vegetarian" && item.hideForPlantBased) return false;
        return !normAllergies.some((al) =>
          item.allergens.some((ia) => ia.includes(al) || al.includes(ia)),
        );
      }),
    })).filter((cat) => cat.items.length > 0);
  }, [userAllergies, userDiet]);

  const handleSwapMeal = (day: number, slot: "breakfast" | "lunch" | "dinner") => {
    const key = `${day}-${slot}`;
    setMealSwaps((prev) => {
      const next = { ...prev, [key]: (prev[key] ?? 0) + 1 };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("dietyuk_meal_swaps", JSON.stringify(next));
        } catch {
          // noop
        }
      }
      return next;
    });
  };

  const toggleGrocery = (id: string) => {
    setCheckedGroceries((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("dietyuk_groceries", JSON.stringify(next));
        } catch {
          // noop
        }
      }
      return next;
    });
  };

  const activeRecipe = selectedDay ? personalizedDays.find((r) => r.day === selectedDay) : null;

  return (
    <div className="space-y-5 pb-8 animate-in fade-in duration-300">
      {/* Top Bar Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] font-display">
            NUTRISI DIET
          </h1>
          <p className="text-xs text-neutral-500 font-medium">
            Menu asupan seimbang untuk mendukung hasil latihan & penurunan berat badan
          </p>
        </div>
      </div>

      {/* Personalization Filter Strip */}
      <div className="rounded-2xl bg-white border border-[#EBEBEB] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-[#1A1A1A] flex items-center gap-1">
            <Utensils className="w-3.5 h-3.5 text-emerald-600" />
            Filter Aktif:
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
            {userDiet === "tidak_ada" ? "Diet Seimbang" : userDiet.replace("_", " ").toUpperCase()}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold border border-amber-200">
            Target {targetCalories} kkal
          </span>
          {userAllergies.length > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold border border-rose-200">
              Bebas: {userAllergies.join(", ")}
            </span>
          )}
        </div>
        <Link to="/profile" className="text-[11px] font-bold text-emerald-700 hover:underline">
          Ubah Preferensi &rarr;
        </Link>
      </div>

      {/* Intermittent Fasting Timer */}
      <IntermittentFastingTimer highlighted={userDiet === "intermittent_fasting"} />

      {/* Hero Banner: Program Nutrisi Pendukung Olahraga */}
      <div className="relative overflow-hidden rounded-3xl bg-[#FEE482] p-5 sm:p-6 shadow-sm border border-amber-200/60">
        <div className="relative z-10 max-w-[62%] sm:max-w-[65%] space-y-2">
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-300/60 px-2 py-0.5 rounded-md">
            Pendamping Olahraga
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F] leading-tight font-display">
            Nutrisi Defisit Kalori 30 Hari
          </h2>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Asupan protein & serat seimbang agar tubuh bertenaga saat workout tanpa timbunan lemak.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowShoppingList(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-xs font-bold text-[#1A1A1A] shadow-sm hover:bg-neutral-50 active:scale-95 transition"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#1A1A1A]" />
              <span>Daftar Belanja Sehat</span>
              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            </button>
          </div>
        </div>

        {/* Decorative Food Elements / Visual */}
        <div className="absolute right-0 top-0 bottom-0 w-[42%] pointer-events-none flex items-center justify-end">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=450&q=80"
            alt="Healthy food platter"
            className="w-full h-full object-cover object-center rounded-l-full opacity-90 shadow-inner"
            onError={(e) => {
              // Fallback jika offline
              (e.target as HTMLElement).style.display = "none";
            }}
          />
        </div>
      </div>

      {/* Grid of 30 Days (3 columns matching screenshot) */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {personalizedDays.map((item) => (
          <button
            key={item.day}
            onClick={() => setSelectedDay(item.day)}
            className="h-20 sm:h-24 rounded-2xl bg-white border border-[#EBEBEB] hover:border-neutral-300 shadow-sm hover:shadow-md transition-all active:scale-95 flex flex-col items-center justify-center p-2 text-center group"
          >
            <span className="text-base sm:text-lg font-bold text-[#1A1A1A] group-hover:text-amber-700 transition-colors">
              {item.title}
            </span>
            <span className="text-[10px] text-neutral-400 mt-0.5">~{item.calories} kcal</span>
          </button>
        ))}
      </div>

      {/* Modal / Drawer: Detail Menu Harian */}
      {activeRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl border border-neutral-100 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <div>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-0.5 rounded-full">
                  Menu Diet Sehat
                </span>
                <h3 className="text-xl font-bold text-[#1A1A1A] mt-1">
                  Resep {activeRecipe.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDay(null)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500 hover:text-black transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Total Target Kalori */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-amber-50/70 border border-amber-100 text-xs">
              <span className="text-neutral-600 font-medium">Estimasi Energi Harian</span>
              <span className="font-bold text-amber-800 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-600" />
                {activeRecipe.calories} kkal
              </span>
            </div>

            {/* List Sarapan, Makan Siang, Makan Malam */}
            <div className="space-y-3">
              {/* Sarapan */}
              <div className="p-3.5 rounded-2xl bg-[#F9F9F9] border border-neutral-100 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Sarapan Pagi • {activeRecipe.breakfast.calories} kkal
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSwapMeal(activeRecipe.day, "breakfast")}
                      className="text-[10px] font-bold text-emerald-700 hover:bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 inline-flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      Ganti Menu
                    </button>
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {activeRecipe.breakfast.time}
                    </span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">
                  {activeRecipe.breakfast.name}
                </h4>
                <p className="text-xs text-neutral-500">{activeRecipe.breakfast.desc}</p>
                <div className="pt-1.5 flex flex-wrap gap-1">
                  {activeRecipe.breakfast.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white border border-neutral-200 px-2 py-0.5 rounded-md text-neutral-600"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Makan Siang */}
              <div className="p-3.5 rounded-2xl bg-[#F9F9F9] border border-neutral-100 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    Makan Siang • {activeRecipe.lunch.calories} kkal
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSwapMeal(activeRecipe.day, "lunch")}
                      className="text-[10px] font-bold text-blue-700 hover:bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 inline-flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      Ganti Menu
                    </button>
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {activeRecipe.lunch.time}
                    </span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">{activeRecipe.lunch.name}</h4>
                <p className="text-xs text-neutral-500">{activeRecipe.lunch.desc}</p>
                <div className="pt-1.5 flex flex-wrap gap-1">
                  {activeRecipe.lunch.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white border border-neutral-200 px-2 py-0.5 rounded-md text-neutral-600"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>

              {/* Makan Malam */}
              <div className="p-3.5 rounded-2xl bg-[#F9F9F9] border border-neutral-100 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                    Makan Malam • {activeRecipe.dinner.calories} kkal
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSwapMeal(activeRecipe.day, "dinner")}
                      className="text-[10px] font-bold text-purple-700 hover:bg-purple-50 px-2 py-0.5 rounded-md border border-purple-200 inline-flex items-center gap-1 transition"
                    >
                      <RefreshCw className="w-2.5 h-2.5" />
                      Ganti Menu
                    </button>
                    <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {activeRecipe.dinner.time}
                    </span>
                  </div>
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">{activeRecipe.dinner.name}</h4>
                <p className="text-xs text-neutral-500">{activeRecipe.dinner.desc}</p>
                <div className="pt-1.5 flex flex-wrap gap-1">
                  {activeRecipe.dinner.ingredients.map((ing, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white border border-neutral-200 px-2 py-0.5 rounded-md text-neutral-600"
                    >
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Tips Sehat */}
            <div className="p-3 rounded-2xl bg-blue-50/60 border border-blue-100 text-xs text-blue-900 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <p>{activeRecipe.tips}</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  setSelectedDay(null);
                  if (onSelectDayAction) onSelectDayAction(activeRecipe.day);
                }}
                className="w-full py-3 rounded-2xl bg-[#1A1A1A] hover:bg-black text-white text-sm font-bold shadow-md transition"
              >
                Mulai Menu Ini di Program
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Daftar Belanja */}
      {showShoppingList && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 sm:p-6 shadow-2xl border border-neutral-100 max-h-[85vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-amber-100 grid place-items-center text-amber-700">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#1A1A1A]">Daftar Belanja Mingguan</h3>
                  <p className="text-xs text-neutral-500">Centang bahan yang sudah kamu beli</p>
                </div>
              </div>
              <button
                onClick={() => setShowShoppingList(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500 hover:text-black transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              {filteredGroceries.map((cat, idx) => (
                <div key={idx} className="space-y-1.5">
                  <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                    {cat.category}
                  </h4>
                  <div className="space-y-1 bg-[#F9F9F9] rounded-2xl p-2.5 border border-neutral-100">
                    {cat.items.map((item) => {
                      const isChecked = Boolean(checkedGroceries[item.id]);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggleGrocery(item.id)}
                          className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-white transition"
                        >
                          <span
                            className={`text-xs ${
                              isChecked
                                ? "line-through text-neutral-400"
                                : "text-neutral-800 font-medium"
                            }`}
                          >
                            {item.name}
                          </span>
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                              isChecked
                                ? "bg-emerald-600 border-emerald-600 text-white"
                                : "border-neutral-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => setShowShoppingList(false)}
              className="w-full py-2.5 rounded-2xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-bold shadow-md transition"
            >
              Simpan & Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
