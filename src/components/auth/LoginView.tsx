import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";

function GoogleLogoSvg() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.27A7.2 7.2 0 0 1 4.92 12c0-.79.14-1.56.38-2.27V6.62H1.29A12 12 0 0 0 0 12c0 1.93.46 3.76 1.29 5.38l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.78c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4.01 3.11c.94-2.84 3.58-4.95 6.7-4.95Z"
      />
    </svg>
  );
}

export function LoginView() {
  const navigate = useNavigate();
  const {
    supabaseConfigured,
    authUser,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout,
    enterDemoAsNadia,
    enterDemoAsAdmin,
  } = useDietYuk();

  const [googleLoading, setGoogleLoading] = useState(false);
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthError =
      searchParams.get("error_description") ??
      hashParams.get("error_description") ??
      searchParams.get("error") ??
      hashParams.get("error");
    if (oauthError) {
      setFeedback({ ok: false, message: decodeURIComponent(oauthError.replace(/\+/g, " ")) });
      if (oauthError.toLowerCase().includes("provider")) {
        setShowEmailForm(true);
      }
    }
  }, []);

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setFeedback(null);
    const res = await loginWithGoogle("/");
    setGoogleLoading(false);
    setFeedback(res);
    if (!res.ok && res.errorCode === "provider_not_enabled") {
      setShowEmailForm(true);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setEmailLoading(true);
    setFeedback(null);
    const res =
      authMode === "login"
        ? await loginWithEmail(email, password)
        : await registerWithEmail(email, password, name);
    setEmailLoading(false);
    setFeedback(res);
    if (res.ok && res.hasSession !== false) {
      void navigate({ to: "/" });
    }
  };

  const handleContinueDemo = () => {
    enterDemoAsNadia();
    void navigate({ to: "/" });
  };

  const handleContinueAdminDemo = () => {
    enterDemoAsAdmin();
    void navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-dvh bg-gradient-to-br from-indigo-50 via-white to-emerald-50/60 flex items-center justify-center sm:p-6">
      <div className="w-full max-w-[460px] md:max-w-4xl lg:max-w-5xl min-h-dvh sm:min-h-[600px] bg-white sm:rounded-[2rem] sm:border sm:border-slate-200 sm:shadow-2xl sm:shadow-indigo-950/10 grid grid-cols-1 md:grid-cols-12 overflow-hidden relative">
        {/* Left Brand Showcase (Tablet/Desktop) */}
        <aside className="hidden md:flex md:col-span-5 dy-grad text-white p-8 flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none -top-16 -right-16 absolute w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none bottom-0 -left-12 absolute w-48 h-48 rounded-full bg-emerald-400/20 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs grid place-items-center font-display font-extrabold text-lg">
                D
              </span>
              <div>
                <span className="font-display font-extrabold text-xl">DietYuk</span>
                <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-100 border border-emerald-300/30">
                  with Yukie AI
                </span>
              </div>
            </Link>

            <h2 className="mt-8 font-display font-extrabold text-2xl lg:text-3xl leading-tight">
              Simpan Streak & Progres 3/3 Kamu di Cloud.
            </h2>
            <p className="mt-3 text-sm text-indigo-100 leading-relaxed">
              Masuk sekali klik pakai akun Google biar progres foto harian, status Bestie+, jadwal
              Diet Bareng, dan Yukie AI sinkron di semua perangkatmu.
            </p>
          </div>

          <div className="relative z-10 space-y-2.5 text-xs">
            <div className="rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5 flex items-center gap-2.5">
              <Flame className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0" />
              <span>Auto-sync 3-untuk-1 Auto-Unlock & Streak Freeze 1x/minggu</span>
            </div>
            <p className="text-indigo-100">
              <b>80%+ member Bestie+</b> sukses tuntasin 3/3 foto tiap hari tanpa drama.
            </p>
          </div>
        </aside>

        {/* Right Login Form Column */}
        <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-10 relative">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2 md:hidden">
              <span className="dy-grad w-8 h-8 rounded-xl grid place-items-center text-white font-display font-extrabold text-sm">
                D
              </span>
              <span className="font-display font-extrabold text-base text-slate-900">DietYuk</span>
            </Link>
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Masuk Cepat • Supabase Auth
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleContinueAdminDemo}
                className="text-xs font-bold text-slate-700 hover:text-brand-600 underline"
              >
                Masuk Admin
              </button>
              <button
                type="button"
                onClick={handleContinueDemo}
                className="text-xs font-semibold text-brand-600 hover:underline"
              >
                Mode Demo →
              </button>
            </div>
          </div>

          <div className="my-6 space-y-5 max-w-md w-full mx-auto">
            {authUser ? (
              <div className="dy-pop rounded-3xl bg-emerald-50 border border-emerald-200 p-5 space-y-4 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    SUDAH TERHUBUNG
                  </p>
                  <h1 className="mt-1 font-display font-extrabold text-xl text-slate-900">
                    Akun Kamu Sudah Aktif! 🎉
                  </h1>
                  <p className="mt-1 text-xs text-slate-600">{authUser.email ?? authUser.id}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    onClick={() => void navigate({ to: "/" })}
                    className="flex-1 h-11 rounded-2xl dy-grad text-white font-bold text-xs"
                  >
                    Buka Dashboard DietYuk
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void logout()}
                    className="h-11 rounded-2xl border-rose-200 text-rose-600 font-bold text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                    Masuk ke DietYuk 👋
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Pilih akun Google kamu buat mulai jepret 3x sehari tanpa ribet bikin password.
                  </p>
                </div>

                {/* Primary Google OAuth CTA */}
                <button
                  type="button"
                  disabled={googleLoading}
                  onClick={() => void handleGoogleLogin()}
                  className="w-full h-13 px-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-brand-500 hover:bg-indigo-50/40 shadow-sm hover:shadow-md transition flex items-center justify-center gap-3 font-display font-extrabold text-sm sm:text-base text-slate-900 disabled:opacity-60 cursor-pointer"
                >
                  {googleLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin text-brand-600" />
                  ) : (
                    <GoogleLogoSvg />
                  )}
                  <span>
                    {googleLoading ? "Menghubungkan ke Google..." : "Lanjutkan dengan Akun Google"}
                  </span>
                </button>

                {!supabaseConfigured && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 leading-relaxed">
                    <b>Info Setup:</b> Tombol ini menggunakan{" "}
                    <code>supabase.auth.signInWithOAuth</code> (provider <code>google</code>). Isi{" "}
                    <code>VITE_SUPABASE_URL</code> & <code>VITE_SUPABASE_ANON_KEY</code> di{" "}
                    <code>.env</code> serta aktifkan Google Provider di dashboard Supabase Auth.
                  </div>
                )}

                {feedback && (
                  <div
                    className={cn(
                      "rounded-2xl p-3 text-xs font-semibold border",
                      feedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700",
                    )}
                  >
                    {feedback.message}
                  </div>
                )}

                {/* Divider + Optional Email Login */}
                <div className="relative py-1 flex items-center">
                  <div className="flex-grow border-t border-slate-200" />
                  <button
                    type="button"
                    onClick={() => setShowEmailForm((v) => !v)}
                    className="mx-3 text-[11px] font-bold text-slate-500 hover:text-brand-600 inline-flex items-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    {showEmailForm ? "Sembunyikan login email" : "Atau masuk dengan Email"}
                  </button>
                  <div className="flex-grow border-t border-slate-200" />
                </div>

                {showEmailForm && (
                  <div className="dy-pop rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setAuthMode("login")}
                        className={cn(
                          "py-1.5 rounded-lg text-xs font-bold transition",
                          authMode === "login" ? "dy-grad text-white" : "text-slate-600",
                        )}
                      >
                        Masuk
                      </button>
                      <button
                        type="button"
                        onClick={() => setAuthMode("register")}
                        className={cn(
                          "py-1.5 rounded-lg text-xs font-bold transition",
                          authMode === "register" ? "dy-grad text-white" : "text-slate-600",
                        )}
                      >
                        Daftar Baru
                      </button>
                    </div>

                    <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-2.5">
                      {authMode === "register" && (
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Nama panggilan kamu"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                        />
                      )}
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email (misal: nadia@dietyuk.id)"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password (min. 6 karakter)"
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
                      />
                      <Button
                        type="submit"
                        disabled={emailLoading}
                        className="w-full h-10 rounded-xl dy-grad text-white font-bold text-xs"
                      >
                        {authMode === "login" ? (
                          <>
                            <LogIn className="w-3.5 h-3.5" />
                            {emailLoading ? "Memproses..." : "Masuk dengan Email"}
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            {emailLoading ? "Mendaftar..." : "Buat Akun"}
                          </>
                        )}
                      </Button>
                    </form>
                  </div>
                )}
              </>
            )}
          </div>

          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Privasi aman • DietYuk tidak pernah memposting apa pun ke akun Google-mu.
          </p>
        </div>
      </div>
    </div>
  );
}
