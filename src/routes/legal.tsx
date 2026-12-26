import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, FileText, Lock, Mail, ShieldCheck } from "lucide-react";

import { AppFooter } from "@/components/layout/AppFooter";
import { buildPageHead } from "@/lib/seo";

export const Route = createFileRoute("/legal")({
  head: () =>
    buildPageHead({
      title: "Kebijakan Privasi & Syarat Ketentuan — DietYuk",
      description:
        "Kebijakan Privasi (Privacy Policy) dan Syarat & Ketentuan (Terms of Service) resmi aplikasi DietYuk, termasuk penggunaan data login Google OAuth.",
      path: "/legal",
    }),
  component: LegalPage,
});

const LAST_UPDATED = "12 Desember 2026";

function LegalPage() {
  return (
    <div className="min-h-screen bg-white text-[#1A1A1A]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Top bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#8A8A8A] hover:text-[#1A1A1A] transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke DietYuk</span>
          </Link>
          <div className="flex items-center gap-3 text-xs font-medium">
            <a href="#privacy-policy" className="text-[#5A8F6E] hover:underline">
              Privacy Policy
            </a>
            <span className="text-[#D4D4D4]">•</span>
            <a href="#terms-of-service" className="text-[#5A8F6E] hover:underline">
              Terms &amp; Conditions
            </a>
          </div>
        </div>

        {/* Hero Header */}
        <header className="rounded-3xl border border-[#EDEDED] bg-[#F7F9F8] p-6 sm:p-8 mb-8 space-y-3">
          <div className="flex items-center gap-3">
            <img
              src="/icons/dietyuk-logo.png"
              alt="DietYuk Logo"
              className="w-10 h-10 rounded-xl shrink-0"
            />
            <div>
              <h1 className="font-display font-bold text-xl sm:text-2xl tracking-tight text-[#1A1A1A]">
                Kebijakan Privasi &amp; Syarat Ketentuan
              </h1>
              <p className="text-xs text-[#8A8A8A]">
                Privacy Policy &amp; Terms of Service — DietYuk (dietyuk.club) • Diperbarui{" "}
                {LAST_UPDATED}
              </p>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
            Dokumen ini menjelaskan bagaimana <strong>DietYuk</strong> mengumpulkan, menggunakan,
            dan melindungi informasi akun kamu — termasuk saat kamu masuk menggunakan{" "}
            <strong>Google Sign-In (Google OAuth)</strong> — serta ketentuan penggunaan layanan
            aplikasi.
          </p>
        </header>

        <main className="space-y-10">
          {/* SECTION 1: PRIVACY POLICY */}
          <section
            id="privacy-policy"
            className="scroll-mt-6 rounded-3xl border border-[#EDEDED] bg-white p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#EDEDED]">
              <div className="w-9 h-9 rounded-xl bg-[#EBF1ED] text-[#5A8F6E] grid place-items-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#1A1A1A]">
                  1. Kebijakan Privasi (Privacy Policy)
                </h2>
                <p className="text-xs text-[#8A8A8A]">
                  Bagaimana data akun, Google OAuth, dan foto progres kamu dijaga.
                </p>
              </div>
            </div>

            <div className="space-y-5 text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  1.1 Data yang Kami Kumpulkan via Google OAuth
                </h3>
                <p>
                  Saat kamu memilih masuk menggunakan akun Google (Google Sign-In), DietYuk hanya
                  meminta izin akses profil dasar melalui cakupan standar (<code>openid</code>,{" "}
                  <code>email</code>, dan <code>profile</code>), meliputi:
                </p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Alamat Email Google:</strong> Digunakan sebagai identitas unik akun
                    untuk autentikasi dan pemulihan akses.
                  </li>
                  <li>
                    <strong>Nama Lengkap &amp; Foto Profil:</strong> Ditampilkan di profil akun dan
                    komunitas Circle (jika kamu bergabung).
                  </li>
                </ul>
                <p className="text-xs text-[#6B7280] bg-[#F7F9F8] border border-[#EDEDED] rounded-xl p-3">
                  <strong>Kepatuhan Google API Services User Data Policy:</strong> DietYuk tidak
                  pernah meminta akses ke Gmail, Google Drive, Kontak, Kalender, atau data pribadi
                  Google lainnya. Penggunaan informasi yang diterima dari Google API mematuhi{" "}
                  <em>Google API Services User Data Policy</em>, termasuk persyaratan{" "}
                  <em>Limited Use</em>.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  1.2 Data Aktivitas &amp; Kesehatan di Aplikasi
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Foto Piring Harian (3x Sehari):</strong> Foto sarapan, makan siang, dan
                    makan malam bersifat privat dan hanya dapat dilihat oleh pemilik akun.
                  </li>
                  <li>
                    <strong>Profil Tubuh &amp; Progres:</strong> Tinggi badan, berat badan, usia,
                    target harian, serta riwayat streak yang kamu masukkan secara sukarela.
                  </li>
                  <li>
                    <strong>Preferensi Pengingat Yukie AI:</strong> Nomor WhatsApp (opsional) jika
                    kamu mengaktifkan pengingat jadwal makan.
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  1.3 Penyimpanan, Keamanan &amp; Berbagi Data
                </h3>
                <p>
                  Seluruh data akun disimpan secara terenkripsi menggunakan infrastruktur{" "}
                  <strong>Supabase</strong> dengan perlindungan{" "}
                  <strong>Row Level Security (RLS)</strong> sehingga pengguna lain tidak dapat
                  mengakses foto maupun catatan pribadi kamu. Kami{" "}
                  <strong>tidak menjual, menyewakan, atau membagikan</strong> data pribadi kamu ke
                  pihak ketiga untuk keperluan iklan.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  1.4 Hak Pengguna &amp; Penghapusan Data
                </h3>
                <p>
                  Kamu berhak mengakses, memperbarui, atau menghapus akun beserta seluruh data foto
                  dan catatan kamu kapan saja melalui menu <strong>Profil → Hapus Akun</strong> di
                  dalam aplikasi, atau dengan menghubungi tim kami melalui email di bawah.
                </p>
              </div>
            </div>
          </section>

          {/* SECTION 2: TERMS & CONDITIONS */}
          <section
            id="terms-of-service"
            className="scroll-mt-6 rounded-3xl border border-[#EDEDED] bg-white p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-center gap-2.5 pb-4 border-b border-[#EDEDED]">
              <div className="w-9 h-9 rounded-xl bg-[#F7F7F7] text-[#1A1A1A] grid place-items-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#1A1A1A]">
                  2. Syarat &amp; Ketentuan (Terms &amp; Conditions)
                </h2>
                <p className="text-xs text-[#8A8A8A]">
                  Aturan penggunaan layanan DietYuk, Yukie AI, dan keanggotaan.
                </p>
              </div>
            </div>

            <div className="space-y-5 text-xs sm:text-sm text-[#4A4A4A] leading-relaxed">
              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  2.1 Penerimaan Ketentuan &amp; Akun
                </h3>
                <p>
                  Dengan membuat akun atau masuk ke DietYuk (termasuk melalui Google OAuth maupun
                  email), kamu menyetujui Syarat &amp; Ketentuan ini. Kamu bertanggung jawab menjaga
                  kerahasiaan akses akun kamu dan memastikan informasi yang dimasukkan akurat.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  2.2 Penafian Medis &amp; Kesehatan (Health Disclaimer)
                </h3>
                <p>
                  DietYuk adalah pendamping gaya hidup sehat. Perhitungan BMI, BMR, estimasi target
                  kalori (rumus Mifflin-St Jeor), maupun saran dari Yukie AI bersifat edukatif dan{" "}
                  <strong>
                    bukan merupakan nasihat, diagnosis, atau pengganti konsultasi medis
                  </strong>
                  . Konsultasikan dengan dokter atau ahli gizi sebelum menjalani program diet
                  tertentu, terutama jika kamu memiliki kondisi kesehatan khusus.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  2.3 Etika Penggunaan &amp; Komunitas Circle
                </h3>
                <p>
                  Pengguna dilarang mengunggah konten yang melanggar hukum, mengandung ujaran
                  kebencian, pelecehan, atau spam di fitur komunitas Circle / Diet Bareng. Kami
                  berhak menonaktifkan akun yang melanggar kenyamanan dan keamanan komunitas.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  2.4 Layanan Berbayar (Bestie+ VIP)
                </h3>
                <p>
                  Akses fitur premium Bestie+ VIP diproses secara aman melalui payment gateway
                  Mayar.id (sekali bayar tanpa auto-debit berulang), kecuali dinyatakan lain pada
                  halaman penawaran resmi aplikasi.
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-display font-bold text-sm text-[#1A1A1A]">
                  2.5 Perubahan Ketentuan &amp; Kontak Resmi
                </h3>
                <p>
                  Kami dapat memperbarui Kebijakan Privasi dan Syarat &amp; Ketentuan ini
                  sewaktu-waktu. Jika ada pertanyaan mengenai privasi data, verifikasi Google OAuth,
                  atau permintaan penghapusan akun, hubungi kami di:
                </p>
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#F7F9F8] border border-[#EDEDED] px-3.5 py-2 text-xs font-medium text-[#1A1A1A]">
                  <Mail className="w-3.5 h-3.5 text-[#5A8F6E]" />
                  <a href="mailto:support@dietyuk.club" className="hover:underline">
                    support@dietyuk.club
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Trust Footer Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F9F8] border border-[#EDEDED] px-5 py-4 text-xs text-[#6B7280]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#5A8F6E]" />
              Terlindungi enkripsi Supabase Row Level Security
            </span>
            <Link to="/login" className="font-semibold text-[#5A8F6E] hover:underline">
              Lanjut ke Halaman Login →
            </Link>
          </div>
        </main>

        <AppFooter />
      </div>
    </div>
  );
}
