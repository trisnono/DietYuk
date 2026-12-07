import type { UserProfile, YukiePersonaId } from "@/types/dietyuk";

export interface ChatMessage {
  id: string;
  sender: "user" | "yukie";
  text: string;
  timestamp: string;
  suggestedAction?: {
    label: string;
    route: "/track" | "/circle" | "/bestie";
  };
}

export const SUGGESTED_QUESTIONS = [
  "🍱 Rekomendasi makan siang warteg < 500 kcal",
  "🍜 Boleh makan mie instan pas diet?",
  "🌙 Lapar jam 10 malam, makan apa yang aman?",
  "☕ Kopi susu kekinian kalorinya berapa?",
  "📉 Berat badanku lagi stuck (plateau), solusinya apa?",
  "🥗 Ide sarapan tinggi protein ramah anak kos",
  "🏃 Lagi mager tapi pengen bakar kalori, gimana caranya?",
];

export interface YukieChatContext {
  todayCalories?: number;
  completedCount?: number;
}

export function generateYukieAiReply(
  prompt: string,
  persona: YukiePersonaId,
  user: UserProfile,
  context?: YukieChatContext,
): { text: string; action?: ChatMessage["suggestedAction"] } {
  const q = prompt.toLowerCase();
  const userName = user.name || "Bestie";
  const calTarget = user.dailyCalorieTarget || 1600;
  const todayCal = context?.todayCalories ?? 0;
  const remainingCal = Math.max(0, calTarget - todayCal);
  const dietNote =
    user.dietType && user.dietType !== "tidak_ada"
      ? ` (pola diet ${user.dietType.replace("_", " ")})`
      : "";
  const allergyNote =
    user.allergies && user.allergies.length > 0
      ? ` Catatan: aku juga hindari bahan ${user.allergies.join(", ")} buatmu.`
      : "";

  // 1. Warteg / Makan Siang
  if (q.includes("warteg") || q.includes("makan siang") || q.includes("500 kcal") || q.includes("lunch")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Warteg itu surganya diet kalau otakmu nggak kalap, ${userName}! 💅 Pesennya: nasi 1/2 centong aja (stop lebay minta full), lauknya DADA AYAM atau TELUR BALADO (jangan ayam goreng tepung double tepung ya!), plus tumis kangkung/buncis. Hindari kuah gulai banjir minyak kelapa. Dijamin aman di bawah 420 kcal!`,
        action: { label: "Jepret Makan Siang Sekarang", route: "/track" },
      };
    } else if (persona === "kalem_mindful") {
      return {
        text: `Makan di warteg adalah pilihan bijak dan ramah kantong, ${userName} 🧘. Coba formula 1 Piring Seimbang: setengah piring untuk serat (sayur bening/tumisan hijau), seperempat karbohidrat kompleks (nasi porsi sedang), dan seperempat protein (tahu, tempe bacem, atau ikan bakar). Nikmati setiap suapan dengan perlahan agar tubuhmu mengenali sinyal kenyang alami.`,
        action: { label: "Catat ke Piring Siang", route: "/track" },
      };
    } else {
      return {
        text: `Bisa banget bestie! Warteg itu fleksibel banget lho 🤗 Rekomendasi piring sehatku: Nasi putih 1 centong (~150 kcal), Dada ayam suwir atau telur rebus/balado (~130 kcal), Tempe bacem/orek basah (~90 kcal), plus tumis bayam/kangkung (~45 kcal). Totalnya cuma sekitar 415 kcal, pas banget buat defisit kalori harianmu (~${calTarget} kcal/hari)! 🥑`,
        action: { label: "Jepret Makan Siang ke Piring Misi", route: "/track" },
      };
    }
  }

  // 2. Mie Instan / Mie
  if (q.includes("mie") || q.includes("indomie") || q.includes("ramen") || q.includes("bakmi")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Boleh makan mie instan? Boleh, asal tahu diri ya bestie! 💅 Jangan mie dobel nasi pake telur ceplok minyak banjir. Triknya: rebus mie lalu BUANG air rebusan pertamanya, bumbunya pake 1/2 sachet aja biar pipimu nggak bengkak nampung natrium garam, terus WAJIB masukin sawi/kol segenggam plus telur rebus. Biar nggak laper lagi 1 jam kemudian!`,
      };
    } else if (persona === "kalem_mindful") {
      return {
        text: `Tidak ada makanan yang perlu dimusuhi secara ekstrem, ${userName} 🧘. Jika kamu ingin makan mie instan, imbangi dengan penuh kesadaran: gunakan setengah bumbu garam untuk menjaga tekanan darah dan hidrasi, serta tambahkan protein (seperti telur rebus) dan sayuran segar agar nutrisinya seimbang.`,
      };
    } else {
      return {
        text: `Boleh banget kok bestie! Diet itu bukan menyiksa diri 🤗 Supaya tetap aman di defisit kalori: rebus mie dan tiriskan airnya, pakai 1/2 takaran bumbu, lalu tambahkan 1 butir telur rebus/orak-arik dan banyak sayuran sawi. Kalorinya terkontrol sekitar 380 kcal dan proteinnya tetap terjaga! 🍜`,
      };
    }
  }

  // 3. Lapar Malam Hari / Jam 10 Malam
  if (q.includes("lapar") || q.includes("malam") || q.includes("10 malam") || q.includes("begadang")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Tahan jarimu dari aplikasi ojol jam segini! 💅 Seringnya itu bukan laper, tapi bosen atau dehidrasi. Minum segelas air hangat dulu 300ml. Kalau perutmu masih konser 15 menit lagi, ambil 1 butir telur rebus atau apel potong. Jangan buka martabak manis ya, kecuali kamu mau cardio 2 jam besok subuh! 😼`,
      };
    } else if (persona === "kalem_mindful") {
      return {
        text: `Dengarkan sinyal tubuhmu dengan lembut, ${userName} 🧘. Coba minum segelas teh chamomile hangat atau air putih terlebih dahulu. Bila tubuhmu benar-benar membutuhkan energi sebelum tidur, pilih camilan ringan seperti pisang kecil, segelas susu kedelai hangat tanpa gula, atau segenggam almond yang menenangkan saraf tidur.`,
      };
    } else {
      return {
        text: `Sering banget nih kejadian bestie! 🤗 Pertama, minum 1 gelas air putih dulu ya, kadang otak kita salah mengira rasa haus sebagai lapar. Kalau masih lapar, ini opsi aman < 120 kcal: 1 buah apel potong, 1 butir telur rebus, atau greek yogurt tawar. Bikin kenyang tanpa bikin lambung kaget pas tidur! 🌙`,
      };
    }
  }

  // 4. Kopi Susu
  if (q.includes("kopi") || q.includes("kopi susu") || q.includes("starbucks") || q.includes("kafe")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Kopi susu gula aren seliter itu jebakan batman, sayang! 💅 Satu gelasnya bisa tembus 280–350 kcal, setara makan seporsi mie ayam! Kalau mau dietmu nggak sia-sia, pesennya: Americano / Cold Brew (cuma 5 kcal), atau kalau nggak kuat pahit minta Cafe Latte LESS SUGAR 25% pakai oatmilk/lowfat. Simpel kan?`,
      };
    } else if (persona === "kalem_mindful") {
      return {
        text: `Kopi bisa menjadi pendamping fokus dan peningkat metabolisme alami 🧘. Kunci utamanya adalah membatasi pemanis tambahan seperti sirup kental dan krimer kental manis. Menikmati Americano atau kopi tubruk hitam tanpa gula membantu kamu merasakan aroma kopi asli sekaligus menjaga kadar gula darah tetap stabil.`,
      };
    } else {
      return {
        text: `Kopi susu kekinian rata-rata mengandung 250–320 kcal karena krimer dan sirup gulanya bestie ☕. Trik hemat kalori saat nongkrong: minta 'less sugar 25%' atau pilih Americano dingin dengan sedikit susu segar. Hemat 200 kalori berharga buat jatah makan malammu! ✨`,
      };
    }
  }

  // 5. Berat Badan Stuck / Plateau
  if (q.includes("stuck") || q.includes("plateau") || q.includes("mandek") || q.includes("turun lagi")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Santai, jangan drama mau banting timbangan! 💅 Tubuhmu lagi adaptasi menahan air (water retention), bukan berarti usahamu gagal. Cek 3 hal ini: 1) Cemilan 'icip-icip' kecilmu kecatat nggak? 2) Tidurmu kurang dari 7 jam? 3) Kamu minum air cukup? Jangan nyerah sekarang, justru 1 minggu lagi beratmu bakal drop sekaligus kalau kamu konsisten! 🔥`,
      };
    } else if (persona === "kalem_mindful") {
      return {
        text: `Fase plateau adalah respons biologis alami saat tubuh sedang menyesuaikan komposisi massa otot dan cairan, ${userName} 🧘. Jangan menilai kemajuanmu hanya dari angka timbangan. Perhatikan apakah lingkar pinggangmu mengecil, energimu meningkat, dan napasmu lebih lega. Tetaplah sabar dan hargai proses tubuhmu.`,
      };
    } else {
      return {
        text: `Wajar banget kok bestie! Hampir semua orang ngalamin fase ini di minggu ke-2 atau ke-3 🤗 Solusi jitunya: 1. Ukur lingkar pinggang (seringkali fat loss jalan terus walau timbangan diam), 2. Coba ganti variasi latihan kardio di tab Latihan, 3. Pastikan tidur nyenyak 7-8 jam biar hormon kortisol turun. Kamu pasti bisa lewatin fase ini! 💪`,
        action: { label: "Cari Rekan Lari di Circle", route: "/circle" },
      };
    }
  }

  // 6. Ide Sarapan Anak Kos
  if (q.includes("sarapan") || q.includes("anak kos") || q.includes("pagi") || q.includes("budget")) {
    return {
      text: `Ini menu andalan sarapan super cepat ramah dompet anak kos, ${userName}:
1. **Oatmeal Susu + Pisang** (~240 kcal): Cukup seduh oat instan 4 sdm dengan air panas/susu UHT kecil + 1 buah pisang.
2. **Telur Ceplok Air/Rebus + Roti Gandum** (~210 kcal): Cepat, tinggi protein 12g, bikin kenyang tahan sampai siang!
3. **Tahu Kukus Sambal Kecap** (~160 kcal): Sumber protein nabati murah meriah.
Pilih salah satu lalu foto buat setor misi Pagi yuk! 🌤️`,
      action: { label: "Setor Foto Sarapan (Misi Pagi)", route: "/track" },
    };
  }

  // 7. Mager Bakar Kalori
  if (q.includes("mager") || q.includes("malas") || q.includes("olahraga") || q.includes("capek")) {
    if (persona === "sassy_jujur") {
      return {
        text: `Mager itu manusiawi, tapi kalau dibiarin terus ya lemaknya ikutan mager pergi! 💅 Nggak perlu lari marathon kok. Cukup bangkit dari kasur, pasang lagu jedag-jedug favoritmu, jalan bolak-balik kosan 10 menit atau naik-turun tangga 4x. Kalori kebakar 80-100 kcal tanpa perlu ganti baju olahraga. Gerak sekarang, no excuses! 🏃`,
        action: { label: "Mabar Lari Bareng di Circle", route: "/circle" },
      };
    } else {
      return {
        text: `Nggak apa-apa kalau hari ini lagi low energy, ${userName} 🤗 Prinsipnya: *sesuatu yang kecil jauh lebih baik daripada tidak sama sekali*. Coba peregangan santai 7 menit sambil rebahan, atau jalan santai keliling sekitar rumah. Tubuhmu bakal berterima kasih karena tetap aktif! 💜`,
        action: { label: "Ikut Virtual Step Challenge", route: "/circle" },
      };
    }
  }

  const calSummary =
    todayCal > 0
      ? ` Hari ini kamu baru masuk ~${todayCal} kkal, masih ada sisa ~${remainingCal} kkal dari target ${calTarget} kkal.`
      : ` Target harianmu ${calTarget} kkal/hari${dietNote}.`;

  // General response
  if (persona === "sassy_jujur") {
    return {
      text: `Pertanyaan bagus, ${userName}! 💅${calSummary}${allergyNote} Utamakan makanan asli berprotein tinggi, kurangi minuman manis kosong, dan tetap setor 3 foto progres harianmu. Mau tanya menu apa lagi nih?`,
      action: { label: "Cek Progres Foto Hari Ini", route: "/track" },
    };
  } else if (persona === "kalem_mindful") {
    return {
      text: `Terima kasih sudah berkonsultasi, ${userName} 🧘.${calSummary}${allergyNote} Fokus pada porsi seimbang dan dengarkan sinyal kenyang tubuhmu dengan penuh kesadaran. Ada hal lain yang ingin kamu diskusikan seputar nutrisi?`,
    };
  } else {
    return {
      text: `Pertanyaan yang bagus banget bestie! 🤗${calSummary}${allergyNote} Perbanyak serat sayuran dan protein agar metabolisme tetap ngebut tanpa kelaparan. Yuk ceritain apa yang lagi pengen kamu makan hari ini 🥑✨`,
      action: { label: "Catat Piring Misi Hari Ini", route: "/track" },
    };
  }
}
