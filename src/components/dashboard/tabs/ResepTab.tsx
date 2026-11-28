import { useState } from "react";
import { Check, ChevronRight, ShoppingBag, Utensils, X, Sparkles, Clock, Flame } from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";

// 30-hari menu diet sehat khas Indonesia dengan porsi seimbang
export const RECIPE_DAYS = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  return {
    day,
    title: `Hari ${day}`,
    calories: 1450 + (day % 5) * 40,
    breakfast: {
      name: day % 2 === 1 ? "Oatmeal Buah Segar & Chia Seed" : "Telur Rebus & Roti Gandum Panggang",
      calories: 320,
      time: "10 menit",
      desc: "Kaya serat dan protein pembuka metabolisme pagi.",
      ingredients: ["4 sdm rolled oat / 2 lembar roti gandum", "1 sdt chia seed", "Potongan pisang / apel", "1 sdm madu"],
    },
    lunch: {
      name:
        day % 3 === 1
          ? "Dada Ayam Bakar Madu + Salad Bayam"
          : day % 3 === 2
          ? "Ikan Salmon Panggang + Kentang Rebus"
          : "Pecel Sayur Segar + Tahu & Tempe Kukus",
      calories: 550,
      time: "25 menit",
      desc: "Asupan protein tinggi tanpa minyak berlebih untuk menjaga rasa kenyang.",
      ingredients: ["150g dada ayam / salmon / tempe tahu", "1 mangkuk sayuran hijau rebus", "1 sdm olive oil / sambal kacang sehat", "Karbohidrat kompleks secukupnya"],
    },
    dinner: {
      name:
        day % 2 === 1
          ? "Sup Ikan Dori Bening + Sayuran"
          : "Tumis Buncis Jagung Manis + Tempe Orek Sehat",
      calories: 380,
      time: "15 menit",
      desc: "Ringan untuk lambung, menghindarkan penumpukan lemak malam hari.",
      ingredients: ["120g ikan dori / tempe", "Wortel, buncis, brokoli", "Bawang putih, jahe, merica", "Kuah kaldu bening tanpa MSG"],
    },
    tips: "Minum minimal 500ml air putih sebelum makan siang untuk membantu metabolisme.",
  };
});

// Daftar belanja terstruktur
export const GROCERY_CATEGORIES = [
  {
    category: "Sayuran & Buah Segar",
    items: [
      { id: "g1", name: "Alpukat Mentega (3 buah)" },
      { id: "g2", name: "Bayam Hijau & Kangkung Segar (2 ikat)" },
      { id: "g3", name: "Brokoli & Kembang Kol (500g)" },
      { id: "g4", name: "Pisang Cavendish & Apel Malang (1 sisir / 1 kg)" },
      { id: "g5", name: "Wortel & Buncis Muda (500g)" },
    ],
  },
  {
    category: "Sumber Protein Sehat",
    items: [
      { id: "g6", name: "Dada Ayam Fillet Tanpa Kulit (1 kg)" },
      { id: "g7", name: "Telur Ayam Kampung / Omega (1 tray)" },
      { id: "g8", name: "Ikan Salmon / Tenggiri / Dori (500g)" },
      { id: "g9", name: "Tempe Kedelai & Tahu Putih Organik" },
    ],
  },
  {
    category: "Karbohidrat Kompleks",
    items: [
      { id: "g10", name: "Rolled Oats Utuh (1 pack)" },
      { id: "g11", name: "Beras Merah Organik (2 kg)" },
      { id: "g12", name: "Roti Gandum Utuh (Whole Wheat)" },
      { id: "g13", name: "Ubi Cilembu / Kentang Rebus (1 kg)" },
    ],
  },
  {
    category: "Bumbu & Pelengkap Sehat",
    items: [
      { id: "g14", name: "Extra Virgin Olive Oil (250ml)" },
      { id: "g15", name: "Chia Seeds & Kacang Almond Panggang" },
      { id: "g16", name: "Madu Murni Alami" },
      { id: "g17", name: "Bawang Putih, Jahe, Lada Hitam" },
    ],
  },
];

interface ResepTabProps {
  onSelectDayAction?: (day: number) => void;
}

export function ResepTab({ onSelectDayAction }: ResepTabProps) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [checkedGroceries, setCheckedGroceries] = useState<Record<string, boolean>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const saved = localStorage.getItem("dietyuk_groceries");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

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

  const activeRecipe = selectedDay ? RECIPE_DAYS.find((r) => r.day === selectedDay) : null;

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
        {RECIPE_DAYS.map((item) => (
          <button
            key={item.day}
            onClick={() => setSelectedDay(item.day)}
            className="h-20 sm:h-24 rounded-2xl bg-white border border-[#EBEBEB] hover:border-neutral-300 shadow-sm hover:shadow-md transition-all active:scale-95 flex flex-col items-center justify-center p-2 text-center group"
          >
            <span className="text-base sm:text-lg font-bold text-[#1A1A1A] group-hover:text-amber-700 transition-colors">
              {item.title}
            </span>
            <span className="text-[10px] text-neutral-400 mt-0.5">
              ~{item.calories} kcal
            </span>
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Sarapan Pagi
                  </span>
                  <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {activeRecipe.breakfast.time}
                  </span>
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                    Makan Siang
                  </span>
                  <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {activeRecipe.lunch.time}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">
                  {activeRecipe.lunch.name}
                </h4>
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
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                    Makan Malam
                  </span>
                  <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {activeRecipe.dinner.time}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#1A1A1A]">
                  {activeRecipe.dinner.name}
                </h4>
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
              {GROCERY_CATEGORIES.map((cat, idx) => (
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
