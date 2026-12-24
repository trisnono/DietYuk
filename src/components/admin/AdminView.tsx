import { Link } from "@tanstack/react-router";
import {
  Activity,
  ArrowUpDown,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Filter,
  Flame,
  HelpCircle,
  Megaphone,
  MessageCircle,
  QrCode,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  Users,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";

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

type AdminTab = "members" | "qris" | "activity" | "moderation";
type MemberFilter = "all" | "bestie_plus" | "starter" | "admin" | "user";

export function AdminView() {
  const {
    db,
    supabaseConfigured,
    authUser,
    adminBroadcastMessage,
    adminDeleteCircleMessage,
    adminDeleteChallenge,
  } = useDietYuk();

  const [tab, setTab] = useState<AdminTab>("members");
  const [members, setMembers] = useState<AdminMemberRecord[]>([]);
  const [orders, setOrders] = useState<AdminQrisOrderRecord[]>([]);
  const [broadcastInput, setBroadcastInput] = useState("");
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  // User management search & filters
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<MemberFilter>("all");
  const [processingUserId, setProcessingUserId] = useState<string | null>(null);

  const isAdmin = Boolean(
    authUser && (db.user.role === "admin" || isAuthorizedAdminEmail(authUser.email)),
  );

  const loadRemoteAdminData = async () => {
    if (!supabaseConfigured || !authUser || !isAdmin) return;
    setLoadingRemote(true);
    const res = await fetchAdminOverviewFromSupabase();
    setLoadingRemote(false);

    let effectiveMembers = res.members;
    // Jika profil admin yang sedang login belum termuat (misal sinkronisasi awal RLS),
    // sertakan profil admin aktif agar total pendaftar tidak 0 secara keliru.
    if (authUser && !effectiveMembers.some((m) => m.id === authUser.id)) {
      const currentAdminRecord: AdminMemberRecord = {
        id: authUser.id,
        name: db.user.name || "Pemilik DietYuk",
        avatarEmoji: db.user.avatarEmoji || "🥑",
        city: db.user.city || "Sekitar Kamu",
        role: "admin",
        planTier: db.user.planTier || "starter",
        currentStreak: db.streak.currentStreak || 0,
        createdAt: db.user.createdAt || new Date().toISOString(),
        whatsappNumber: db.user.whatsappNumber,
      };
      effectiveMembers = [currentAdminRecord, ...effectiveMembers];
    }

    setMembers(effectiveMembers);
    setOrders(res.orders);
  };

  useEffect(() => {
    if (isAdmin && supabaseConfigured) {
      void loadRemoteAdminData();
    } else if (isAdmin && !supabaseConfigured) {
      // Local fallback representation for UI preview
      setMembers([
        {
          id: db.user.id || "local-user-1",
          name: db.user.name || "Pemilik DietYuk",
          avatarEmoji: db.user.avatarEmoji || "🥑",
          city: db.user.city || "Jakarta",
          role: "admin",
          planTier: db.user.planTier || "bestie_plus",
          currentStreak: db.streak.currentStreak || 12,
          createdAt: new Date().toISOString(),
        },
        {
          id: "local-user-2",
          name: "Siti Rahma",
          avatarEmoji: "🥗",
          city: "Bandung",
          role: "user",
          planTier: "bestie_plus",
          currentStreak: 18,
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        },
        {
          id: "local-user-3",
          name: "Budi Santoso",
          avatarEmoji: "🏃",
          city: "Surabaya",
          role: "user",
          planTier: "starter",
          currentStreak: 4,
          createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        },
      ]);
      const localOrders =
        (db as { qrisOrders?: AdminQrisOrderRecord[] }).qrisOrders ?? [];
      setOrders(
        localOrders.map((o) => ({
          id: o.id,
          userId: o.userId,
          userName: db.user.name,
          planCycle: o.planCycle,
          amountIdr: o.amountIdr,
          status: o.status,
          createdAt: o.createdAt,
          expiresAt: o.expiresAt,
        })),
      );
    }
  }, [isAdmin, supabaseConfigured, db]);

  if (!isAdmin) {
    return (
      <div className="py-16 px-4 flex items-center justify-center text-[#1A1A1A]">
        <div className="w-full max-w-md rounded-2xl bg-white border border-[#EDEDED] p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] grid place-items-center">
            <ShieldAlert className="w-6 h-6 text-[#DC2626] stroke-[1.75]" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-[#1A1A1A]">Akses Admin Dibatasi</h1>
            <p className="mt-2 text-xs text-[#8A8A8A] leading-relaxed">
              Halaman ini dilindungi dan hanya dapat diakses oleh akun dengan role{" "}
              <code className="text-[#1A1A1A] font-semibold bg-[#F7F7F7] px-1.5 py-0.5 rounded border border-[#EDEDED]">
                admin
              </code>{" "}
              atau email resmi pemilik aplikasi (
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
        ? `Order #${order.id} berhasil disetujui lunas untuk ${order.userName}. Paket Bestie+ diaktifkan!`
        : `Order #${order.id} ditandai kedaluwarsa.`,
    );
  };

  const handleToggleMemberPlan = async (member: AdminMemberRecord) => {
    const nextPlan = member.planTier === "bestie_plus" ? "starter" : "bestie_plus";
    setProcessingUserId(member.id);
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, planTier: nextPlan } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { planTier: nextPlan });
    }
    setProcessingUserId(null);
    setAdminNotice(
      `Paket member ${member.name} berhasil diubah menjadi ${nextPlan === "bestie_plus" ? "Bestie+ VIP" : "Paket Starter"}.`,
    );
  };

  const handleToggleMemberRole = async (member: AdminMemberRecord) => {
    const nextRole = member.role === "admin" ? "user" : "admin";
    setProcessingUserId(member.id);
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: nextRole } : m)));
    if (supabaseConfigured && authUser) {
      await adminUpdateMemberInSupabase(member.id, { role: nextRole });
    }
    setProcessingUserId(null);
    setAdminNotice(
      `Hak akses akun ${member.name} berhasil diperbarui menjadi ${nextRole.toUpperCase()}.`,
    );
  };

  const handleBroadcast = (e: FormEvent) => {
    e.preventDefault();
    if (!broadcastInput.trim()) return;
    adminBroadcastMessage(broadcastInput);
    setBroadcastInput("");
    setAdminNotice("Pengumuman resmi Admin berhasil dikirim ke seluruh member.");
  };

  // Metrics computation
  const totalUsersCount = members.length;
  const bestieCount = members.filter((m) => m.planTier === "bestie_plus").length;
  const pendingOrders = orders.filter((o) => o.status === "pending" || o.status === "unpaid");
  const paidOrders = orders.filter((o) => o.status === "paid");
  const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.amountIdr || 0), 0);

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        (m.email && m.email.toLowerCase().includes(q)) ||
        m.city.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        (m.whatsappNumber && m.whatsappNumber.includes(q));

      if (!matchSearch) return false;

      if (filterStatus === "bestie_plus") return m.planTier === "bestie_plus";
      if (filterStatus === "starter") return m.planTier === "starter";
      if (filterStatus === "admin") return m.role === "admin";
      if (filterStatus === "user") return m.role === "user";
      return true;
    });
  }, [members, searchQuery, filterStatus]);

  // Unified recent activity timeline
  const recentActivities = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      desc: string;
      time: string;
      badge: string;
      badgeColor: string;
    }> = [];

    // Orders activity
    orders.forEach((o) => {
      items.push({
        id: `order-${o.id}`,
        title: `Transaksi Pembayaran #${o.id}`,
        desc: `${o.userName} — ${formatIdr(o.amountIdr)} (${o.planCycle === "monthly" ? "Bulanan" : "3 Bulan"})`,
        time: o.createdAt,
        badge: o.status.toUpperCase(),
        badgeColor:
          o.status === "paid"
            ? "bg-[#5A8F6E]/15 text-[#5A8F6E] border-[#5A8F6E]/20"
            : o.status === "pending"
              ? "bg-[#E08A3C]/15 text-[#E08A3C] border-[#E08A3C]/20"
              : "bg-[#8A8A8A]/15 text-[#8A8A8A] border-[#EDEDED]",
      });
    });

    // Recent registered members activity
    members.forEach((m) => {
      if (m.createdAt) {
        items.push({
          id: `member-${m.id}`,
          title: `Pengguna Terdaftar: ${m.name}`,
          desc: `${m.city} • Role: ${m.role.toUpperCase()} • Paket: ${m.planTier === "bestie_plus" ? "Bestie+ VIP" : "Starter"}`,
          time: m.createdAt,
          badge: m.role === "admin" ? "ADMIN" : "NEW USER",
          badgeColor:
            m.role === "admin"
              ? "bg-[#1A1A1A] text-white border-transparent"
              : "bg-[#F7F7F7] text-[#1A1A1A] border-[#EDEDED]",
        });
      }
    });

    return items
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 20);
  }, [orders, members]);

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* Admin Hero Header & Quick Stats */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#1A1A1A] text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E]" />
                SUPER ADMIN
              </span>
              <span className="text-xs text-[#8A8A8A]">
                Role: <strong className="text-[#1A1A1A] uppercase">{db.user.role}</strong>
              </span>
            </div>
            <h1 className="mt-1 font-display font-bold text-xl sm:text-2xl text-[#1A1A1A]">
              Dashboard Pemilik Website
            </h1>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Kontrol penuh database Supabase, monitoring transaksi Mayar.id, dan manajemen role pengguna.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {supabaseConfigured && authUser && (
              <Button
                type="button"
                size="sm"
                disabled={loadingRemote}
                onClick={() => void loadRemoteAdminData()}
                className="h-9 rounded-xl border border-[#EDEDED] bg-white hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw
                  className={cn("w-3.5 h-3.5 stroke-[1.75]", loadingRemote && "animate-spin")}
                />
                Muat Ulang Data
              </Button>
            )}
          </div>
        </div>

        {/* 4 Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#8A8A8A] mb-1">
              <span>Total Pengguna</span>
              <Users className="w-4 h-4 text-[#8A8A8A]" />
            </div>
            <p className="font-display font-bold text-2xl text-[#1A1A1A]">{totalUsersCount}</p>
            <p className="text-[11px] text-[#8A8A8A] mt-0.5">Semua profil terdaftar</p>
          </div>

          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#8A8A8A] mb-1">
              <span>Langganan Aktif</span>
              <Crown className="w-4 h-4 text-[#5A8F6E]" />
            </div>
            <p className="font-display font-bold text-2xl text-[#5A8F6E]">{bestieCount}</p>
            <p className="text-[11px] text-[#8A8A8A] mt-0.5">Member Bestie+ VIP</p>
          </div>

          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#8A8A8A] mb-1">
              <span>Order Belum Dibayar</span>
              <Clock className="w-4 h-4 text-[#E08A3C]" />
            </div>
            <p className="font-display font-bold text-2xl text-[#E08A3C]">
              {pendingOrders.length}
            </p>
            <p className="text-[11px] text-[#8A8A8A] mt-0.5">Menunggu konfirmasi</p>
          </div>

          <div className="rounded-xl border border-[#EDEDED] p-4 bg-white shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#8A8A8A] mb-1">
              <span>Omzet Lunas</span>
              <CheckCircle2 className="w-4 h-4 text-[#5A8F6E]" />
            </div>
            <p className="font-display font-bold text-xl text-[#1A1A1A] truncate">
              {formatIdr(totalRevenue)}
            </p>
            <p className="text-[11px] text-[#8A8A8A] mt-0.5">{paidOrders.length} transaksi lunas</p>
          </div>
        </div>

        {adminNotice && (
          <div className="p-3.5 rounded-xl bg-[#5A8F6E]/10 border border-[#5A8F6E]/30 text-xs font-semibold text-[#5A8F6E] flex items-center justify-between gap-2">
            <span>{adminNotice}</span>
            <button
              type="button"
              onClick={() => setAdminNotice(null)}
              className="text-[#5A8F6E] hover:text-[#1A1A1A] text-xs font-bold"
            >
              ✕
            </button>
          </div>
        )}
      </section>

      {/* Admin Tab Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-[#F7F7F7] border border-[#EDEDED]">
        <button
          type="button"
          onClick={() => setTab("members")}
          className={cn(
            "py-2.5 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer",
            tab === "members"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED] shadow-xs"
              : "text-[#8A8A8A] hover:text-[#1A1A1A]",
          )}
        >
          <UserCog className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Kelola Pengguna ({members.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("qris")}
          className={cn(
            "py-2.5 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer",
            tab === "qris"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED] shadow-xs"
              : "text-[#8A8A8A] hover:text-[#1A1A1A]",
          )}
        >
          <QrCode className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>
            Transaksi Mayar {pendingOrders.length > 0 && `(${pendingOrders.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setTab("activity")}
          className={cn(
            "py-2.5 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer",
            tab === "activity"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED] shadow-xs"
              : "text-[#8A8A8A] hover:text-[#1A1A1A]",
          )}
        >
          <Activity className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Aktivitas Terbaru</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("moderation")}
          className={cn(
            "py-2.5 px-3 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer",
            tab === "moderation"
              ? "bg-white text-[#1A1A1A] border border-[#EDEDED] shadow-xs"
              : "text-[#8A8A8A] hover:text-[#1A1A1A]",
          )}
        >
          <MessageCircle className="w-3.5 h-3.5 stroke-[1.75]" />
          <span>Moderasi Komunitas</span>
        </button>
      </div>

      {/* TAB 1: USER MANAGEMENT (TABEL PENGGUNA DENGAN PENCARIAN & FILTER) */}
      {tab === "members" && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#5A8F6E]" />
                Tabel Manajemen Pengguna
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Cari member, ubah role otorisasi (User / Admin), atau atur status paket langganan.
              </p>
            </div>

            {/* Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, kota, id..."
                  className="pl-9 pr-3 py-2 w-full sm:w-56 text-xs rounded-xl border border-[#EDEDED] bg-white focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <div className="relative flex items-center">
                <Filter className="w-3.5 h-3.5 text-[#8A8A8A] absolute left-3 pointer-events-none" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as MemberFilter)}
                  className="pl-8 pr-6 py-2 text-xs rounded-xl border border-[#EDEDED] bg-white text-[#1A1A1A] font-medium focus:outline-none focus:border-[#5A8F6E] cursor-pointer"
                >
                  <option value="all">Semua Status</option>
                  <option value="bestie_plus">Paket Bestie+ VIP</option>
                  <option value="starter">Paket Starter</option>
                  <option value="admin">Role Admin</option>
                  <option value="user">Role User Biasa</option>
                </select>
              </div>
            </div>
          </div>

          {/* User Table */}
          <div className="overflow-x-auto border border-[#EDEDED] rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F7F7F7] text-[#8A8A8A] font-semibold border-b border-[#EDEDED]">
                <tr>
                  <th className="py-3 px-4">Pengguna</th>
                  <th className="py-3 px-3">Role Sistem</th>
                  <th className="py-3 px-3">Paket Langganan</th>
                  <th className="py-3 px-3">Streak</th>
                  <th className="py-3 px-3">Terdaftar</th>
                  <th className="py-3 px-4 text-right">Aksi Manajemen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDEDED]">
                {filteredMembers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-[#8A8A8A]">
                      Tidak ada pengguna yang cocok dengan pencarian atau filter.
                    </td>
                  </tr>
                ) : (
                  filteredMembers.map((m) => {
                    const isCurrentUser = authUser?.id === m.id;
                    const isProcessing = processingUserId === m.id;

                    return (
                      <tr key={m.id} className="hover:bg-[#FAFAFA] transition">
                        {/* Member Identity */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-base grid place-items-center shrink-0">
                              {m.avatarEmoji || "🥑"}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-[#1A1A1A] truncate flex items-center gap-1.5">
                                {m.name}
                                {isCurrentUser && (
                                  <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-md bg-[#5A8F6E]/10 text-[#5A8F6E]">
                                    Akun Anda
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-[#8A8A8A] truncate">
                                {m.email ? `${m.email} • ` : ""}{m.city} {m.whatsappNumber ? `• ${m.whatsappNumber}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Role Column */}
                        <td className="py-3 px-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full border",
                              m.role === "admin"
                                ? "bg-[#1A1A1A] text-white border-transparent"
                                : "bg-[#F7F7F7] text-[#1A1A1A] border-[#EDEDED]",
                            )}
                          >
                            {m.role === "admin" && <Shield className="w-3 h-3 text-[#5A8F6E]" />}
                            {m.role.toUpperCase()}
                          </span>
                        </td>

                        {/* Plan Tier Column */}
                        <td className="py-3 px-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border",
                              m.planTier === "bestie_plus"
                                ? "bg-[#5A8F6E]/10 text-[#5A8F6E] border-[#5A8F6E]/30"
                                : "bg-[#F7F7F7] text-[#8A8A8A] border-[#EDEDED]",
                            )}
                          >
                            {m.planTier === "bestie_plus" ? (
                              <>
                                <Crown className="w-3 h-3 text-[#5A8F6E]" />
                                Bestie+ VIP
                              </>
                            ) : (
                              "Starter"
                            )}
                          </span>
                        </td>

                        {/* Streak Column */}
                        <td className="py-3 px-3">
                          <div className="inline-flex items-center gap-1 font-semibold text-[#1A1A1A]">
                            <Flame className="w-3.5 h-3.5 text-[#E08A3C]" />
                            <span>{m.currentStreak} hari</span>
                          </div>
                        </td>

                        {/* Created At Column */}
                        <td className="py-3 px-3 text-[#8A8A8A] text-[11px]">
                          {m.createdAt
                            ? new Date(m.createdAt).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "-"}
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isProcessing}
                              onClick={() => void handleToggleMemberPlan(m)}
                              className="h-7 px-2.5 rounded-lg border-[#EDEDED] text-[11px] font-semibold hover:bg-[#F7F7F7] cursor-pointer"
                              title="Ganti paket Starter / Bestie+"
                            >
                              {m.planTier === "bestie_plus" ? "Set Starter" : "Set VIP"}
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isProcessing}
                              onClick={() => void handleToggleMemberRole(m)}
                              className={cn(
                                "h-7 px-2.5 rounded-lg text-[11px] font-semibold border-[#EDEDED] hover:bg-[#F7F7F7] cursor-pointer",
                                m.role === "admin"
                                  ? "text-[#DC2626] hover:bg-[#FEE2E2]/30"
                                  : "text-[#1A1A1A]",
                              )}
                              title="Ubah wewenang pengguna"
                            >
                              {m.role === "admin" ? "Jadikan User" : "Jadikan Admin"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-xs text-[#8A8A8A] pt-1">
            <span>
              Menampilkan <strong>{filteredMembers.length}</strong> dari {members.length} pengguna
            </span>
            <span className="text-[11px]">Semua pendaftaran publik otomatis role = 'user'</span>
          </div>
        </section>
      )}

      {/* TAB 2: TRANSAKSI MAYAR & PEMBAYARAN */}
      {tab === "qris" && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[#5A8F6E]" />
                  Transaksi Pembayaran Mayar.id
                </h2>
                <p className="text-xs text-[#8A8A8A] mt-0.5">
                  Pantau transaksi Mayar.id otomatis atau verifikasi manual order berlangganan
                  Bestie+ VIP.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED]">
                Total Order: {orders.length}
              </span>
            </div>

            {orders.length === 0 ? (
              <div className="py-12 text-center text-[#8A8A8A] text-xs">
                Belum ada transaksi pembayaran yang masuk.
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#EDEDED] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#1A1A1A]/20 transition"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#1A1A1A]">
                          #{order.id}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border",
                            order.status === "paid"
                              ? "bg-[#5A8F6E]/10 text-[#5A8F6E] border-[#5A8F6E]/30"
                              : order.status === "pending" || order.status === "unpaid"
                                ? "bg-[#E08A3C]/10 text-[#E08A3C] border-[#E08A3C]/30"
                                : "bg-[#F7F7F7] text-[#8A8A8A] border-[#EDEDED]",
                          )}
                        >
                          {order.status === "paid"
                            ? "LUNAS (AKTIF)"
                            : order.status === "pending" || order.status === "unpaid"
                              ? "BELUM DIBAYAR"
                              : "EXPIRED"}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-[#1A1A1A]">
                        {order.userName} • {formatIdr(order.amountIdr)} (
                        {order.planCycle === "monthly" ? "Paket 1 Bulan" : "Paket 3 Bulan"})
                      </p>
                      <p className="text-[11px] text-[#8A8A8A]">
                        Dibuat: {new Date(order.createdAt).toLocaleString("id-ID")} • ID User:{" "}
                        <code className="text-[#1A1A1A]">{order.userId.slice(0, 8)}...</code>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {order.status === "pending" || order.status === "unpaid" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => void handleOrderStatus(order, "paid")}
                            className="h-8 px-3 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            Setujui Lunas
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => void handleOrderStatus(order, "expired")}
                            className="h-8 px-3 rounded-xl border-[#EDEDED] text-[#1A1A1A] hover:bg-[#F7F7F7] font-semibold text-xs cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5 mr-1 text-[#8A8A8A]" />
                            Tandai Expired
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-[#8A8A8A] font-medium">Status Terkunci</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: AKTIVITAS TERBARU (TIMELINE LOG AKTIVITAS) */}
      {tab === "activity" && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#5A8F6E]" />
                Log Aktivitas Terbaru
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Riwayat transaksi pembayaran, pendaftaran akun baru, dan perubahan status pengguna.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {recentActivities.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8A8A8A]">
                Belum ada aktivitas yang tercatat.
              </div>
            ) : (
              recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-[#EDEDED] p-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFAFA] transition"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#F7F7F7] border border-[#EDEDED] flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-4 h-4 text-[#8A8A8A]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-xs text-[#1A1A1A] truncate">{act.title}</p>
                      <p className="text-[11px] text-[#8A8A8A] truncate mt-0.5">{act.desc}</p>
                      <p className="text-[10px] text-[#8A8A8A] mt-1">
                        {new Date(act.time).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0",
                      act.badgeColor,
                    )}
                  >
                    {act.badge}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 4: MODERASI KOMUNITAS & BROADCAST */}
      {tab === "moderation" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-6 space-y-4">
            <form
              onSubmit={handleBroadcast}
              className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3"
            >
              <h2 className="font-display font-bold text-sm text-[#1A1A1A] flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-[#5A8F6E] stroke-[1.75]" />
                Kirim Pengumuman Admin ke Komunitas
              </h2>
              <p className="text-xs text-[#8A8A8A]">
                Pesan ini akan disematkan sebagai pengumuman resmi bertanda centang admin.
              </p>
              <textarea
                rows={3}
                value={broadcastInput}
                onChange={(e) => setBroadcastInput(e.target.value)}
                placeholder="Tulis pesan pengumuman resmi dari admin..."
                className="w-full px-3 py-2.5 rounded-xl border border-[#EDEDED] text-xs focus:outline-none focus:border-[#5A8F6E]"
              />
              <Button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs cursor-pointer"
              >
                Kirim Pengumuman
              </Button>
            </form>

            <div className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                Pesan Group Chat Komunitas ({db.circleMessages.length})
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
                      title="Hapus pesan dari chat"
                      className="p-1 rounded-md text-[#8A8A8A] hover:text-[#DC2626] transition cursor-pointer"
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
                      {ses.location} • {ses.participantCount} peserta
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminDeleteChallenge(ses.id)}
                    title="Hapus agenda ini"
                    className="p-1 rounded-md text-[#8A8A8A] hover:text-[#DC2626] transition cursor-pointer"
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
