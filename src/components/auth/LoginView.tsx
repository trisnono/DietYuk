import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { useState, useEffect, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";

export function LoginView() {
  const navigate = useNavigate();
  const {
    supabaseConfigured,
    authUser,
    loginWithEmail,
    registerWithEmail,
    resendVerification,
    logout,
  } = useDietYuk();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Catch Supabase Auth redirect hash/query errors (e.g. otp_expired, access_denied)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawHash = window.location.hash || window.location.search;
    if (!rawHash) return;

    const clean = rawHash.replace(/^[#?]/, "");
    const params = new URLSearchParams(clean);
    const errorCode = params.get("error_code");
    const errorDesc = params.get("error_description");

    if (errorCode || errorDesc) {
      if (errorCode === "otp_expired" || errorDesc?.toLowerCase().includes("expired")) {
        setFeedback({
          ok: false,
          message:
            "Link verifikasi email sudah kedaluwarsa atau sudah terpakai. Masukkan email kamu di bawah lalu klik 'Kirim Ulang Link Verifikasi', atau langsung login jika akun sudah aktif.",
        });
      } else {
        setFeedback({
          ok: false,
          message: errorDesc
            ? decodeURIComponent(errorDesc.replace(/\+/g, " "))
            : "Gagal memverifikasi akun.",
        });
      }
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {
        // ignore history state errors
      }
    }
  }, []);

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

  const handleResend = async () => {
    if (!email.trim()) {
      setFeedback({
        ok: false,
        message: "Ketik alamat email kamu terlebih dahulu di kolom email di bawah.",
      });
      return;
    }
    setResending(true);
    const res = await resendVerification(email);
    setResending(false);
    setFeedback(res);
  };

  return (
    <div className="min-h-dvh bg-slate-50 flex items-center justify-center sm:p-6">
      <div className="w-full max-w-[440px] md:max-w-4xl min-h-dvh sm:min-h-[560px] bg-white sm:rounded-[2rem] sm:border sm:border-slate-200 sm:shadow-xl grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Brand Showcase (Tablet/Desktop) */}
        <aside className="hidden md:flex md:col-span-5 dy-grad text-white p-8 flex-col justify-between relative overflow-hidden">
          <div className="pointer-events-none -top-16 -right-16 absolute w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none bottom-0 -left-12 absolute w-48 h-48 rounded-full bg-indigo-300/20 blur-2xl" />

          <div className="relative z-10">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs grid place-items-center font-display font-extrabold text-lg">
                D
              </span>
              <div>
                <span className="font-display font-extrabold text-xl block leading-none">
                  DietYuk
                </span>
                <span className="text-[11px] text-indigo-100">with Yukie AI</span>
              </div>
            </Link>

            <h2 className="mt-8 font-display font-extrabold text-2xl lg:text-3xl leading-tight">
              Makan Enak, Badan Enak, Bareng Bestie ✨
            </h2>
            <p className="mt-3 text-sm text-indigo-100 leading-relaxed">
              Nggak ada pantangan aneh-aneh atau hitung kalori bikin pusing. Cukup jepret piringmu
              3x sehari, ditemenin Yukie AI biar kamu nggak berjuang sendirian.
            </p>
          </div>

          <div className="relative z-10 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15 p-3.5 flex items-center gap-2.5 text-xs">
            <Flame className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0" />
            <span>Tetap boleh jajan boba & makan enak dengan porsi santai!</span>
          </div>
        </aside>

        {/* Right Email Auth Column */}
        <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2 md:hidden">
              <span className="dy-grad w-8 h-8 rounded-xl grid place-items-center text-white font-display font-extrabold text-sm">
                D
              </span>
              <span className="font-display font-extrabold text-base text-slate-900">DietYuk</span>
            </Link>
            <span className="text-xs font-semibold text-slate-500">Akun DietYuk</span>
          </div>

          <div className="my-6 space-y-5 max-w-md w-full mx-auto">
            {authUser ? (
              <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-5 space-y-4 text-center">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 grid place-items-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                    SUDAH MASUK
                  </p>
                  <h1 className="mt-1 font-display font-extrabold text-xl text-slate-900">
                    Akun Kamu Aktif
                  </h1>
                  <p className="mt-1 text-xs text-slate-600">{authUser.email ?? authUser.id}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    onClick={() => void navigate({ to: "/" })}
                    className="flex-1 h-11 rounded-2xl dy-grad text-white font-bold text-xs"
                  >
                    Buka Beranda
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
                <div className="space-y-1">
                  <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                    Masuk ke DietYuk 👋
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Masuk atau buat akun baru pakai email & password kamu.
                  </p>
                </div>

                {!supabaseConfigured && (
                  <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    Konfigurasi Supabase belum diisi. Pastikan <code>VITE_SUPABASE_URL</code> dan{" "}
                    <code>VITE_SUPABASE_ANON_KEY</code> tersedia.
                  </div>
                )}

                {feedback && (
                  <div
                    className={cn(
                      "rounded-2xl p-3.5 text-xs font-semibold border space-y-2",
                      feedback.ok
                        ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                        : "bg-rose-50 border-rose-200 text-rose-700",
                    )}
                  >
                    <p>{feedback.message}</p>
                    {feedback.message.toLowerCase().includes("verifikasi") && (
                      <button
                        type="button"
                        onClick={() => void handleResend()}
                        disabled={resending}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-indigo-700 font-bold hover:bg-slate-50 transition"
                      >
                        {resending ? "Mengirim ulang..." : "✉️ Kirim Ulang Link Verifikasi Baru"}
                      </button>
                    )}
                  </div>
                )}

                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white border border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setFeedback(null);
                      }}
                      className={cn(
                        "py-2 rounded-lg text-xs font-bold transition",
                        authMode === "login" ? "dy-grad text-white" : "text-slate-600",
                      )}
                    >
                      Masuk
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("register");
                        setFeedback(null);
                      }}
                      className={cn(
                        "py-2 rounded-lg text-xs font-bold transition",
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
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                      />
                    )}
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email kamu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password (minimal 6 karakter)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
                    />
                    <Button
                      type="submit"
                      disabled={emailLoading}
                      className="w-full h-11 rounded-xl dy-grad text-white font-bold text-sm shadow-md"
                    >
                      {authMode === "login" ? (
                        <>
                          <LogIn className="w-4 h-4" />
                          {emailLoading ? "Memproses..." : "Masuk & Lanjutin Streak Seru 🔥"}
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          {emailLoading ? "Menyiapkan..." : "Mulai Diet Seru Hari Ini 🚀"}
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              </>
            )}
          </div>

          <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5 text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            Data akun diamankan dengan Supabase Auth & Row Level Security.
          </p>
        </div>
      </div>
    </div>
  );
}
