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

import { ADMIN_EMAIL, isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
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

export function AdminView() {
  const {
    db,
    supabaseConfigured,
    authUser,
    adminBroadcastMessage,
    adminDeleteCircleMessage,
    adminDeleteChallenge,
  } = useDietYuk();

  const [tab, setTab] = useState<AdminTab>("qris");
  const [members, setMembers] = useState<AdminMemberRecord[]>([]);
  const [orders, setOrders] = useState<AdminQrisOrderRecord[]>([]);
  const [broadcastInput, setBroadcastInput] = useState("");
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const isAdmin = Boolean(authUser && isAuthorizedAdminEmail(authUser.email));

  const loadRemoteAdminData = async () => {
    if (!supabaseConfigured || !authUser || !isAdmin) return;
    setLoadingRemote(true);
    const res = await fetchAdminOverviewFromSupabase();
    setLoadingRemote(false);
    setMembers(res.members);
    setOrders(res.orders);
  };

  useEffect(() => {
    if (isAdmin && supabaseConfigured) {
      void loadRemoteAdminData();
    }
  }, [isAdmin, supabaseConfigured]);

  if (!isAdmin) {
    return (
      <div className="py-12 px-4 flex items-center justify-center text-[#1A1A1A]">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#EDEDED] p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center">
            <Shield className="w-6 h-6 stroke-[1.75]" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-[#1A1A1A]">Akses Admin Dibatasi</h1>
            <p className="mt-2 text-xs text-[#8A8A8A] leading-relaxed">
              Halaman ini dikhususkan untuk email pemilik aplikasi (
              <code className="text-[#1A1A1A]">{ADMIN_EMAIL}</code>).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Link
              to="/login"
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-xs font-semibold text-white text-center transition"
            >
              Masuk Akun Admin
            </Link>
            <Link
              to="/"
              className="flex-1 py-2.5 px-4 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] text-center hover:bg-[#F7F7F7] transition"
            >
              Kembali ke Beranda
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
        ? `Order ${order.id} disetujui lunas untuk ${order.userName}.`
        : `Order ${order.id} ditandai kedaluwarsa.`,
    );
  };

  const handleToggleMemberPlan = async (member: AdminMemberRecord) => {
    const nextPlan = member.planTier === "bestie_plus" ? "starter" : "bestie_plus";
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, planTier: nextPlan } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { planTier: nextPlan });
    }
    setAdminNotice(`Paket ${member.name} diubah menjadi ${nextPlan.toUpperCase()}.`);
  };

  const handleToggleMemberRole = async (member: AdminMemberRecord) => {
    const nextRole = member.role === "admin" ? "user" : "admin";
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { role: nextRole });
    }
    setAdminNotice(`Role ${member.name} diubah menjadi ${nextRole.toUpperCase()}.`);
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!broadcastInput.trim()) return;
    adminBroadcastMessage(broadcastInput);
    setBroadcastInput("");
    setAdminNotice("Pengumuman resmi Admin terkirim ke Group Chat.");
  };

  const bestieCount = members.filter((m) => m.planTier === "bestie_plus").length;
  const pendingQrisCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Admin Hero Header */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E]" />
              ADMIN PANEL
            </span>
            <h1 className="mt-1 font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
              Halo, {db.user.name}
            </h1>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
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
                className="h-9 rounded-xl border border-[#EDEDED] bg-white hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold"
              >
                <RefreshCw
                  className={cn("w-3.5 h-3.5 stroke-[1.75]", loadingRemote && "animate-spin")}
                />
                Refresh
              </Button>
            )}
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white">
            <p className="text-xs text-[#8A8A8A]">Total Member</p>
            <p className="mt-1 font-display font-bold text-2xl text-[#1A1A1A]">{members.length}</p>
          </div>
          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white">
            <p className="text-xs text-[#8A8A8A]">Member Bestie+</p>
            <p className="mt-1 font-display font-bold text-2xl text-[#5A8F6E]">{bestieCount}</p>
          </div>
          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white">
            <p className="text-xs text-[#8A8A8A]">QRIS Pending</p>
            <p className="mt-1 font-display font-bold text-2xl text-[#1A1A1A]">
              {pendingQrisCount}
            </p>
          </div>
          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white">
            <p className="text-xs text-[#8A8A8A]">Agenda Diet Bareng</p>
            <p className="mt-1 font-display font-bold text-2xl text-[#1A1A1A]">
              {db.sessions.length}
            </p>
          </div>
        </div>

        {adminNotice && (
          <div className="p-3 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-xs font-medium text-[#1A1A1A]">
            {adminNotice}
          </div>
        )}
      </section>

      {/* Admin Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F7F7F7] border border-[#EDEDED]">
        <button
          type="button"
          onClick={() => setTab("qris")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5",
            tab === "qris" ? "bg-white text-[#1A1A1A] border border-[#EDEDED]" : "text-[#8A8A8A]",
          )}
        >
          <QrCode className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Verifikasi QRIS</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("members")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5",
            tab === "members"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED]"
              : "text-[#8A8A8A]",
          )}
        >
          <Users className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Member & Role</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("moderation")}
          className={cn(
            "py-2 px-2 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5",
            tab === "moderation"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED]"
              : "text-[#8A8A8A]",
          )}
        >
          <MessageCircle className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Moderasi</span>
        </button>
      </div>

      {/* TAB 1: QRIS */}
      {tab === "qris" && (
        <section className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#1A1A1A]">{order.id}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                    {order.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#1A1A1A]">
                  {order.userName} • {formatIdr(order.amountIdr)} (
                  {order.planCycle === "monthly" ? "Bulanan" : "3 Bulan"})
                </p>
                <p className="text-[11px] text-[#8A8A8A]">
                  {new Date(order.createdAt).toLocaleString("id-ID")}
                </p>
              </div>

              {order.status === "pending" && (
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => void handleOrderStatus(order, "paid")}
                    className="h-9 px-3 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
                  >
                    Setujui Lunas
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void handleOrderStatus(order, "expired")}
                    className="h-9 px-3 rounded-xl border-[#EDEDED] text-[#1A1A1A] hover:bg-[#F7F7F7] font-semibold text-xs"
                  >
                    Expired
                  </Button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      {/* TAB 2: MEMBERS */}
      {tab === "members" && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {members.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl bg-white border border-[#EDEDED] p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-sm text-[#1A1A1A]">{m.name}</p>
                  <p className="text-xs text-[#8A8A8A]">
                    {m.city} • Streak {m.currentStreak} hari
                  </p>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                  {m.role}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EDEDED]">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleToggleMemberPlan(m)}
                  className={cn(
                    "h-8 rounded-xl text-xs font-semibold border-[#EDEDED]",
                    m.planTier === "bestie_plus" ? "text-[#5A8F6E]" : "text-[#1A1A1A]",
                  )}
                >
                  {m.planTier === "bestie_plus" ? "Bestie+ Aktif" : "Starter"}
                </Button>

                <button
                  type="button"
                  onClick={() => void handleToggleMemberRole(m)}
                  className="text-xs font-semibold text-[#8A8A8A] hover:text-[#1A1A1A]"
                >
                  {m.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 3: MODERATION */}
      {tab === "moderation" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-6 space-y-4">
            <form
              onSubmit={handleBroadcast}
              className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3"
            >
              <h2 className="font-display font-bold text-sm text-[#1A1A1A] flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-[#8A8A8A] stroke-[1.75]" />
                Broadcast Pesan ke Circle
              </h2>
              <textarea
                rows={3}
                value={broadcastInput}
                onChange={(e) => setBroadcastInput(e.target.value)}
                placeholder="Tulis pengumuman resmi admin..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#EDEDED] text-xs focus:outline-none focus:border-[#5A8F6E]"
              />
              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
              >
                Kirim Pengumuman
              </Button>
            </form>

            <div className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                Pesan Group Chat ({db.circleMessages.length})
              </h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {db.circleMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-[#EDEDED] p-3 flex items-start justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#1A1A1A]">
                        {msg.senderName} • {msg.timestamp}
                      </p>
                      <p className="text-[#8A8A8A] mt-0.5">{msg.text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminDeleteCircleMessage(msg.id)}
                      title="Hapus pesan"
                      className="p-1 rounded-md text-[#8A8A8A] hover:text-[#1A1A1A]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="lg:col-span-6 rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3">
            <h2 className="font-display font-bold text-sm text-[#1A1A1A]">
              Agenda Diet Bareng ({db.sessions.length})
            </h2>
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
              {db.sessions.map((ses) => (
                <div
                  key={ses.id}
                  className="rounded-xl border border-[#EDEDED] p-3 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#1A1A1A]">{ses.title}</p>
                    <p className="text-[#8A8A8A] mt-0.5">
                      {ses.location} • {ses.participantCount} ikut
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminDeleteChallenge(ses.id)}
                    title="Hapus agenda"
                    className="p-1 rounded-md text-[#8A8A8A] hover:text-[#1A1A1A]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
