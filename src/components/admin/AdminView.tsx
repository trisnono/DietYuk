import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  Crown,
  Megaphone,
  MessageCircle,
  QrCode,
  RefreshCw,
  Shield,
  ShieldCheck,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";
import { formatIdr } from "@/services/dietyuk-db";
import {
  adminSetOrderStatusInSupabase,
  adminUpdateMemberInSupabase,
  fetchAdminOverviewFromSupabase,
  type AdminMemberRecord,
  type AdminQrisOrderRecord,
} from "@/services/supabase-dietyuk";

type AdminTab = "qris" | "members" | "moderation";

const DEMO_MEMBERS: AdminMemberRecord[] = [
  {
    id: "usr_nadia_01",
    name: "Nadia",
    avatarEmoji: "🙋‍♀️",
    city: "Sekitar Kamu",
    role: "user",
    planTier: "starter",
    currentStreak: 6,
  },
  {
    id: "usr_rara_02",
    name: "Rara",
    avatarEmoji: "🏃‍♀️",
    city: "Sekitar Kamu",
    role: "user",
    planTier: "bestie_plus",
    currentStreak: 14,
  },
  {
    id: "usr_dimas_03",
    name: "Dimas",
    avatarEmoji: "🧔",
    city: "Sekitar Kamu",
    role: "user",
    planTier: "bestie_plus",
    currentStreak: 5,
  },
  {
    id: "usr_sinta_04",
    name: "Sinta (Anak Kos)",
    avatarEmoji: "👩‍💻",
    city: "Sekitar Kamu",
    role: "user",
    planTier: "bestie_plus",
    currentStreak: 9,
  },
];

const DEMO_QRIS_ORDERS: AdminQrisOrderRecord[] = [
  {
    id: "ORD-QRIS-901",
    userId: "usr_nadia_01",
    userName: "Nadia",
    planCycle: "quarterly",
    amountIdr: 59000,
    status: "pending",
    createdAt: "2026-11-28T13:40:00+07:00",
    expiresAt: "2026-11-28T13:55:00+07:00",
  },
  {
    id: "ORD-QRIS-882",
    userId: "usr_rara_02",
    userName: "Rara",
    planCycle: "monthly",
    amountIdr: 29000,
    status: "paid",
    createdAt: "2026-11-27T10:12:00+07:00",
    expiresAt: "2026-11-27T10:27:00+07:00",
  },
];

export function AdminView() {
  const {
    db,
    supabaseConfigured,
    authUser,
    enterDemoAsAdmin,
    exitAdminDemo,
    adminBroadcastMessage,
    adminDeleteCircleMessage,
    adminDeleteChallenge,
  } = useDietYuk();

  const [tab, setTab] = useState<AdminTab>("qris");
  const [members, setMembers] = useState<AdminMemberRecord[]>(DEMO_MEMBERS);
  const [orders, setOrders] = useState<AdminQrisOrderRecord[]>(() =>
    db.activeOrder
      ? [
          {
            id: db.activeOrder.id,
            userId: db.user.id,
            userName: db.user.name,
            planCycle: db.activeOrder.planCycle,
            amountIdr: db.activeOrder.amountIdr,
            status: db.activeOrder.status,
            createdAt: db.activeOrder.createdAt,
            expiresAt: db.activeOrder.expiresAt,
          },
          ...DEMO_QRIS_ORDERS,
        ]
      : DEMO_QRIS_ORDERS,
  );
  const [broadcastInput, setBroadcastInput] = useState("");
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const isAdmin = db.user.role === "admin";

  const loadRemoteAdminData = async () => {
    if (!supabaseConfigured || !authUser) return;
    setLoadingRemote(true);
    const res = await fetchAdminOverviewFromSupabase();
    setLoadingRemote(false);
    if (res.members.length > 0) setMembers(res.members);
    if (res.orders.length > 0) setOrders(res.orders);
  };

  useEffect(() => {
    if (isAdmin && supabaseConfigured && authUser) {
      void loadRemoteAdminData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, supabaseConfigured, authUser?.id]);

  if (!isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-6">
        <div className="rounded-3xl bg-slate-900 text-white p-6 shadow-xl space-y-4 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 text-indigo-300 grid place-items-center">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300">
              KHUSUS USER ADMIN
            </span>
            <h1 className="mt-2 font-display font-extrabold text-xl">Panel Admin DietYuk</h1>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed">
              Halaman ini digunakan oleh Admin untuk verifikasi pembayaran QRIS, kelola member
              Bestie+, broadcast pengumuman, dan moderasi Diet Bareng.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Button
              type="button"
              onClick={enterDemoAsAdmin}
              className="w-full h-11 rounded-2xl dy-grad text-white font-extrabold text-xs"
            >
              <ShieldCheck className="w-4 h-4" />
              Masuk sebagai Admin (Demo)
            </Button>
            <Link
              to="/login"
              className="block w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition"
            >
              Login Akun Admin via Google / Email
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleOrderStatus = async (order: AdminQrisOrderRecord, status: "paid" | "expired") => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status } : o)));
    if (status === "paid") {
      setMembers((prev) =>
        prev.map((m) => (m.id === order.userId ? { ...m, planTier: "bestie_plus" } : m)),
      );
    }
    if (supabaseConfigured && authUser) {
      await adminSetOrderStatusInSupabase(order.id, order.userId, order.planCycle, status);
    }
    setAdminNotice(
      status === "paid"
        ? `✅ Order QRIS ${order.id} disetujui lunas & akun ${order.userName} di-upgrade ke Bestie+!`
        : `⏰ Order QRIS ${order.id} ditandai kedaluwarsa.`,
    );
  };

  const handleToggleMemberPlan = async (member: AdminMemberRecord) => {
    const nextPlan = member.planTier === "bestie_plus" ? "starter" : "bestie_plus";
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, planTier: nextPlan } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { planTier: nextPlan });
    }
    setAdminNotice(`🔄 Paket ${member.name} diubah menjadi ${nextPlan.toUpperCase()}.`);
  };

  const handleToggleMemberRole = async (member: AdminMemberRecord) => {
    const nextRole = member.role === "admin" ? "user" : "admin";
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { role: nextRole });
    }
    setAdminNotice(`🛡️ Role ${member.name} diubah menjadi ${nextRole.toUpperCase()}.`);
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!broadcastInput.trim()) return;
    adminBroadcastMessage(broadcastInput);
    setBroadcastInput("");
    setAdminNotice("📢 Pengumuman resmi Admin Yukie terkirim ke Group Chat Bestie+!");
  };

  const bestieCount = members.filter((m) => m.planTier === "bestie_plus").length;
  const pendingQrisCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-5 pb-4">
      {/* Admin Hero Header */}
      <section className="rounded-3xl bg-slate-900 text-white p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-500/25 text-indigo-200 border border-indigo-400/40">
              <ShieldCheck className="w-3.5 h-3.5" />
              ADMIN PANEL • DIETYUK HQ
            </span>
            <h1 className="mt-1.5 font-display font-extrabold text-xl sm:text-2xl">
              Halo, {db.user.name} 🛡️
            </h1>
            <p className="text-xs text-slate-300">
              Kelola verifikasi pembayaran QRIS, member Bestie+, dan moderasi komunitas.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {supabaseConfigured && authUser && (
              <Button
                type="button"
                size="sm"
                disabled={loadingRemote}
                onClick={() => void loadRemoteAdminData()}
                className="h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", loadingRemote && "animate-spin")} />
                Refresh Supabase
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={exitAdminDemo}
              className="h-9 rounded-xl bg-white/10 border-white/20 text-white hover:bg-white/20 text-xs font-bold"
            >
              Keluar Mode Admin
            </Button>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3">
            <p className="text-[11px] text-slate-400 font-bold">Total Member</p>
            <p className="mt-0.5 font-display font-extrabold text-xl">{members.length}</p>
          </div>
          <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3">
            <p className="text-[11px] text-emerald-300 font-bold">Member Bestie+</p>
            <p className="mt-0.5 font-display font-extrabold text-xl text-emerald-400">
              {bestieCount}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3">
            <p className="text-[11px] text-amber-300 font-bold">QRIS Pending</p>
            <p className="mt-0.5 font-display font-extrabold text-xl text-amber-400">
              {pendingQrisCount}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-800/90 border border-slate-700 p-3">
            <p className="text-[11px] text-indigo-300 font-bold">Agenda Diet Bareng</p>
            <p className="mt-0.5 font-display font-extrabold text-xl">{db.sessions.length}</p>
          </div>
        </div>

        {adminNotice && (
          <div className="mt-3 rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-3 py-2 text-xs font-semibold text-emerald-200">
            {adminNotice}
          </div>
        )}
      </section>

      {/* Admin Sub-Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <button
          type="button"
          onClick={() => setTab("qris")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5",
            tab === "qris" ? "dy-grad text-white shadow-sm" : "text-slate-600",
          )}
        >
          <QrCode className="w-4 h-4 shrink-0" />
          <span className="truncate">Verifikasi QRIS</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("members")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5",
            tab === "members" ? "dy-grad text-white shadow-sm" : "text-slate-600",
          )}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span className="truncate">Member & Role</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("moderation")}
          className={cn(
            "py-2.5 px-2 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5",
            tab === "moderation" ? "dy-grad text-white shadow-sm" : "text-slate-600",
          )}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span className="truncate">Moderasi Circle</span>
        </button>
      </div>

      {/* TAB 1: QRIS ORDER VERIFICATION */}
      {tab === "qris" && (
        <section className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-extrabold text-brand-700">
                    {order.id}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase",
                      order.status === "paid" && "bg-emerald-100 text-emerald-700",
                      order.status === "pending" && "bg-amber-100 text-amber-700",
                      order.status === "expired" && "bg-rose-100 text-rose-700",
                    )}
                  >
                    {order.status}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-brand-700">
                    QRIS ONLY
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900">
                  {order.userName} • {formatIdr(order.amountIdr)} (
                  {order.planCycle === "monthly" ? "Bulanan" : "3 Bulan"})
                </p>
                <p className="text-[11px] text-slate-500">
                  Dibuat: {new Date(order.createdAt).toLocaleString("id-ID")}
                </p>
              </div>

              {order.status === "pending" && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleOrderStatus(order, "paid")}
                    className="h-9 px-3 rounded-xl bg-mint hover:bg-emerald-600 text-white font-bold text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve Lunas
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleOrderStatus(order, "expired")}
                    className="h-9 px-3 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Expired
                  </Button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: MEMBERS & ROLE MANAGEMENT */}
      {tab === "members" && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="rounded-3xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-indigo-50 grid place-items-center text-xl shrink-0">
                    {m.avatarEmoji}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display font-extrabold text-sm text-slate-900 truncate">
                      {m.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {m.city} • 🔥 {m.currentStreak} hari
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase shrink-0",
                    m.role === "admin"
                      ? "bg-indigo-100 text-brand-700"
                      : "bg-slate-100 text-slate-600",
                  )}
                >
                  {m.role}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleToggleMemberPlan(m)}
                  className={cn(
                    "h-8 rounded-xl text-xs font-bold",
                    m.planTier === "bestie_plus"
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 text-slate-700",
                  )}
                >
                  <Crown className="w-3.5 h-3.5" />
                  {m.planTier === "bestie_plus" ? "Bestie+ Aktif" : "Starter (Upgrade)"}
                </Button>

                <button
                  type="button"
                  onClick={() => void handleToggleMemberRole(m)}
                  className="text-[11px] font-bold text-brand-600 hover:underline"
                >
                  {m.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 3: CIRCLE BROADCAST & MODERATION */}
      {tab === "moderation" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-6 space-y-4">
            <form
              onSubmit={handleBroadcast}
              className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3"
            >
              <h2 className="font-display font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-brand-600" />
                Broadcast Pengumuman ke Group Chat Bestie+
              </h2>
              <textarea
                rows={3}
                value={broadcastInput}
                onChange={(e) => setBroadcastInput(e.target.value)}
                placeholder="Misal: 📊 Weekly Collage minggu ini sudah meluncur ke WA masing-masing ya!"
                className="w-full px-3 py-2.5 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <Button
                type="submit"
                className="w-full h-10 rounded-xl dy-grad text-white font-bold text-xs"
              >
                Kirim sebagai Admin Yukie 🛡️
              </Button>
            </form>

            <div className="rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2.5">
              <h3 className="font-display font-extrabold text-sm text-slate-900">
                Pesan Group Chat ({db.circleMessages.length})
              </h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {db.circleMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800">
                        {msg.senderEmoji} {msg.senderName} • {msg.timestamp}
                      </p>
                      <p className="text-slate-600 mt-0.5">{msg.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminDeleteCircleMessage(msg.id)}
                      title="Hapus pesan"
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
            <h2 className="font-display font-extrabold text-sm text-slate-900">
              Moderasi Agenda Diet Bareng ({db.sessions.length})
            </h2>
            <div className="space-y-2.5">
              {db.sessions.map((ses) => (
                <div
                  key={ses.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-slate-900">{ses.title}</p>
                    <p className="text-slate-500 mt-0.5">
                      {ses.location} • 👥 {ses.participantCount} ikut
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminDeleteChallenge(ses.id)}
                    title="Hapus agenda"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
