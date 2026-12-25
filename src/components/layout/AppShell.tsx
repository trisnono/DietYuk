import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  Camera,
  Crown,
  Dumbbell,
  Flame,
  Home,
  LogIn,
  Shield,
  User,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { AppFooter } from "@/components/layout/AppFooter";
import { YukieSidebarBubble } from "@/components/layout/YukieSidebarBubble";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn, getUserInitials } from "@/lib/utils";

interface NavItem {
  to: "/" | "/track" | "/circle" | "/bestie" | "/yukie" | "/profile";
  label: string;
  shortLabel: string;
  icon: typeof Home;
  badge?: string;
}

export function AppShell({
  children,
  title,
  hideBottomNav = false,
  hideMobileHeader = false,
  hideDesktopHeader = false,
}: {
  children: ReactNode;
  title?: string;
  hideBottomNav?: boolean;
  hideMobileHeader?: boolean;
  hideDesktopHeader?: boolean;
}) {
  const { db, authUser, progressRatioLabel } = useDietYuk();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const mobileNavItems: NavItem[] = [
    { to: "/", label: "Program Olahraga", shortLabel: "Program", icon: Flame },
    {
      to: "/track",
      label: "Catat Makan",
      shortLabel: "Catat",
      icon: Dumbbell,
      badge: progressRatioLabel,
    },
    { to: "/yukie", label: "Yukie AI Coach", shortLabel: "Yukie", icon: Bot },
    { to: "/circle", label: "Diet Bareng", shortLabel: "Circle", icon: Users },
    { to: "/profile", label: "Profil & Target", shortLabel: "Profil", icon: User },
  ];
  const navItems: NavItem[] = [
    ...mobileNavItems,
    {
      to: "/bestie",
      label: "Paket VIP",
      shortLabel: "VIP",
      icon: Crown,
      ...(isBestiePlus ? { badge: "Aktif" } : {}),
    },
  ];

  const isAdmin = Boolean(
    authUser && (db.user.role === "admin" || isAuthorizedAdminEmail(authUser.email)),
  );
  const displayName = authUser ? db.user.fullName || db.user.name : "Mode Tamu";
  const planLabel = authUser
    ? isBestiePlus
      ? "Paket VIP"
      : "Paket Gratis"
    : "Belum Login";
  const initials = authUser ? getUserInitials(displayName) : "T";

  return (
    <div className="min-h-dvh bg-white text-[#1A1A1A] overflow-x-hidden">
      <div className="mx-auto w-full max-w-6xl lg:px-6 lg:py-6 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col sticky top-6 rounded-2xl bg-white border border-[#EDEDED] p-5 min-h-[calc(100dvh-3rem)] justify-between">
          <div className="space-y-6">
            {/* App Brand */}
            <Link to="/" className="flex items-center gap-3 px-1">
              <span className="w-8 h-8 rounded-lg bg-[#5A8F6E] text-white font-display font-bold text-sm grid place-items-center shrink-0">
                D
              </span>
              <div className="min-w-0">
                <span className="font-display font-bold text-base tracking-tight text-[#1A1A1A] block leading-none">
                  DietYuk
                </span>
                <span className="text-[11px] font-medium text-[#8A8A8A]">with Yukie AI</span>
              </div>
            </Link>

            {/* User Profile Pill */}
            <Link
              to="/profile"
              className="rounded-xl bg-white hover:bg-[#F7F7F7] border border-[#EDEDED] p-3 flex items-center justify-between gap-2 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-full bg-[#5A8F6E] text-white font-display font-bold text-xs grid place-items-center shrink-0">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1A1A1A] truncate">{displayName}</p>
                  <p className="text-[11px] text-[#8A8A8A] truncate">{planLabel}</p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold shrink-0">
                <Flame className="w-3.5 h-3.5 text-[#8A8A8A]" />
                <span>{db.streak.currentStreak}</span>
              </div>
            </Link>

            {/* Main Navigation */}
            <nav aria-label="Navigasi desktop DietYuk">
              <ul className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors",
                          isActive
                            ? "bg-[#5A8F6E]/10 text-[#5A8F6E] font-semibold"
                            : "text-[#8A8A8A] hover:text-[#1A1A1A] hover:bg-[#F7F7F7]",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "w-4 h-4 stroke-[1.75]",
                              isActive ? "text-[#5A8F6E]" : "text-[#8A8A8A]",
                            )}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={cn(
                              "text-[11px] font-semibold px-2 py-0.5 rounded-full border",
                              isActive
                                ? "bg-white text-[#5A8F6E] border-[#5A8F6E]/20"
                                : "bg-[#F7F7F7] text-[#8A8A8A] border-[#EDEDED]",
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Sapaan & Insight Harian Yukie AI (Opsi A) */}
            <YukieSidebarBubble />
          </div>

          {/* Account & Role Footer */}
          <div className="space-y-1 pt-3 border-t border-[#EDEDED]">
            <Link
              to="/login"
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition",
                pathname.startsWith("/login")
                  ? "bg-[#5A8F6E]/10 text-[#5A8F6E] font-semibold"
                  : "text-[#8A8A8A] hover:text-[#1A1A1A] hover:bg-[#F7F7F7]",
              )}
            >
              <LogIn className="w-4 h-4 text-[#8A8A8A] shrink-0 stroke-[1.75]" />
              <span className="truncate">
                {authUser ? `Akun (${authUser.email ?? db.user.name})` : "Masuk / Daftar"}
              </span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition",
                  pathname.startsWith("/admin")
                    ? "bg-[#1A1A1A] text-white font-semibold"
                    : "text-[#8A8A8A] hover:text-[#1A1A1A] hover:bg-[#F7F7F7]",
                )}
              >
                <Shield className="w-4 h-4 text-[#8A8A8A] shrink-0 stroke-[1.75]" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="min-w-0 flex flex-col min-h-dvh lg:min-h-[calc(100dvh-3rem)]">
          {/* Clean Mobile Header (< lg) */}
          {!hideMobileHeader && (
            <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EDEDED] px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
              <Link to="/" className="flex items-center gap-2.5 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-[#5A8F6E] text-white font-display font-bold text-xs grid place-items-center shrink-0">
                  D
                </span>
                <div className="min-w-0">
                  <span className="font-display font-bold text-base tracking-tight text-[#1A1A1A] block leading-tight truncate">
                    {title ?? "DietYuk"}
                  </span>
                  <p className="text-[11px] text-[#8A8A8A] truncate">{planLabel}</p>
                </div>
              </Link>

              <div className="flex items-center gap-2 shrink-0">
                {isAdmin && (
                  <Link
                    to="/admin"
                    title="Admin Panel"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1A1A1A] text-white text-[11px] font-bold shadow-xs transition hover:bg-black"
                  >
                    <Shield className="w-3 h-3 text-[#5A8F6E]" />
                    <span>Admin</span>
                  </Link>
                )}

                <div
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A] text-xs font-semibold"
                  title="Streak aktif"
                >
                  <Flame className="w-3.5 h-3.5 text-[#8A8A8A]" />
                  <span>{db.streak.currentStreak}</span>
                </div>

                <Link
                  to="/profile"
                  title={authUser ? `Profil: ${db.user.fullName || db.user.name}` : "Profil Saya"}
                  className="w-7 h-7 rounded-full bg-[#5A8F6E] text-white font-display font-bold text-xs grid place-items-center"
                >
                  {initials}
                </Link>
              </div>
            </header>
          )}

          {/* Clean Desktop Header (lg+) */}
          {!hideDesktopHeader && (
            <header className="hidden lg:flex items-center justify-between gap-4 mb-6 px-1">
              <div>
                <h1 className="font-display font-bold text-2xl tracking-tight text-[#1A1A1A]">
                  {title ?? "Beranda"}
                </h1>
                <p className="text-xs text-[#8A8A8A] mt-0.5">
                  Makan enak, badan enak, jepret 3x sehari bareng bestie
                </p>
              </div>

              <div className="flex items-center gap-2">
                {isAdmin && !pathname.startsWith("/admin") && (
                  <Link
                    to="/admin"
                    className="px-3.5 py-2 rounded-xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-semibold transition inline-flex items-center gap-1.5 shadow-xs"
                  >
                    <Shield className="w-3.5 h-3.5 text-[#5A8F6E] stroke-[1.75]" />
                    <span>Admin Panel</span>
                  </Link>
                )}
                {pathname.startsWith("/track") && (
                  <Link
                    to="/track"
                    className="px-4 py-2 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold transition inline-flex items-center gap-1.5"
                  >
                    <Camera className="w-3.5 h-3.5 stroke-[1.75]" />
                    Jepret Foto ({progressRatioLabel})
                  </Link>
                )}
              </div>
            </header>
          )}

          {/* Page Body */}
          <main
            className={cn(
              "flex-1 w-full mx-auto max-w-3xl lg:max-w-none px-4 sm:px-6 lg:px-0 pt-4 lg:pt-0 flex flex-col justify-between",
              hideBottomNav ? "pb-8" : "pb-24 lg:pb-6",
            )}
          >
            <div>{children}</div>
            <AppFooter isAdmin={isAdmin} />
          </main>

          {/* Mobile Bottom Navigation (< lg) */}
          {!hideBottomNav && (
            <nav
              aria-label="Navigasi utama DietYuk"
              className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#EDEDED] px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2"
            >
              <ul className="mx-auto max-w-lg grid grid-cols-5 items-center gap-0.5">
                {mobileNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "relative flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-xl text-[10px] font-medium transition-colors",
                          isActive
                            ? "text-[#5A8F6E] font-semibold"
                            : "text-[#8A8A8A] hover:text-[#1A1A1A]",
                        )}
                      >
                        <div className="relative flex items-center justify-center w-6 h-6">
                          <Icon
                            className={cn(
                              "w-5 h-5 stroke-[1.75]",
                              isActive ? "text-[#5A8F6E]" : "text-[#8A8A8A]",
                            )}
                          />
                          {item.badge && (
                            <span
                              className={cn(
                                "absolute -top-1.5 left-4 text-[8px] font-bold px-1 py-[1px] rounded-full leading-none border whitespace-nowrap shadow-2xs",
                                isActive
                                  ? "bg-[#5A8F6E] text-white border-white"
                                  : "bg-white text-[#666666] border-[#E0E0E0]",
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className="truncate max-w-full">{item.shortLabel}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
