import { Link, useRouterState } from "@tanstack/react-router";
import { Bot, Camera, Crown, Flame, Home, LogIn, Shield, User, Users } from "lucide-react";
import type { ReactNode } from "react";

import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { AppFooter } from "@/components/layout/AppFooter";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn, getUserInitials } from "@/lib/utils";

interface NavItem {
  to: "/" | "/track" | "/circle" | "/yukie" | "/bestie" | "/profile";
  label: string;
  icon: typeof Home;
  badge?: string;
}

export function AppShell({
  children,
  title,
  hideBottomNav = false,
}: {
  children: ReactNode;
  title?: string;
  hideBottomNav?: boolean;
}) {
  const { db, authUser, progressRatioLabel } = useDietYuk();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const navItems: NavItem[] = [
    { to: "/", label: "Beranda", icon: Home },
    { to: "/track", label: "Jepret", icon: Camera, badge: progressRatioLabel },
    { to: "/circle", label: "Circle", icon: Users },
    { to: "/yukie", label: "Yukie AI", icon: Bot },
    { to: "/bestie", label: "Bestie+", icon: Crown },
    { to: "/profile", label: "Profil", icon: User },
  ];

  const isBestiePlus = db.user.planTier === "bestie_plus";
  const isAdmin = Boolean(authUser && isAuthorizedAdminEmail(authUser.email));
  const initials = getUserInitials(db.user.name);

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 overflow-x-hidden">
      <div className="mx-auto w-full max-w-6xl lg:px-6 lg:py-6 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col sticky top-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs p-4 min-h-[calc(100dvh-3rem)] justify-between">
          <div className="space-y-5">
            {/* App Brand */}
            <Link to="/" className="flex items-center gap-2.5 px-1">
              <span className="dy-grad w-9 h-9 rounded-xl grid place-items-center text-white font-display font-extrabold text-base shadow-sm shrink-0">
                D
              </span>
              <div className="min-w-0">
                <span className="font-display font-extrabold text-lg tracking-tight text-slate-900 block leading-none">
                  DietYuk
                </span>
                <span className="text-[11px] font-medium text-slate-500">with Yukie AI</span>
              </div>
            </Link>

            {/* User Profile Pill */}
            <Link
              to="/profile"
              className="rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 p-3 flex items-center justify-between gap-2 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full dy-grad text-white font-display font-extrabold text-xs grid place-items-center shrink-0">
                  {initials}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 truncate">{db.user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {isBestiePlus ? "Bestie+ VIP" : "Gratis"}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold shrink-0">
                <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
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
                          "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all",
                          isActive
                            ? "dy-grad text-white font-bold shadow-sm"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "w-4 h-4",
                              item.to === "/bestie" && !isActive && "text-slate-500",
                            )}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={cn(
                              "text-[11px] font-bold px-2 py-0.5 rounded-full",
                              isActive
                                ? "bg-white text-indigo-700"
                                : "bg-indigo-50 border border-indigo-100/60 text-indigo-700",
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
          </div>

          {/* Account & Role Footer */}
          <div className="space-y-1 pt-3 border-t border-slate-100">
            <Link
              to="/login"
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition",
                pathname.startsWith("/login")
                  ? "bg-indigo-50 text-indigo-700 font-bold"
                  : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <LogIn className="w-4 h-4 text-indigo-600 shrink-0" />
              <span className="truncate">
                {authUser ? `Akun (${authUser.email ?? db.user.name})` : "Masuk / Daftar"}
              </span>
            </Link>

            {isAdmin && (
              <Link
                to="/admin"
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition",
                  pathname.startsWith("/admin")
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:bg-slate-100",
                )}
              >
                <Shield className="w-4 h-4 text-indigo-600 shrink-0" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="min-w-0 flex flex-col min-h-dvh lg:min-h-[calc(100dvh-3rem)]">
          {/* Clean Mobile Header (< lg) */}
          <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <span className="dy-grad w-8 h-8 rounded-xl grid place-items-center text-white font-display font-extrabold text-sm shrink-0">
                D
              </span>
              <div className="min-w-0">
                <span className="font-display font-extrabold text-base tracking-tight text-slate-900 block leading-tight truncate">
                  {title ?? "DietYuk"}
                </span>
                <p className="text-[11px] text-slate-500 truncate">
                  {isBestiePlus ? "Bestie+ VIP" : "Gratis"}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-2 shrink-0">
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80 text-slate-800 text-xs font-bold"
                title="Streak aktif"
              >
                <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                <span>{db.streak.currentStreak}</span>
              </div>

              <Link
                to="/profile"
                title={authUser ? `Profil: ${db.user.fullName || db.user.name}` : "Profil Saya"}
                className="w-8 h-8 rounded-full dy-grad text-white font-display font-extrabold text-xs grid place-items-center shadow-xs"
              >
                {initials}
              </Link>
            </div>
          </header>

          {/* Clean Desktop Header (lg+) */}
          <header className="hidden lg:flex items-center justify-between gap-4 mb-5 px-1">
            <div>
              <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
                {title ?? "Beranda"}
              </h1>
              <p className="text-xs text-slate-500">
                Makan enak, badan enak, jepret 3x sehari bareng bestie ✨
              </p>
            </div>

            {!pathname.startsWith("/track") && (
              <Link
                to="/track"
                className="px-4 py-2 rounded-xl dy-grad text-white text-xs font-bold shadow-sm hover:opacity-95 transition inline-flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                Jepret Foto ({progressRatioLabel})
              </Link>
            )}
          </header>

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
              className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5"
            >
              <ul className="mx-auto max-w-lg grid grid-cols-6 items-center gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                  const isCenterCamera = item.to === "/track";

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "relative flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-2xl text-[11px] font-semibold transition-all",
                          isActive
                            ? isCenterCamera
                              ? "text-white"
                              : "text-brand-600 bg-indigo-50/90"
                            : "text-slate-500 hover:text-slate-800 hover:bg-slate-100/70",
                          isCenterCamera && isActive && "dy-grad shadow-md shadow-indigo-500/30",
                        )}
                      >
                        <div className="relative">
                          <Icon
                            className={cn(
                              "w-5 h-5",
                              item.to === "/bestie" && !isActive && "text-slate-500",
                            )}
                          />
                          {item.badge && (
                            <span
                              className={cn(
                                "absolute -top-1.5 -right-3 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full leading-tight",
                                isActive ? "bg-white text-indigo-700" : "bg-indigo-600 text-white",
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className="truncate max-w-full">{item.label}</span>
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
