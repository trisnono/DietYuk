import { Link } from "@tanstack/react-router";
import { Bot, Camera, Crown, Lock, ShieldCheck, Users } from "lucide-react";

export function AppFooter({ isAdmin }: { isAdmin?: boolean }) {
  return (
    <footer className="mt-16 pt-8 pb-6 border-t border-[#EDEDED] text-[#8A8A8A] text-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
        {/* Brand & Mission Column */}
        <div className="md:col-span-5 space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img
              src="/icons/dietyuk-logo.png"
              alt="DietYuk Logo"
              className="w-7 h-7 rounded-lg shrink-0"
            />
            <div>
              <span className="font-display font-bold text-base tracking-tight text-[#1A1A1A] block leading-tight">
                DietYuk
              </span>
              <span className="text-[10px] font-medium text-[#8A8A8A]">with Yukie AI</span>
            </div>
          </Link>

          <p className="text-xs text-[#8A8A8A] leading-relaxed max-w-sm">
            Teman diet santai harian tanpa drama hitung kalori dan tanpa menyiksa diri. Cukup 3 foto
            piring sehari untuk membangun kebiasaan hidup sehat yang konsisten.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#8A8A8A]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#5A8F6E]" />
              Keamanan Cloud Supabase RLS
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F7F7] border border-[#EDEDED]">
              Komunitas Sehat Indonesia
            </span>
          </div>
        </div>

        {/* Layanan & Fitur */}
        <div className="md:col-span-3 space-y-3">
          <p className="font-display font-bold text-xs uppercase tracking-wider text-[#1A1A1A]">
            Layanan & Fitur
          </p>
          <ul className="space-y-2">
            <li>
              <Link
                to="/track"
                className="hover:text-[#5A8F6E] transition flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>Foto Piring 3x Sehari</span>
              </Link>
            </li>
            <li>
              <Link
                to="/yukie"
                className="hover:text-[#5A8F6E] transition flex items-center gap-1.5"
              >
                <Bot className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>Pendamping WA Yukie AI</span>
              </Link>
            </li>
            <li>
              <Link
                to="/circle"
                className="hover:text-[#5A8F6E] transition flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>Diet Bareng & Strava</span>
              </Link>
            </li>
            <li>
              <Link
                to="/bestie"
                className="hover:text-[#5A8F6E] transition flex items-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>Membership Bestie+ VIP</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Bantuan & Akun */}
        <div className="md:col-span-4 space-y-3">
          <p className="font-display font-bold text-xs uppercase tracking-wider text-[#1A1A1A]">
            Bantuan & Akun
          </p>
          <ul className="space-y-2">
            <li>
              <Link to="/tentang" className="hover:text-[#5A8F6E] transition">
                Tentang DietYuk & FAQ
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-[#5A8F6E] transition">
                Masuk / Buat Akun Baru
              </Link>
            </li>
            <li>
              <Link to="/bestie" className="hover:text-[#5A8F6E] transition">
                Pembayaran Aman via Mayar (Tanpa Auto-Debit)
              </Link>
            </li>
            <li>
              <Link to="/legal" className="hover:text-[#5A8F6E] transition">
                Kebijakan Privasi &amp; Syarat Ketentuan
              </Link>
            </li>
            <li>
              <Link to="/logo" className="hover:text-[#5A8F6E] transition">
                Download Aset Logo (.PNG &amp; .ICO)
              </Link>
            </li>
            {isAdmin && (
              <li>
                <Link
                  to="/admin"
                  className="font-semibold text-[#1A1A1A] hover:text-[#5A8F6E] transition inline-flex items-center gap-1"
                >
                  <Lock className="w-3 h-3 text-[#8A8A8A]" />
                  Dashboard Admin (Khusus Pemilik)
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="pt-6 border-t border-[#EDEDED] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8A8A8A]">
        <p>© 2026 DietYuk. Makan enak, badan enak, mindful bareng bestie.</p>
        <p>Dibuat untuk gaya hidup sehat yang santai & berkelanjutan.</p>
      </div>
    </footer>
  );
}
