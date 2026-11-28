import { Link } from "@tanstack/react-router";
import { Bot, Camera, Crown, Heart, Lock, ShieldCheck, Users } from "lucide-react";

export function AppFooter({ isAdmin }: { isAdmin?: boolean }) {
  return (
    <footer className="mt-12 pt-8 pb-6 border-t border-slate-200/90 text-slate-600 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8">
        {/* Brand & Mission Column */}
        <div className="md:col-span-5 space-y-3.5">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="dy-grad w-8 h-8 rounded-xl grid place-items-center text-white font-display font-extrabold text-sm shadow-xs shrink-0">
              D
            </span>
            <div>
              <span className="font-display font-extrabold text-base tracking-tight text-slate-900 block leading-tight">
                DietYuk
              </span>
              <span className="text-[10px] font-medium text-slate-500">with Yukie AI</span>
            </div>
          </Link>

          <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
            Teman diet santai harian tanpa drama hitung kalori dan tanpa menyiksa diri. Cukup 3 foto
            piring sehari untuk membangun kebiasaan hidup sehat yang konsisten.
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-500">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Keamanan Cloud Supabase RLS
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200/80">
              🇮🇩 Komunitas Sehat Indonesia
            </span>
          </div>
        </div>

        {/* Layanan & Fitur */}
        <div className="md:col-span-3 space-y-3">
          <p className="font-display font-extrabold text-xs uppercase tracking-wider text-slate-900">
            Layanan & Fitur
          </p>
          <ul className="space-y-2">
            <li>
              <Link
                to="/track"
                className="hover:text-indigo-600 transition flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5 text-indigo-500" />
                <span>Foto Piring 3x Sehari</span>
              </Link>
            </li>
            <li>
              <Link
                to="/yukie"
                className="hover:text-indigo-600 transition flex items-center gap-1.5"
              >
                <Bot className="w-3.5 h-3.5 text-emerald-500" />
                <span>Pendamping WA Yukie AI</span>
              </Link>
            </li>
            <li>
              <Link
                to="/circle"
                className="hover:text-indigo-600 transition flex items-center gap-1.5"
              >
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>Diet Bareng & Strava</span>
              </Link>
            </li>
            <li>
              <Link
                to="/bestie"
                className="hover:text-indigo-600 transition flex items-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5 text-amber-500" />
                <span>Membership Bestie+ VIP</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Bantuan & Akun */}
        <div className="md:col-span-4 space-y-3">
          <p className="font-display font-extrabold text-xs uppercase tracking-wider text-slate-900">
            Bantuan & Akun
          </p>
          <ul className="space-y-2">
            <li>
              <Link to="/login" className="hover:text-indigo-600 transition">
                Masuk / Buat Akun Baru
              </Link>
            </li>
            <li>
              <Link to="/bestie" className="hover:text-indigo-600 transition">
                Metode Pembayaran QRIS (Tanpa Auto-Debit)
              </Link>
            </li>
            <li>
              <span className="text-slate-400 cursor-default">
                Privasi 100% Aman (Foto Khusus Pemilik Akun)
              </span>
            </li>
            {isAdmin && (
              <li>
                <Link
                  to="/admin"
                  className="font-bold text-indigo-600 hover:text-indigo-800 transition inline-flex items-center gap-1"
                >
                  <Lock className="w-3 h-3" />
                  <span>Admin Panel (Authorized)</span>
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-slate-500 text-[11px]">
        <p>© 2026 DietYuk Club. Hak cipta dilindungi undang-undang.</p>
        <p className="flex items-center gap-1 text-slate-500">
          <span>Dibuat dengan</span>
          <Heart className="w-3 h-3 text-rose-500 fill-rose-500 inline" />
          <span>untuk gaya hidup sehat yang santai & berkelanjutan.</span>
        </p>
      </div>
    </footer>
  );
}
