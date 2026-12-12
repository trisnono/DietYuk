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

  // Catch Supabase Auth redirect hash/query errors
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
            "Tautan verifikasi email sudah kedaluwarsa atau tidak valid. Silakan klik tombol kirim ulang link baru di bawah atau langsung login.",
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
    <div className="min-h-dvh bg-white flex items-center justify-center sm:p-6 text-[#1A1A1A]">
      <div className="w-full max-w-[440px] md:max-w-4xl min-h-dvh sm:min-h-[540px] bg-white sm:rounded-2xl sm:border sm:border-[#EDEDED] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Brand Showcase (Clean White & Line Icons) */}
        <aside className="hidden md:flex md:col-span-5 bg-white border-r border-[#EDEDED] p-8 flex-col justify-between">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#5A8F6E] text-white font-display font-bold text-sm grid place-items-center shrink-0">
                D
              </span>
              <div>
                <span className="font-display font-bold text-lg tracking-tight text-[#1A1A1A] block leading-none">
                  DietYuk
                </span>
                <span className="text-[11px] font-medium text-[#8A8A8A]">with Yukie AI</span>
              </div>
            </Link>

            <h2 className="mt-12 font-display font-bold text-2xl lg:text-3xl leading-tight text-[#1A1A1A]">
              Panduan Diet & Olahraga Harian Tanpa Menyiksa Diri
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#8A8A8A] leading-relaxed">
              Kombinasi pola makan seimbang dan program workout harian terarah. Pantau nutrisi, bakar
              kalori, dan capai body goals bareng Yukie AI serta circle suportif.
            </p>
          </div>

          <div className="rounded-xl border border-[#EDEDED] bg-white p-3.5 flex items-center gap-2.5 text-xs text-[#4A4A4A]">
            <Flame className="w-4 h-4 text-[#5A8F6E] shrink-0 stroke-[1.75]" />
            <span>Seimbangkan nutrisi mindful & rutinitas olahraga harian.</span>
          </div>
        </aside>

        {/* Right Email Auth Column */}
        <div className="md:col-span-7 flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-2">
            <Link to="/" className="flex items-center gap-2 md:hidden">
              <span className="w-7 h-7 rounded-lg bg-[#5A8F6E] text-white font-display font-bold text-xs grid place-items-center shrink-0">
                D
              </span>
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
                    Gunakan email dan password kamu untuk melanjutkan.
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
                      disabled={emailLoading}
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
  );
}
