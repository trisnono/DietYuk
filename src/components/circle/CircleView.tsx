import { Link } from "@tanstack/react-router";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Crown,
  ExternalLink,
  Flame,
  Loader2,
  Lock,
  LocateFixed,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { StravaClubCard } from "@/components/circle/StravaClubCard";
import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";
import { buildGoogleMapsUrl, detectUserLocationFromBrowser } from "@/services/dietyuk-db";
import type { DietBarengSession } from "@/types/dietyuk";

type CategoryFilter = "all" | DietBarengSession["category"];
type MobileTab = "mabar" | "chat" | "strava";

const CATEGORY_EMOJI: Record<DietBarengSession["category"], string> = {
  lari: "🏃",
  gym: "🏋️",
  virtual: "🚶",
};

export function CircleView() {
  const {
    db,
    toggleJoinSession,
    createDietBarengSession,
    updateUserLocation,
    sendCircleMessage,
    setPlanPreviewTier,
  } = useDietYuk();

  const [mobileTab, setMobileTab] = useState<MobileTab>("mabar");
  const [filter, setFilter] = useState<CategoryFilter>("all");
  const [chatInput, setChatInput] = useState("");
  const [attachStreak, setAttachStreak] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const [locatingGps, setLocatingGps] = useState(false);
  const [locationEditorOpen, setLocationEditorOpen] = useState(false);
  const [manualAreaInput, setManualAreaInput] = useState(
    db.user.city === "Sekitar Kamu" ? "" : db.user.city,
  );
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<DietBarengSession["category"]>("lari");
  const [newLocation, setNewLocation] = useState(
    db.user.city === "Sekitar Kamu" ? "Area Terdekat" : db.user.city,
  );
  const [newSchedule, setNewSchedule] = useState("Sabtu, 06.30 WIB");
  const [newPace, setNewPace] = useState("Pace Santai Pemula • No Judge!");

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const filteredSessions =
    filter === "all" ? db.sessions : db.sessions.filter((s) => s.category === filter);

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!isBestiePlus || !chatInput.trim()) return;
    sendCircleMessage(chatInput, attachStreak);
    setChatInput("");
  };

  const handleCreateSession = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createDietBarengSession({
      category: newCategory,
      title: newTitle,
      location: newLocation,
      scheduleLabel: newSchedule,
      paceOrLevel: newPace,
    });
    setNewTitle("");
    setCreateOpen(false);
  };

  const handleDetectLocation = async () => {
    setLocatingGps(true);
    setLocationNotice(null);
    const res = await detectUserLocationFromBrowser();
    setLocatingGps(false);
    updateUserLocation(res.city, res.coords, res.coords ? "auto_gps" : "manual");
    setManualAreaInput(res.city === "Sekitar Kamu" ? "" : res.city);
    setNewLocation(res.city);
    setLocationNotice(
      res.error
        ? res.error
        : `📍 Lokasi disinkronkan ke ${res.city}. Link Maps menyesuaikan sekitarmu!`,
    );
  };

  const handleSaveManualArea = (e: FormEvent) => {
    e.preventDefault();
    const area = manualAreaInput.trim() || "Sekitar Kamu";
    updateUserLocation(area, null, "manual");
    setNewLocation(area);
    setLocationEditorOpen(false);
    setLocationNotice(`📍 Area Diet Bareng disesuaikan ke "${area}".`);
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-2">
      {/* Mobile/Tablet Tab Switcher (< lg) */}
      <div className="lg:hidden grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <button
          type="button"
          onClick={() => setMobileTab("mabar")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-[11px] font-extrabold transition flex items-center justify-center gap-1",
            mobileTab === "mabar" ? "dy-grad text-white shadow-sm" : "text-slate-600",
          )}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Diet Bareng</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("chat")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-[11px] font-extrabold transition flex items-center justify-center gap-1",
            mobileTab === "chat" ? "dy-grad text-white shadow-sm" : "text-slate-600",
          )}
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Group Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("strava")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-[11px] font-extrabold transition flex items-center justify-center gap-1",
            mobileTab === "strava" ? "bg-[#FC4C02] text-white shadow-sm" : "text-slate-600",
          )}
        >
          <Activity className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Strava VIP</span>
        </button>
      </div>

      {/* Strava Club Integration (Full-width on lg+, dedicated tab on mobile/tablet) */}
      <div className={cn(mobileTab !== "strava" && "hidden lg:block")}>
        <StravaClubCard />
      </div>

      {/* RWD Split Grid: Dual-column on Desktop (lg:grid-cols-12), tabbed on mobile/tablet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN: DIET BARENG (Mabar Sehat) */}
        <section
          className={cn("lg:col-span-6 space-y-3.5", mobileTab !== "mabar" && "hidden lg:block")}
        >
          <div className="rounded-3xl bg-slate-900 text-white p-4 sm:p-5 shadow-lg space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] font-extrabold tracking-wider uppercase text-orange-400">
                  MABAR SEHAT • NO JUDGE!
                </span>
                <h2 className="mt-1 font-display font-extrabold text-lg sm:text-xl leading-tight">
                  Diet Bareng • {db.user.city}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Gabung agenda Lari Bareng, Gym Bareng Pemula, atau Virtual Step Battle.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => setCreateOpen(true)}
                className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-xs shrink-0 hover:opacity-95"
              >
                <Plus className="w-3.5 h-3.5" />
                Buat Agenda
              </Button>
            </div>

            {/* Dynamic Location / Maps Controls */}
            <div className="rounded-2xl bg-slate-800/80 border border-slate-700/80 p-2.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  Lokasi agenda:{" "}
                  <b className="text-white">
                    {db.user.locationCoords ? `${db.user.city} (GPS Maps)` : db.user.city}
                  </b>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={locatingGps}
                    onClick={handleDetectLocation}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold transition disabled:opacity-60"
                  >
                    {locatingGps ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <LocateFixed className="w-3 h-3" />
                    )}
                    {locatingGps ? "Mendeteksi..." : "Deteksi GPS"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocationEditorOpen((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-[11px] font-bold transition"
                  >
                    Ubah Area
                  </button>
                </div>
              </div>

              {locationEditorOpen && (
                <form onSubmit={handleSaveManualArea} className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={manualAreaInput}
                    onChange={(e) => setManualAreaInput(e.target.value)}
                    placeholder="Ketik kecamatan / kota / area kamu..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-600 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold"
                  >
                    Simpan
                  </button>
                </form>
              )}

              {locationNotice && (
                <p className="text-[11px] text-emerald-300 font-medium">{locationNotice}</p>
              )}
            </div>

            {/* Category Filters (Clean Wrap - No Scrollbar) */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "lari", label: "🏃 Lari Bareng" },
                  { id: "gym", label: "🏋️ Gym Bareng" },
                  { id: "virtual", label: "🚶 Virtual Battle" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[11px] font-bold border transition",
                    filter === cat.id
                      ? "bg-white text-slate-900 border-white"
                      : "bg-slate-800 text-slate-300 border-slate-700 hover:border-slate-500",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Session Cards */}
          <div className="space-y-3">
            {filteredSessions.map((ses) => (
              <div
                key={ses.id}
                className={cn(
                  "rounded-3xl bg-white border p-4 sm:p-5 transition shadow-xs",
                  ses.isJoined
                    ? "border-emerald-300 ring-2 ring-emerald-500/15"
                    : "border-slate-200",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-2xl bg-orange-50 border border-orange-200 grid place-items-center text-2xl shrink-0">
                      {CATEGORY_EMOJI[ses.category]}
                    </span>
                    <div>
                      <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                        {ses.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">{ses.subtitle}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                  <div className="flex items-center justify-between gap-2 min-w-0">
                    <span className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="truncate">{ses.location}</span>
                    </span>
                    {ses.category !== "virtual" && (
                      <a
                        href={buildGoogleMapsUrl(ses.mapsQuery ?? ses.location, db.user)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1 text-[10px] font-extrabold text-brand-600 hover:underline"
                      >
                        Maps
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                  <span className="flex items-center gap-1.5 truncate">
                    <Calendar className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                    {ses.scheduleLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="text-xs font-bold text-amber-600 flex items-center gap-1.5">
                    <span>👥 {ses.participantCount} Member Ikut</span>
                    <span className="text-[11px] font-medium text-slate-400">
                      • Host: {ses.hostName}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleJoinSession(ses.id)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-xs font-extrabold transition shrink-0",
                      ses.isJoined
                        ? "bg-emerald-500 text-white hover:bg-emerald-600"
                        : "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:opacity-95 shadow-sm",
                    )}
                  >
                    {ses.isJoined ? "✅ Terdaftar Ikut" : "Gabung Sesi"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT COLUMN: EXCLUSIVE BESTIE+ GROUP CHAT */}
        <section
          className={cn(
            "lg:col-span-6 rounded-3xl overflow-hidden border border-slate-200 shadow-sm bg-white flex flex-col",
            mobileTab !== "chat" && "hidden lg:flex",
          )}
        >
          {/* WhatsApp-inspired VIP Header */}
          <div className="bg-[#075E54] text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-emerald-500 grid place-items-center text-lg shrink-0">
                👯
              </span>
              <div className="min-w-0">
                <p className="font-display font-bold text-sm truncate">
                  {db.user.city === "Sekitar Kamu"
                    ? "Bestie+ Circle 💜"
                    : `Bestie+ Circle • ${db.user.city} 💜`}
                </p>
                <p className="text-[11px] text-emerald-100">
                  248 anggota • Rara, Dimas, Sinta, Kamu
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30 shrink-0">
              VIP Circle
            </span>
          </div>

          <div className="bg-amber-100 text-amber-900 text-[11px] font-bold text-center py-1.5 px-3 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            🔒 Khusus Member Aktif Bestie+ • Bebas Spam & Iklan
          </div>

          {/* Chat Feed */}
          <div className="dy-wa-bg p-4 space-y-3 min-h-[360px] max-h-[460px] overflow-y-auto">
            {db.circleMessages.map((msg) => {
              const isMe = msg.senderRole === "me";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "rounded-2xl p-3 max-w-[88%] shadow-xs text-xs sm:text-sm dy-pop",
                    isMe
                      ? "bg-[#DCF8C6] rounded-tr-none ml-auto"
                      : "bg-white rounded-tl-none mr-auto",
                  )}
                >
                  {!isMe && (
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={cn(
                          "text-xs font-extrabold",
                          msg.senderRole === "admin" ? "text-emerald-700" : "text-brand-700",
                        )}
                      >
                        {msg.senderEmoji} {msg.senderName}
                      </span>
                      {msg.streakBadge && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-600">
                          🔥 {msg.streakBadge}
                        </span>
                      )}
                    </div>
                  )}

                  {isMe && msg.streakBadge && (
                    <div className="mb-1 flex justify-end">
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
                        🔥 Streak {msg.streakBadge} Hari
                      </span>
                    </div>
                  )}

                  {msg.photoEmoji && (
                    <div className="my-1.5 rounded-xl bg-gradient-to-br from-amber-100 to-emerald-100 p-3 text-center">
                      <div className="text-2xl">{msg.photoEmoji}</div>
                      {msg.photoCaption && (
                        <p className="mt-1 text-[10px] font-bold text-slate-600">
                          {msg.photoCaption}
                        </p>
                      )}
                    </div>
                  )}

                  <p className="text-slate-800 leading-relaxed">{msg.text}</p>
                  <p className="mt-1 text-[10px] text-right text-slate-400">
                    {msg.timestamp} {isMe ? "✓✓" : ""}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Chat Input / VIP Gate */}
          {isBestiePlus ? (
            <form
              onSubmit={handleSendChat}
              className="p-3 bg-white border-t border-slate-200 space-y-2"
            >
              <div className="flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={() => setAttachStreak((s) => !s)}
                  className={cn(
                    "inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold border transition",
                    attachStreak
                      ? "bg-orange-50 text-orange-600 border-orange-200"
                      : "bg-slate-50 text-slate-500 border-slate-200",
                  )}
                >
                  <Flame className="w-3 h-3" />
                  {attachStreak
                    ? `Sertakan Badge Streak (${db.streak.currentStreak} hari)`
                    : "Sertakan Badge Streak"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    sendCircleMessage(
                      `Setor progres hari ini! Streak masih aman di hari ke-${db.streak.currentStreak} 💪🔥`,
                      true,
                    )
                  }
                  className="text-brand-600 font-bold hover:underline"
                >
                  + Pamer Streak
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Kirim semangat atau foto menu kosan..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
                <Button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-wa hover:bg-emerald-700 text-white font-bold"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </form>
          ) : (
            <div className="p-4 bg-slate-900 text-white space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <Lock className="w-4 h-4 shrink-0" />
                <span>Grup Chat Eksklusif khusus member Bestie+</span>
              </div>
              <p className="text-xs text-slate-300">
                Upgrade ke Bestie+ biar bisa kirim pesan, pamer streak, dan dapat link grup WA asli!
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/bestie"
                  className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-violet-500 to-emerald-500 text-xs font-extrabold text-center hover:opacity-95"
                >
                  <Crown className="w-3.5 h-3.5 inline mr-1" />
                  Gabung Bestie+
                </Link>
                <button
                  type="button"
                  onClick={() => setPlanPreviewTier("bestie_plus", "quarterly")}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-700"
                >
                  Coba Preview VIP
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Create New Diet Bareng Session Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-slate-900/65 backdrop-blur-xs"
            onClick={() => setCreateOpen(false)}
          />
          <form
            onSubmit={handleCreateSession}
            className="relative z-10 w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-3.5 dy-pop"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-slate-900">
                Buat Agenda Diet Bareng 🏃
              </h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 grid place-items-center text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Kategori</label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "lari", label: "🏃 Lari" },
                    { id: "gym", label: "🏋️ Gym" },
                    { id: "virtual", label: "🚶 Virtual" },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setNewCategory(cat.id)}
                    className={cn(
                      "py-2 rounded-xl border text-xs font-bold",
                      newCategory === cat.id
                        ? "border-brand-600 bg-indigo-50 text-brand-700"
                        : "border-slate-200 text-slate-600",
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Nama Agenda</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Misal: Brisk Walk Sore Taman Suropati"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Lokasi</label>
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Jadwal</label>
                <input
                  type="text"
                  value={newSchedule}
                  onChange={(e) => setNewSchedule(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Pace / Catatan</label>
              <input
                type="text"
                value={newPace}
                onChange={(e) => setNewPace(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              Terbitkan Agenda & Otomatis Ikut
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
