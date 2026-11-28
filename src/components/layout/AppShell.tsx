import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  Camera,
  Crown,
  Flame,
  Home,
  LogIn,
  RotateCcw,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";

import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";

interface NavItem {
  to: "/" | "/track" | "/circle" | "/yukie" | "/bestie";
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
  const { db, authUser, progressRatioLabel, reopenOnboarding, resetAllDemoData } = useDietYuk();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const navItems: NavItem[] = [
    { to: "/", label: "Home", icon: Home },
    { to: "/track", label: "Jepret", icon: Camera, badge: progressRatioLabel },
    { to: "/circle", label: "Circle", icon: Users },
    { to: "/yukie", label: "Yukie AI", icon: Bot },
    { to: "/bestie", label: "Bestie+", icon: Crown },
  ];

  const isBestiePlus = db.user.planTier === "bestie_plus";

  return (
    <div className="min-h-dvh bg-gradient-to-br from-indigo-50/80 via-slate-50 to-emerald-50/50 text-slate-900 overflow-x-hidden">
      <div className="mx-auto w-full max-w-6xl lg:px-6 lg:py-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 items-start">
        {/* Desktop Persistent Sidebar Navigation (lg+) */}
        <aside className="hidden lg:flex flex-col sticky top-6 rounded-3xl bg-white border border-slate-200/90 shadow-lg shadow-indigo-950/5 p-4 min-h-[calc(100dvh-3rem)] justify-between">
          <div className="space-y-5">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-2.5 px-1">
              <span className="dy-grad w-10 h-10 rounded-xl grid place-items-center text-white font-display font-extrabold text-lg shadow-md shadow-indigo-500/25 shrink-0">
                D
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">
                    DietYuk
                  </span>
                </div>
                <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  with Yukie AI
                </span>
              </div>
            </Link>

            {/* User & Streak Summary Pill */}
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200 grid place-items-center text-lg shrink-0">
                  {db.user.avatarEmoji}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 truncate">{db.user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {isBestiePlus ? "Bestie+ VIP 💜" : "Starter Gratis"}
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-extrabold shrink-0">
                <Flame className="w-3.5 h-3.5 fill-orange-500" />
                <span>{db.streak.currentStreak}</span>
              </div>
            </div>

            {/* Sidebar Links */}
            <nav aria-label="Navigasi desktop DietYuk">
              <ul className="space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);

                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={cn(
                          "flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all",
                          isActive
                            ? "dy-grad text-white shadow-md shadow-indigo-500/25"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80",
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={cn(
                              "w-4 h-4",
                              item.to === "/bestie" && !isActive && "text-amber-500",
                            )}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={cn(
                              "text-[11px] font-extrabold px-2 py-0.5 rounded-full",
                              isActive
                                ? "bg-white text-brand-700"
                                : "bg-emerald-100 text-emerald-700",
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

          {/* Utility Controls */}
          <div className="space-y-1.5 pt-4 border-t border-slate-100">
            <Link
              to="/login"
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition",
                pathname.startsWith("/login")
                  ? "bg-indigo-50 text-brand-700 font-bold"
                  : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <LogIn className="w-4 h-4 text-brand-600" />
              <span className="truncate">
                {authUser ? `Akun (${authUser.email ?? "Google"})` : "Masuk dengan Google"}
              </span>
            </Link>
            <Link
              to="/admin"
              className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition",
                pathname.startsWith("/admin")
                  ? "bg-slate-900 text-amber-300 font-bold"
                  : "text-slate-600 hover:bg-slate-100",
              )}
            >
              <Shield className="w-4 h-4 text-indigo-600" />
              <span>Admin Panel</span>
            </Link>
            <button
              type="button"
              onClick={reopenOnboarding}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              <Sparkles className="w-4 h-4 text-brand-600" />
              <span>Ulangi Onboarding</span>
            </button>
            <button
              type="button"
              onClick={() => resetAllDemoData(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Data Demo</span>
            </button>
          </div>
        </aside>

        {/* Main Responsive Content Column */}
        <div className="min-w-0 flex flex-col min-h-dvh lg:min-h-[calc(100dvh-3rem)]">
          {/* Mobile & Tablet Sticky Header (< lg) */}
          <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 h-15 flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2.5 min-w-0">
              <span className="dy-grad w-9 h-9 rounded-xl grid place-items-center text-white font-display font-extrabold text-base shadow-md shadow-indigo-500/25 shrink-0">
                D
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-extrabold text-base tracking-tight text-slate-900">
                    {title ?? "DietYuk"}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                    with Yukie AI
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {isBestiePlus ? "VIP Bestie+ Pass Aktif 💜" : "Paket Starter • Gratis"}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              <div
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-xs font-extrabold"
                title="Streak harian aktif"
              >
                <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                <span>{db.streak.currentStreak}</span>
              </div>

              <Link
                to="/login"
                title={authUser ? "Akun Saya" : "Masuk dengan Google"}
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 grid place-items-center text-slate-600 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5 text-brand-600" />
              </Link>
              <Link
                to="/admin"
                title="Admin Panel"
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 grid place-items-center text-slate-600 transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-indigo-600" />
              </Link>
              <button
                type="button"
                onClick={reopenOnboarding}
                title="Ulangi Onboarding"
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 grid place-items-center text-slate-600 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              </button>
              <button
                type="button"
                onClick={() => resetAllDemoData(true)}
                title="Reset Data Demo"
                className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 grid place-items-center text-slate-600 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </header>

          {/* Desktop Top Context Bar (lg+) */}
          <header className="hidden lg:flex items-center justify-between gap-4 mb-5 px-1">
            <div>
              <h1 className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
                {title ?? "Dashboard Utama"}
              </h1>
              <p className="text-xs text-slate-500">
                Diet tanpa drama, cukup 3 jepretan sehari • Responsive PWA
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/track"
                className="px-4 py-2 rounded-xl dy-grad text-white text-xs font-extrabold shadow-md shadow-indigo-500/20 hover:opacity-95 transition inline-flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" />
                Jepret Progres ({progressRatioLabel})
              </Link>
              <Link
                to="/bestie"
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-extrabold border transition inline-flex items-center gap-1.5",
                  isBestiePlus
                    ? "bg-slate-900 text-amber-300 border-slate-800"
                    : "bg-white text-brand-700 border-indigo-200 hover:bg-indigo-50",
                )}
              >
                <Crown className="w-3.5 h-3.5" />
                {isBestiePlus ? "Bestie+ Aktif" : "Upgrade Bestie+"}
              </Link>
            </div>
          </header>

          {/* Page Body */}
          <main
            className={cn(
              "flex-1 w-full mx-auto max-w-3xl lg:max-w-none px-4 sm:px-6 lg:px-0 pt-4 lg:pt-0",
              hideBottomNav ? "pb-8" : "pb-24 lg:pb-6",
            )}
          >
            {children}
          </main>

          {/* Persistent Mobile & Tablet Bottom Navigation Bar (< lg) */}
          {!hideBottomNav && (
            <nav
              aria-label="Navigasi utama DietYuk"
              className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-2 sm:px-6 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(15,23,42,0.12)]"
            >
              <ul className="mx-auto max-w-xl grid grid-cols-5 gap-1">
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
                              item.to === "/bestie" && !isActive && "text-amber-500",
                            )}
                          />
                          {item.badge && (
                            <span
                              className={cn(
                                "absolute -top-1.5 -right-3 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full leading-tight",
                                isActive ? "bg-white text-brand-700" : "bg-emerald-500 text-white",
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
