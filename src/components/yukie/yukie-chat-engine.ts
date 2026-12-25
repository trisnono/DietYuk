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
  const q = prompt.toLowerCase().trim();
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

  // 0. Sapaan / Pembuka Percakapan ("halo", "hallo", "hai", "mau tanya", "maubtanya", dll.)
  const cleanedQ = q.replace(/[!.,?]+$/g, "").trim();
  const isGreetingOrAskIntent =
    /^(h+a+l+o+|h+e+l+o+|h+a+i+|h+e+y+|h+i+|pagi|selamat pagi|siang|selamat siang|sore|selamat sore|malam|selamat malam|yukie|p|tes|test|permisi|apa kabar|lagi apa|mau tanya|maubtanya|tanya|tanya dong|boleh tanya|nanya|ask|min|kak|bro|sis)\b/.test(
      cleanedQ,
    ) ||
    (cleanedQ.length <= 28 &&
      (cleanedQ.includes("tanya") ||
        cleanedQ.includes("nanya") ||
        cleanedQ.includes("bingung") ||
        cleanedQ.includes("bantu")));

  if (isGreetingOrAskIntent) {
    if (persona === "sassy_jujur") {
      return {
        text: `Halo ${userName}! 💅 Ada yang bisa aku bantu hari ini? Sisa jatah kalorimu masih sekitar ${remainingCal} kkal dari target ${calTarget} kkal.\n\nMau tanya soal menu makan, cek kalori jajanan, atau latihan yang pas? Langsung ketik aja ya!`,
      };
    }
    if (persona === "kalem_mindful") {
      return {
        text: `Halo ${userName}, senang bisa ngobrol lagi 🌿 Hari ini kamu masih punya sisa sekitar ${remainingCal} kkal dari target ${calTarget} kkal.\n\nCeritakan aja apa yang lagi ingin kamu tanyakan—soal menu harian, porsi makan, atau olahraga ringan.`,
      };
    }
    return {
      text: `Halo ${userName}! 🤗 Aku siap bantu nih. Hari ini sisa jatah kalorimu masih sekitar ${remainingCal} kkal dari target ${calTarget} kkal.\n\nLagi kepikiran mau tanya apa? Misalnya ide makan siang/malam, cek kalori makanan favorit, atau tips olahraga biar cepat turun berat badan—langsung cerita aja ya!`,
    };
  }

  // 0b. Terima kasih / Penutup
  if (
    /^(makasih|terima kasih|thanks|thank you|oke|ok|siap|sip|mantap|noted)\b/.test(cleanedQ) &&
    cleanedQ.length <= 32
  ) {
    return {
      text:
        persona === "sassy_jujur"
          ? `Sama-sama, ${userName}! 💅 Jangan lupa dipraktekkin ya, bukan cuma dibaca doang. Kalau ada menu lain yang bikin ragu, langsung tanya lagi!`
          : `Sama-sama ${userName}! 🤗 Semangat terus jaga konsistensinya hari ini. Kalau nanti bingung mau makan apa, chat aku lagi aja ya!`,
    };
  }

  // 1. Warteg / Makan Siang
  if (
    q.includes("warteg") ||
    q.includes("makan siang") ||
    q.includes("500 kcal") ||
    q.includes("lunch")
  ) {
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
  if (
    q.includes("lapar") ||
    q.includes("malam") ||
    q.includes("10 malam") ||
    q.includes("begadang")
  ) {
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
  if (
    q.includes("kopi") ||
    q.includes("kopi susu") ||
    q.includes("starbucks") ||
    q.includes("kafe")
  ) {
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
  if (
    q.includes("stuck") ||
    q.includes("plateau") ||
    q.includes("mandek") ||
    q.includes("turun lagi")
  ) {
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
  if (
    q.includes("sarapan") ||
    q.includes("anak kos") ||
    q.includes("pagi") ||
    q.includes("budget")
  ) {
    return {
      text: `Ini menu andalan sarapan super cepat ramah dompet anak kos, ${userName}:
1. Oatmeal Susu + Pisang (~240 kcal): Cukup seduh oat instan 4 sdm dengan air panas/susu UHT kecil + 1 buah pisang.
2. Telur Ceplok Air/Rebus + Roti Gandum (~210 kcal): Cepat, tinggi protein 12g, bikin kenyang tahan sampai siang!
3. Tahu Kukus Sambal Kecap (~160 kcal): Sumber protein nabati murah meriah.
Pilih salah satu lalu foto buat setor misi Pagi yuk! 🌤️`,
      action: { label: "Setor Foto Sarapan (Misi Pagi)", route: "/track" },
    };
  }

  // 7. Mager Bakar Kalori
  if (
    q.includes("mager") ||
    q.includes("malas") ||
    q.includes("olahraga") ||
    q.includes("capek") ||
    q.includes("jalan") ||
    q.includes("lari") ||
    q.includes("kardio") ||
    q.includes("gym")
  ) {
    if (persona === "sassy_jujur") {
      return {
        text: `Mager itu manusiawi, tapi kalau dibiarin terus ya lemaknya ikutan mager pergi! 💅 Nggak perlu lari marathon kok. Cukup bangkit dari kasur, pasang lagu favoritmu, jalan bolak-balik kosan 10 menit atau naik-turun tangga 4x. Kalori kebakar 80-100 kcal tanpa perlu ganti baju olahraga. Gerak sekarang, no excuses! 🏃`,
        action: { label: "Mabar Lari Bareng di Circle", route: "/circle" },
      };
    } else {
      return {
        text: `Nggak apa-apa kalau hari ini lagi low energy, ${userName} 🤗 Prinsipnya: sesuatu yang kecil jauh lebih baik daripada tidak sama sekali. Coba jalan santai 15–20 menit (bakar ~80–120 kkal) atau pilih sesi latihan ringan di tab Program 30H. Tubuhmu bakal berterima kasih karena tetap aktif!`,
        action: { label: "Ikut Virtual Step Challenge", route: "/circle" },
      };
    }
  }

  // 8. Makan Malam / Dinner
  if (q.includes("makan malam") || q.includes("dinner") || q.includes("malem")) {
    return {
      text: `Untuk makan malam yang aman buat target ${calTarget} kkal/hari, pilih yang tinggi protein & rendah minyak ya ${userName} 🌙:
• Nasi 1/2 porsi + dada ayam bakar/rebus + lalapan (~350 kkal)
• Soto ayam tanpa santan + telur rebus + sedikit nasi (~380 kkal)
• Capcay kuah + tahu/tempe + telur (~320 kkal)

Lagi kepikiran pengen makan apa malam ini? Biar aku bantu hitungkan porsinya!`,
      action: { label: "Catat Makan Malam", route: "/track" },
    };
  }

  // 9. Cemilan / Gorengan / Makanan Berat Populer
  if (
    q.includes("cemil") ||
    q.includes("snack") ||
    q.includes("gorengan") ||
    q.includes("padang") ||
    q.includes("bakso") ||
    q.includes("seblak") ||
    q.includes("martabak") ||
    q.includes("ayam") ||
    q.includes("nasi") ||
    q.includes("kalori") ||
    q.includes("makan apa") ||
    q.includes("rekomendasi") ||
    q.includes("telur") ||
    q.includes("buah") ||
    q.includes("sayur")
  ) {
    return {
      text: `Biar tetap masuk ke sisa target kalorimu (~${remainingCal} kkal hari ini), ini trik aman buat makanan favorit di Indonesia ${userName} 🍽️:
• Nasi Padang: nasi 1/2 porsi, pilih ayam bakar/pop + sayur nangka/daun singkong, kurangi kuah gulai (~480 kkal).
• Bakso: pilih kuah bening, tambah sawi/toge, kurangi mie kuningnya (~350 kkal).
• Cemilan aman di bawah 150 kkal: edamame rebus, 1 buah apel/pir, yoghurt plain, atau 2 telur rebus.

Kamu lagi pengen makan makanan apa nih? Sebutin aja nanti aku kasih takaran amannya!`,
      action: { label: "Catat Makanan Hari Ini", route: "/track" },
    };
  }

  // 10. Air Putih / Minum / Gula / Manis
  if (
    q.includes("air") ||
    q.includes("minum") ||
    q.includes("gula") ||
    q.includes("manis") ||
    q.includes("boba") ||
    q.includes("teh")
  ) {
    return {
      text: `Hidrasi itu ngaruh banget ke pembakaran lemak & nafsu makan, ${userName} 💧. Usahakan minum 2–2,5 liter air putih sehari (minum 1 gelas sebelum makan bikin cepat kenyang). Kalau lagi kepengen yang manis, coba pilih es teh tawar, air lemon, atau kurangi takaran gula ke 25% supaya kalori nggak bocor di minuman!`,
    };
  }

  // 11. Puasa / Intermittent Fasting / Tidur
  if (q.includes("puasa") || q.includes("if") || q.includes("tidur") || q.includes("cheat")) {
    return {
      text: `Prinsip terpenting saat diet tetap total kalori harian (${calTarget} kkal/hari) dan kualitas istirahat, ${userName} 😊. Kalau pakai pola puasa/IF (misalnya jendela makan 12.00–20.00), pastikan saat berbuka tetap cukup protein dan serat supaya nggak balas dendam. Tidur 7–8 jam juga bantu menjaga hormon lapar tetap stabil.`,
    };
  }

  // 12. Lemak Perut / BB Ideal / Turun Berat / Program
  if (
    q.includes("perut") ||
    q.includes("buncit") ||
    q.includes("lemak") ||
    q.includes("turun") ||
    q.includes("berat") ||
    q.includes("bb") ||
    q.includes("kurus") ||
    q.includes("diet")
  ) {
    const weightGap =
      user.weightKg && user.targetWeightKg && user.weightKg > user.targetWeightKg
        ? ` (selisih ${(user.weightKg - user.targetWeightKg).toFixed(1)} kg menuju target ${user.targetWeightKg} kg)`
        : "";
    return {
      text: `Fokus utama buat nurunin lemak tubuh${weightGap} adalah konsisten di defisit kalori ${calTarget} kkal/hari plus gerak rutin 15–20 menit ${userName} 💪.

3 kunci paling efektif:
1. Cukupi protein (telur, ayam, ikan, tempe/tahu) biar kenyang lebih lama.
2. Kurangi kalori cair (minuman manis/boba/kopi gula aren).
3. Jalan kaki atau HIIT ringan dari tab Program 30H.

Bagian mana yang paling susah buatmu sekarang: ngatur makan atau konsisten olahraga?`,
    };
  }

  const calSummary =
    todayCal > 0
      ? `Hari ini asupanmu baru ${todayCal} kkal (sisa ${remainingCal} kkal dari target ${calTarget} kkal).`
      : `Target harianmu ${calTarget} kkal/hari${dietNote}.`;

  // General natural conversational response
  if (persona === "sassy_jujur") {
    return {
      text: `Siap ${userName}, aku dengerin! 💅 ${calSummary}${allergyNote} Biar aku bisa kasih saran yang paling pas, ceritain aja spesifiknya—kamu lagi pengen bahas menu makan tertentu, hitung kalori, atau strategi olahraga hari ini?`,
      action: { label: "Cek Progres Foto Hari Ini", route: "/track" },
    };
  } else if (persona === "kalem_mindful") {
    return {
      text: `Terima kasih sudah bercerita, ${userName} 🧘. ${calSummary}${allergyNote} Boleh ceritakan sedikit lebih detail—apakah kamu sedang mencari ide menu makan, perkiraan kalori, atau panduan latihan yang nyaman hari ini?`,
    };
  } else {
    return {
      text: `Siap bestie, aku bantu ya! 🤗 ${calSummary}${allergyNote} Biar jawabanku langsung pas buat kebutuhanmu sekarang, boleh cerita lebih detail kamu lagi butuh ide menu makan, cek kalori makanan tertentu, atau saran olahraga?`,
      action: { label: "Catat Piring Misi Hari Ini", route: "/track" },
    };
  }
}
