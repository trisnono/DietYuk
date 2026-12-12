import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Download, FileImage, Sparkles } from "lucide-react";

import { AppFooter } from "@/components/layout/AppFooter";

export const Route = createFileRoute("/logo")({
  head: () => ({
    meta: [
      { title: "Download Logo DietYuk (.PNG & .ICO)" },
      {
        name: "description",
        content:
          "Unduh logo resmi aplikasi DietYuk dalam format PNG (512x512), ICO (multi-size), dan SVG untuk Google OAuth, PWA, serta aset brand.",
      },
    ],
  }),
  component: LogoDownloadPage,
});

function LogoDownloadPage() {
  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-8 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#8A8A8A] hover:text-[#1A1A1A] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke DietYuk</span>
          </Link>
          <Link
            to="/legal"
            className="text-xs font-medium text-[#5A8F6E] hover:underline"
          >
            Privasi &amp; Ketentuan
          </Link>
        </div>

        <div className="rounded-3xl border border-[#EDEDED] bg-[#F7F9F8] p-6 sm:p-10 space-y-8">
          <div className="space-y-2 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#EDEDED] text-[11px] font-semibold text-[#5A8F6E]">
              <Sparkles className="w-3.5 h-3.5" />
              Aset Brand Resmi DietYuk
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#1A1A1A]">
              Logo Aplikasi DietYuk
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] max-w-lg mx-auto leading-relaxed">
              Siap dipakai untuk Google OAuth Consent Screen, favicon website, dan ikon aplikasi.
              Pilih format yang kamu butuhkan di bawah ini.
            </p>
          </div>

          {/* Preview Box */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white border border-[#EDEDED] p-6 flex flex-col items-center justify-center gap-3">
              <img
                src="/icons/dietyuk-logo.png"
                alt="Logo DietYuk PNG"
                className="w-28 h-28 object-contain drop-shadow-sm"
              />
              <span className="text-[11px] font-medium text-[#8A8A8A]">
                Tampilan di Background Terang
              </span>
            </div>

            <div className="rounded-2xl bg-[#1A1A1A] border border-[#2E2E2E] p-6 flex flex-col items-center justify-center gap-3">
              <img
                src="/icons/dietyuk-logo.png"
                alt="Logo DietYuk Dark Preview"
                className="w-28 h-28 object-contain drop-shadow-sm"
              />
              <span className="text-[11px] font-medium text-[#A3A3A3]">
                Tampilan di Background Gelap
              </span>
            </div>
          </div>

          {/* Download Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="/icons/dietyuk-logo.png"
              download="dietyuk-logo.png"
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white px-5 py-4 transition shadow-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/15 grid place-items-center shrink-0">
                  <FileImage className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm">Download PNG</p>
                  <p className="text-[11px] text-white/80">512 × 512 px • Transparan</p>
                </div>
              </div>
              <Download className="w-4 h-4 shrink-0" />
            </a>

            <a
              href="/icons/dietyuk-logo.ico"
              download="dietyuk-logo.ico"
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#1A1A1A] hover:bg-[#2F2F2F] text-white px-5 py-4 transition shadow-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 grid place-items-center shrink-0">
                  <FileImage className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display font-bold text-sm">Download ICO</p>
                  <p className="text-[11px] text-white/75">16, 32, 48, 256 px • Favicon</p>
                </div>
              </div>
              <Download className="w-4 h-4 shrink-0" />
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E5EAE7] text-xs text-[#6B7280]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#5A8F6E]" />
              <span>Sudah terpasang otomatis sebagai favicon &amp; ikon PWA aplikasi.</span>
            </div>
            <a
              href="/icons/icon.svg"
              download="dietyuk-logo.svg"
              className="font-semibold text-[#5A8F6E] hover:underline"
            >
              Unduh versi vektor (.SVG)
            </a>
          </div>
        </div>

        <AppFooter />
      </div>
    </div>
  );
}
