import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Flame, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn } from "@/lib/utils";

function GoogleLogoIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.37 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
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
    resendVerification,
    logout,
  } = useDietYuk();

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Catch Supabase Auth & OAuth redirect hash/query errors
  useEffect(() => {
    if (typeof window === "undefined") return;
    const rawHash = window.location.hash || window.location.search;
    if (!rawHash) return;

    const clean = rawHash.replace(/^[#?]/, "");
    const params = new URLSearchParams(clean);
    const error = params.get("error");
    const errorCode = params.get("error_code");
    const errorDesc = params.get("error_description");

    if (error || errorCode || errorDesc) {
      if (errorCode === "otp_expired" || errorDesc?.toLowerCase().includes("expired")) {
        setFeedback({
          ok: false,
          message:
            "Tautan verifikasi email sudah kedaluwarsa atau tidak valid. Silakan klik tombol kirim ulang link baru di bawah atau langsung login.",
        });
      } else {
        setFeedback({
          ok: false,
          message: errorDesc
            ? decodeURIComponent(errorDesc.replace(/\+/g, " "))
            : "Gagal masuk ke akun. Silakan coba lagi.",
        });
      }
      try {
        window.history.replaceState(null, "", window.location.pathname);
      } catch {
        // ignore history state errors
      }
    }
  }, []);

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setFeedback(null);
    const res = await loginWithGoogle("/");
    if (!res.ok) {
      setGoogleLoading(false);
      setFeedback(res);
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
    <div className="min-h-dvh bg-white flex items-center justify-center sm:p-6 text-[#1A1A1A]">
      <div className="w-full max-w-[440px] md:max-w-4xl min-h-dvh sm:min-h-[540px] bg-white sm:rounded-2xl sm:border sm:border-[#EDEDED] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Brand Showcase (Clean White & Line Icons) */}
        <aside className="hidden md:flex md:col-span-5 bg-white border-r border-[#EDEDED] p-8 flex-col justify-between">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <img
                src="/icons/dietyuk-logo.png"
                alt="DietYuk Logo"
                className="w-8 h-8 rounded-lg shrink-0"
              />
              <div>
                <span className="font-display font-bold text-lg tracking-tight text-[#1A1A1A] block leading-none">
                  DietYuk
                </span>
                <span className="text-[11px] font-medium text-[#8A8A8A]">with Yukie AI</span>
              </div>
            </Link>

            <h2 className="mt-12 font-display font-bold text-2xl lg:text-3xl leading-tight text-[#1A1A1A]">
              Panduan Diet &amp; Olahraga Harian Tanpa Menyiksa Diri
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#8A8A8A] leading-relaxed">
              Kombinasi pola makan seimbang dan program workout harian terarah. Pantau nutrisi, bakar
              kalori, dan capai body goals bareng Yukie AI serta circle suportif.
            </p>
          </div>

          <div className="rounded-xl border border-[#EDEDED] bg-white p-3.5 flex items-center gap-2.5 text-xs text-[#4A4A4A]">
            <Flame className="w-4 h-4 text-[#5A8F6E] shrink-0 stroke-[1.75]" />
            <span>Seimbangkan nutrisi mindful &amp; rutinitas olahraga harian.</span>
          </div>
        </aside>

        {/* Right Dual Auth Column (Google OAuth + Email/Password) */}
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2 md:hidden">
              <img
                src="/icons/dietyuk-logo.png"
                alt="DietYuk Logo"
                className="w-7 h-7 rounded-lg shrink-0"
              />
              <span className="font-display font-bold text-base text-[#1A1A1A]">DietYuk</span>
            </Link>
            <span className="text-xs text-[#8A8A8A]">Akun DietYuk</span>
          </div>

          <div className="my-6 space-y-5 max-w-md w-full mx-auto">
            {authUser ? (
              <div className="rounded-2xl border border-[#EDEDED] bg-white p-6 space-y-4 text-center">
                <div className="mx-auto w-12 h-12 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-[#5A8F6E] grid place-items-center">
                  <CheckCircle2 className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8A8A]">
                    SUDAH MASUK
                  </p>
                  <h1 className="mt-1 font-display font-bold text-xl text-[#1A1A1A]">
                    Akun Kamu Aktif
                  </h1>
                  <p className="mt-1 text-xs text-[#8A8A8A]">{authUser.email ?? authUser.id}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    onClick={() => void navigate({ to: "/" })}
                    className="flex-1 h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs"
                  >
                    Buka Beranda
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void logout()}
                    className="h-11 rounded-xl border-[#EDEDED] text-[#1A1A1A] font-semibold text-xs"
                  >
                    <LogOut className="w-4 h-4" />
                    Keluar
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <h1 className="font-display font-bold text-2xl text-[#1A1A1A]">
                    Masuk ke DietYuk
                  </h1>
                  <p className="text-xs text-[#8A8A8A]">
                    Pilih masuk cepat dengan Google atau gunakan email &amp; password kamu.
                  </p>
                </div>

                {!supabaseConfigured && (
                  <div className="rounded-xl border border-[#EDEDED] bg-white p-3 text-xs text-[#1A1A1A]">
                    Konfigurasi Supabase belum diatur di file .env.
                  </div>
                )}

                {feedback && (
                  <div className="rounded-xl p-3.5 text-xs font-medium border border-[#EDEDED] bg-[#F7F7F7] text-[#1A1A1A] space-y-2">
                    <p>{feedback.message}</p>
                    {feedback.message.toLowerCase().includes("verifikasi") && (
                      <button
                        type="button"
                        onClick={() => void handleResend()}
                        disabled={resending}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#EDEDED] text-[#1A1A1A] font-semibold hover:border-[#1A1A1A] transition"
                      >
                        {resending ? "Mengirim..." : "Kirim Ulang Link Verifikasi Baru"}
                      </button>
                    )}
                  </div>
                )}

                {/* Method 1: Google OAuth */}
                <Button
                  type="button"
                  disabled={googleLoading || emailLoading || !supabaseConfigured}
                  onClick={() => void handleGoogleLogin()}
                  variant="outline"
                  className="w-full h-11 rounded-xl border-[#E5E5E5] bg-white hover:bg-[#F7F9F8] hover:border-[#5A8F6E] text-[#1A1A1A] font-semibold text-xs transition flex items-center justify-center gap-2.5 shadow-xs"
                >
                  {googleLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#5A8F6E]" />
                      <span>Menghubungkan ke Google...</span>
                    </>
                  ) : (
                    <>
                      <GoogleLogoIcon />
                      <span>Lanjutkan dengan Google</span>
                    </>
                  )}
                </Button>

                {/* Divider */}
                <div className="relative flex items-center py-0.5">
                  <div className="grow border-t border-[#EDEDED]" />
                  <span className="shrink-0 mx-3 text-[11px] font-medium text-[#8A8A8A]">
                    atau dengan email
                  </span>
                  <div className="grow border-t border-[#EDEDED]" />
                </div>

                {/* Method 2: Email & Password (Login / Register) */}
                <div className="rounded-2xl border border-[#EDEDED] bg-white p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F7F7F7] border border-[#EDEDED]">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setFeedback(null);
                      }}
                      className={cn(
                        "py-2 rounded-lg text-xs font-semibold transition",
                        authMode === "login"
                          ? "bg-[#1A1A1A] text-white"
                          : "text-[#8A8A8A] hover:text-[#1A1A1A]",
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
                        "py-2 rounded-lg text-xs font-semibold transition",
                        authMode === "register"
                          ? "bg-[#1A1A1A] text-white"
                          : "text-[#8A8A8A] hover:text-[#1A1A1A]",
                      )}
                    >
                      Daftar Baru
                    </button>
                  </div>

                  <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-3">
                    {authMode === "register" && (
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama lengkap kamu"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] bg-white text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                      />
                    )}
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Alamat email kamu"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] bg-white text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password (minimal 6 karakter)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] bg-white text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                    />
                    <Button
                      type="submit"
                      disabled={emailLoading || googleLoading}
                      className="w-full h-11 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs transition"
                    >
                      {authMode === "login"
                        ? emailLoading
                          ? "Memproses..."
                          : "Masuk ke Akun"
                        : emailLoading
                          ? "Menyiapkan..."
                          : "Daftar Akun Baru"}
                    </Button>
                  </form>
                </div>
              </>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-[11px] text-[#8A8A8A] flex items-center justify-center gap-1.5 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E] shrink-0" />
              Data akun dilindungi enkripsi Supabase Row Level Security.
            </p>
            <p className="text-[11px] text-[#8A8A8A] text-center">
              Dengan masuk atau mendaftar, kamu menyetujui{" "}
              <Link to="/legal" className="text-[#5A8F6E] font-medium hover:underline">
                Kebijakan Privasi &amp; Syarat Ketentuan
              </Link>{" "}
              DietYuk.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
