import { Link, useNavigate } from "@tanstack/react-router";
import {
  Activity,
  Calendar,
  Check,
  Crown,
  ExternalLink,
  Loader2,
  LocateFixed,
  Lock,
  MapPin,
  MessageCircle,
  Pin,
  Plus,
  Send,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { StravaClubCard } from "@/components/circle/StravaClubCard";
import { Button } from "@/components/ui/button";
import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";
import {
  buildGoogleMapsUrl,
  detectUserLocationFromBrowser,
  sanitizeGoogleMapsUrl,
} from "@/services/dietyuk-db";
import type { CircleChatMessage, DietBarengSession } from "@/types/dietyuk";

type CategoryFilter = "all" | DietBarengSession["category"];
type MobileTab = "mabar" | "chat" | "strava";

interface CircleViewProps {
  showUpgradedBanner?: boolean;
}

export function CircleView({ showUpgradedBanner = false }: CircleViewProps) {
  const navigate = useNavigate();
  const {
    db,
    authUser,
    toggleJoinSession,
    createDietBarengSession,
    updateUserLocation,
    sendCircleMessage,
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
  const [newEventType, setNewEventType] = useState<"lari" | "gym" | "cfd" | "virtual">("cfd");
  const [newLocation, setNewLocation] = useState(
    db.user.city === "Sekitar Kamu" ? "Area Terdekat" : db.user.city,
  );
  const [newMapsUrl, setNewMapsUrl] = useState("");
  const [newSchedule, setNewSchedule] = useState("Minggu, 06.30 WIB");
  const [newQuota, setNewQuota] = useState("25");
  const [newSubtitle, setNewSubtitle] = useState("");

  // 1-on-1 Private Chat / Ajak Ketemuan state
  const [privateTarget, setPrivateTarget] = useState<CircleChatMessage | null>(null);
  const [privateMode, setPrivateMode] = useState<"meetup" | "dm">("meetup");
  const [privateInput, setPrivateInput] = useState("");
  const [privateChats, setPrivateChats] = useState<
    Record<string, Array<{ id: string; text: string; timestamp: string }>>
  >({});

  const isAdmin = Boolean(
    authUser && (db.user.role === "admin" || isAuthorizedAdminEmail(authUser.email)),
  );
  const isBestiePlus = db.user.planTier === "bestie_plus";
  const filteredSessions =
    filter === "all" ? db.sessions : db.sessions.filter((s) => s.category === filter);

  const pinnedAdminMessages = db.circleMessages.filter(
    (m) => m.senderRole === "admin" && m.isPinned,
  );
  const regularMessages = db.circleMessages.filter(
    (m) => !(m.senderRole === "admin" && m.isPinned),
  );

  // Real non-admin member count based on actual participants/senders
  const realMemberNames = new Set(
    db.circleMessages
      .filter((m) => m.senderRole !== "admin")
      .map((m) => m.senderName.trim().toLowerCase()),
  );
  const realMemberCount = realMemberNames.size;

  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!authUser) {
      toast.info("Silakan masuk akun terlebih dahulu untuk mengirim pesan di Group Chat.");
      void navigate({ to: "/login" });
      return;
    }
    if (!isBestiePlus || !chatInput.trim()) return;
    sendCircleMessage(chatInput, attachStreak);
    setChatInput("");
  };

  const handleCreateSession = (e: FormEvent) => {
    e.preventDefault();
    if (!authUser || !isAdmin) {
      toast.error("Hanya Admin yang dapat membuat agenda.");
      return;
    }
    if (!newTitle.trim()) return;
    const category: DietBarengSession["category"] = newEventType === "cfd" ? "lari" : newEventType;
    createDietBarengSession({
      category,
      eventType: newEventType,
      title: newTitle,
      subtitle: newSubtitle,
      location: newLocation,
      mapsUrl: newMapsUrl,
      scheduleLabel: newSchedule,
      paceOrLevel: newEventType === "cfd" ? "CFD • Pemula Friendly" : "Pemula Friendly",
      maxParticipants: Number(newQuota) || 25,
    });
    setNewTitle("");
    setNewSubtitle("");
    setNewMapsUrl("");
    setCreateOpen(false);
    toast.success("Agenda berhasil dipublish!");
  };

  const openPrivateChat = (msg: CircleChatMessage, mode: "meetup" | "dm") => {
    setPrivateTarget(msg);
    setPrivateMode(mode);
    setPrivateInput(
      mode === "meetup"
        ? `Hai ${msg.senderName}, ayo kita berdua olahraga / ketemuan bareng besok!`
        : "",
    );
  };

  const handleSendPrivateMessage = (e: FormEvent) => {
    e.preventDefault();
    if (!privateTarget || !privateInput.trim()) return;
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, "0")}.${String(now.getMinutes()).padStart(2, "0")}`;
    const key = privateTarget.senderName;
    setPrivateChats((prev) => ({
      ...prev,
      [key]: [
        ...(prev[key] ?? []),
        { id: `pm_${Date.now()}`, text: privateInput.trim(), timestamp: ts },
      ],
    }));
    setPrivateInput("");
    toast.success(`Pesan pribadi terkirim ke ${privateTarget.senderName}`);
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
        : `Lokasi disinkronkan ke ${res.city}. Link Maps menyesuaikan sekitarmu.`,
    );
  };

  const handleSaveManualArea = (e: FormEvent) => {
    e.preventDefault();
    const area = manualAreaInput.trim() || "Sekitar Kamu";
    updateUserLocation(area, null, "manual");
    setNewLocation(area);
    setLocationEditorOpen(false);
    setLocationNotice(`Area Diet Bareng disesuaikan ke "${area}".`);
  };

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Unlocked Subscription Benefits Banner (Post-Mayar Success Redirect) */}
      {(showUpgradedBanner || isBestiePlus) && showUpgradedBanner && (
        <section className="rounded-2xl bg-[#5A8F6E]/10 border border-[#5A8F6E]/30 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#5A8F6E] text-white grid place-items-center shrink-0">
                <Crown className="w-4 h-4" />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A8F6E]">
                  Pembayaran Mayar Terverifikasi
                </p>
                <h2 className="font-display font-bold text-base text-[#1A1A1A]">
                  Selamat Datang di Benefit DietYuk Bestie+ VIP!
                </h2>
              </div>
            </div>
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#5A8F6E] text-white">
              AKTIF
            </span>
          </div>

          <p className="text-xs text-[#4A4A4A] leading-relaxed">
            Semua fitur berlangganan kamu sudah terbuka: Grup Chat Eksklusif Bestie+, Agenda Diet
            Bareng, Strava Club VIP Auto-Sync, Yukie AI 3 Persona, dan Streak Freeze 1x/Minggu.
          </p>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/yukie"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5A8F6E] text-white text-xs font-semibold hover:bg-[#4B785D] transition"
            >
              Atur Yukie AI Coach
            </Link>
            <Link
              to="/bestie"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold hover:bg-[#F7F7F7] transition"
            >
              Kelola Streak Freeze &amp; Paket
            </Link>
          </div>
        </section>
      )}

      {/* Mobile Tab Switcher */}
      <div className="lg:hidden grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F7F7F7] border border-[#EDEDED]">
        <button
          type="button"
          onClick={() => setMobileTab("mabar")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1",
            mobileTab === "mabar"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED]"
              : "text-[#8A8A8A]",
          )}
        >
          <Users className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Diet Bareng</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("chat")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1",
            mobileTab === "chat"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED]"
              : "text-[#8A8A8A]",
          )}
        >
          <MessageCircle className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Group Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("strava")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1",
            mobileTab === "strava"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED]"
              : "text-[#8A8A8A]",
          )}
        >
          <Activity className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Strava VIP</span>
        </button>
      </div>

      {/* Strava Club Integration */}
      <div className={cn(mobileTab !== "strava" && "hidden lg:block")}>
        <StravaClubCard onGoToGroupChat={() => setMobileTab("chat")} />
      </div>

      {/* Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: DIET BARENG */}
        <section
          className={cn("lg:col-span-6 space-y-4", mobileTab !== "mabar" && "hidden lg:block")}
        >
          <div className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold tracking-wider uppercase text-[#8A8A8A]">
                  Komunitas & Olahraga
                </span>
                <h2 className="mt-0.5 font-display font-bold text-lg text-[#1A1A1A]">
                  Diet Bareng • {db.user.city}
                </h2>
                <p className="text-xs text-[#8A8A8A] mt-0.5">
                  Lari bersama, gym santai pemula, atau virtual challenge.
                </p>
              </div>
              {isAdmin && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                  className="rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Buat Agenda
                </Button>
              )}
            </div>

            {/* Location & GPS */}
            <div className="rounded-xl bg-[#F7F7F7] border border-[#EDEDED] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[#8A8A8A] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#1A1A1A] shrink-0" />
                  Area: <b className="text-[#1A1A1A]">{db.user.city}</b>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={locatingGps}
                    onClick={handleDetectLocation}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold hover:border-[#1A1A1A] transition disabled:opacity-50"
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
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold hover:border-[#1A1A1A] transition"
                  >
                    Ubah
                  </button>
                </div>
              </div>

              {locationEditorOpen && (
                <form onSubmit={handleSaveManualArea} className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={manualAreaInput}
                    onChange={(e) => setManualAreaInput(e.target.value)}
                    placeholder="Ketik nama kota / area kamu..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-[#EDEDED] bg-white text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#5A8F6E] text-white text-xs font-semibold"
                  >
                    Simpan
                  </button>
                </form>
              )}

              {locationNotice && (
                <p className="text-[11px] text-[#5A8F6E] font-medium">{locationNotice}</p>
              )}
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "lari", label: "Lari Bareng" },
                  { id: "gym", label: "Gym Bareng" },
                  { id: "virtual", label: "Virtual Challenge" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilter(cat.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold border transition",
                    filter === cat.id
                      ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                      : "bg-white text-[#8A8A8A] border-[#EDEDED] hover:border-[#1A1A1A]",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Session Cards */}
          <div className="space-y-3">
            {filteredSessions.length === 0 ? (
              <div className="rounded-2xl bg-white border border-[#EDEDED] p-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-[#F7F7F7] border border-[#EDEDED] grid place-items-center mx-auto text-[#8A8A8A]">
                  <Calendar className="w-5 h-5 stroke-[1.75]" />
                </div>
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  Belum ada agenda di kategori ini. Pantau pengumuman Admin di Group Chat ya!
                </p>
              </div>
            ) : (
              filteredSessions.map((ses) => {
                const safeMapsUrl = sanitizeGoogleMapsUrl(ses.mapsUrl);
                const mapsHref =
                  safeMapsUrl || buildGoogleMapsUrl(ses.mapsQuery ?? ses.location, db.user);
                const isFull = ses.participantCount >= ses.maxParticipants;
                const cannotJoin = !ses.isJoined && (Boolean(ses.isClosed) || isFull);

                return (
                  <div
                    key={ses.id}
                    className={cn(
                      "rounded-2xl bg-white border p-5 transition",
                      ses.isJoined ? "border-[#5A8F6E]/40" : "border-[#EDEDED]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-display font-bold text-base text-[#1A1A1A]">
                            {ses.title}
                          </h3>
                          {ses.eventType === "cfd" && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#5A8F6E]/10 text-[#5A8F6E]">
                              CFD
                            </span>
                          )}
                          {ses.isClosed && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-[#8A8A8A]">
                              Pendaftaran Ditutup
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#8A8A8A] mt-0.5">{ses.subtitle}</p>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#8A8A8A] bg-[#F7F7F7] rounded-xl p-3 border border-[#EDEDED]">
                      <div className="flex items-center justify-between gap-2 min-w-0">
                        <span className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#8A8A8A] shrink-0" />
                          <span className="truncate text-[#1A1A1A]">{ses.location}</span>
                        </span>
                        {(ses.category !== "virtual" || Boolean(safeMapsUrl)) && (
                          <a
                            href={mapsHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5A8F6E] hover:underline"
                          >
                            Maps
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                      <span className="flex items-center gap-1.5 truncate">
                        <Calendar className="w-3.5 h-3.5 text-[#8A8A8A] shrink-0" />
                        <span>{ses.scheduleLabel}</span>
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3 pt-2">
                      <span className="text-xs text-[#8A8A8A]">
                        {ses.participantCount}/{ses.maxParticipants} Member • Host: {ses.hostName}
                      </span>

                      <button
                        type="button"
                        disabled={cannotJoin}
                        onClick={() => toggleJoinSession(ses.id)}
                        className={cn(
                          "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shrink-0",
                          ses.isJoined
                            ? "border border-[#EDEDED] bg-[#F7F7F7] text-[#1A1A1A]"
                            : cannotJoin
                              ? "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                              : "bg-[#5A8F6E] hover:bg-[#4B785D] text-white",
                        )}
                      >
                        {ses.isJoined
                          ? "Terdaftar Ikut"
                          : ses.isClosed
                            ? "Ditutup"
                            : isFull
                              ? "Kuota Penuh"
                              : "Gabung Sesi"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: BESTIE+ GROUP CHAT */}
        <section
          className={cn(
            "lg:col-span-6 rounded-2xl overflow-hidden border border-[#EDEDED] bg-white flex flex-col",
            mobileTab !== "chat" && "hidden lg:flex",
          )}
        >
          <div className="bg-white border-b border-[#EDEDED] p-4 flex items-center justify-between gap-3">
            <div>
              <p className="font-display font-bold text-sm text-[#1A1A1A]">
                Circle DietYuk • {db.user.city}
              </p>
              <p className="text-[11px] text-[#8A8A8A]">
                {realMemberCount === 0
                  ? "Komunitas Baru - Yuk jadi yang pertama!"
                  : `${realMemberCount} anggota aktif`}
              </p>
            </div>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
              Grup Chat
            </span>
          </div>

          {/* Pinned Admin Announcements (Always at the top, never buried) */}
          {pinnedAdminMessages.length > 0 && (
            <div className="bg-amber-50/70 border-b border-amber-200/70 p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                <Pin className="w-3 h-3 fill-amber-600 text-amber-600" />
                <span>Pengumuman Admin (Di-PIN)</span>
              </div>
              <div className="space-y-1.5">
                {pinnedAdminMessages.map((pin) => (
                  <div
                    key={pin.id}
                    className="rounded-xl bg-white/90 border border-amber-200/70 px-3 py-2 text-xs text-[#1A1A1A] leading-relaxed"
                  >
                    <span className="font-bold text-[#5A8F6E] mr-1.5">{pin.senderName}:</span>
                    <span>{pin.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chat Feed */}
          <div className="p-4 space-y-3 min-h-[300px] max-h-[420px] overflow-y-auto bg-white">
            {regularMessages.length === 0 ? (
              <p className="text-center text-xs text-[#8A8A8A] py-8">
                Belum ada obrolan member. Yuk mulai kenalan atau ajak teman di sini!
              </p>
            ) : (
              regularMessages.map((msg) => {
                const isMe = msg.senderRole === "me";
                const isAdminMsg = msg.senderRole === "admin";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "rounded-xl p-3 max-w-[85%] text-xs leading-relaxed border",
                      isMe
                        ? "bg-[#5A8F6E]/10 border-[#5A8F6E]/20 text-[#1A1A1A] ml-auto"
                        : isAdminMsg
                          ? "bg-amber-50/60 border-amber-200 text-[#1A1A1A] mr-auto"
                          : "bg-[#F7F7F7] border-[#EDEDED] text-[#1A1A1A] mr-auto",
                    )}
                  >
                    {!isMe && (
                      <div className="flex items-center gap-1.5 mb-1 text-[11px] font-bold text-[#1A1A1A]">
                        <span>{msg.senderName}</span>
                        <span className="text-[10px] font-normal text-[#8A8A8A]">
                          {msg.timestamp}
                        </span>
                      </div>
                    )}
                    <p>{msg.text}</p>

                    {!isMe && !isAdminMsg && (
                      <div className="mt-2 pt-2 border-t border-[#EDEDED] flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPrivateChat(msg, "meetup")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#EDEDED] hover:border-[#5A8F6E] text-[10px] font-semibold text-[#1A1A1A] transition"
                        >
                          <UserPlus className="w-3 h-3 text-[#5A8F6E]" />
                          Ajak Ketemuan
                        </button>
                        <button
                          type="button"
                          onClick={() => openPrivateChat(msg, "dm")}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#EDEDED] hover:border-[#1A1A1A] text-[10px] font-semibold text-[#1A1A1A] transition"
                        >
                          <MessageCircle className="w-3 h-3 text-[#8A8A8A]" />
                          Chat Pribadi
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={handleSendChat}
            className="p-3 border-t border-[#EDEDED] flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Tulis pesan ke Circle..."
              className="flex-1 px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
            />
            <Button
              type="submit"
              disabled={!chatInput.trim()}
              className="h-9 px-3 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </section>
      </div>

      {/* Private Chat / Ajak Ketemuan Modal */}
      {privateTarget && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 border border-[#EDEDED] space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A8F6E]">
                  {privateMode === "meetup" ? "Ajak Ketemuan 1-on-1" : "Chat Pribadi"}
                </p>
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  {privateTarget.senderEmoji} {privateTarget.senderName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPrivateTarget(null)}
                className="text-[#8A8A8A] hover:text-[#1A1A1A] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[#F7F7F7] border border-[#EDEDED] p-3 min-h-[120px] max-h-[200px] overflow-y-auto space-y-2">
              {(privateChats[privateTarget.senderName] ?? []).length === 0 ? (
                <p className="text-xs text-[#8A8A8A] text-center py-6">
                  Mulai obrolan pribadi atau janjian ketemuan berdua tanpa ramai di grup.
                </p>
              ) : (
                (privateChats[privateTarget.senderName] ?? []).map((pm) => (
                  <div
                    key={pm.id}
                    className="rounded-xl bg-[#5A8F6E]/10 border border-[#5A8F6E]/20 p-2.5 text-xs text-[#1A1A1A] ml-auto max-w-[85%]"
                  >
                    <p>{pm.text}</p>
                    <p className="text-[10px] text-[#8A8A8A] text-right mt-1">{pm.timestamp}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendPrivateMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={privateInput}
                onChange={(e) => setPrivateInput(e.target.value)}
                placeholder="Tulis pesan pribadi..."
                className="flex-1 px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
              />
              <Button
                type="submit"
                disabled={!privateInput.trim()}
                className="h-9 px-3 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
              </Button>
            </form>
          </div>
        </div>
      )}

      {/* Create Session Modal (Admin Only) */}
      {createOpen && isAdmin && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-[#EDEDED] space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#1A1A1A]">Buat Agenda Baru</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="text-[#8A8A8A] hover:text-[#1A1A1A] text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Judul Agenda
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Misal: Jalan Pagi CFD Bundaran HI"
                  className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">Jenis</label>
                  <select
                    value={newEventType}
                    onChange={(e) =>
                      setNewEventType(e.target.value as "lari" | "gym" | "cfd" | "virtual")
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] bg-white focus:outline-none focus:border-[#5A8F6E]"
                  >
                    <option value="cfd">CFD</option>
                    <option value="lari">Lari Bareng</option>
                    <option value="gym">Gym Bareng</option>
                    <option value="virtual">Virtual Challenge</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">Kuota</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={newQuota}
                    onChange={(e) => setNewQuota(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Tanggal & Jam
                </label>
                <input
                  type="text"
                  required
                  value={newSchedule}
                  onChange={(e) => setNewSchedule(e.target.value)}
                  placeholder="Minggu, 06.30 WIB"
                  className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">Lokasi</label>
                <input
                  type="text"
                  required
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Link Google Maps (Opsional)
                </label>
                <input
                  type="url"
                  value={newMapsUrl}
                  onChange={(e) => setNewMapsUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Deskripsi Singkat
                </label>
                <textarea
                  rows={2}
                  value={newSubtitle}
                  onChange={(e) => setNewSubtitle(e.target.value)}
                  placeholder="Pace santai pemula, kumpul di titik temu..."
                  className="w-full px-3 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border-[#EDEDED] text-xs font-semibold text-[#1A1A1A]"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className="rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
                >
                  Publish
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
