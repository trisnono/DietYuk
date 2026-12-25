import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  HelpCircle,
  User,
  Bell,
  Volume2,
  RotateCcw,
  Globe,
  Mic,
  Trash2,
  ChevronRight,
  Sparkles,
  X,
  Check,
  Cloud,
  LogOut,
  ShieldAlert,
} from "lucide-react";
import { useDietYuk } from "@/context/dietyuk-context";
import { getUserInitials } from "@/lib/utils";
import { toast } from "sonner";

export function SayaTab() {
  const {
    db,
    authUser,
    logout,
    deleteUserAccount,
    resetAllDemoData,
    resetActiveDayToZero,
    updateYukieSettings,
    updateFullProfile,
  } = useDietYuk();

  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [showSoundModal, setShowSoundModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Profile Form state
  const [name, setName] = useState(db.user.name);
  const [heightCm, setHeightCm] = useState(String(db.user.heightCm ?? 165));
  const [weightKg, setWeightKg] = useState(String(db.user.weightKg ?? 60));
  const [targetWeightKg, setTargetWeightKg] = useState(String(db.user.targetWeightKg ?? 55));

  // Sound & Voice state
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ttsRate, setTtsRate] = useState("normal");

  const initials = getUserInitials(db.user.name);
  const isCloudSynced = Boolean(authUser);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedHeight = parseFloat(heightCm) || db.user.heightCm;
    const parsedWeight = parseFloat(weightKg) || db.user.weightKg;
    const parsedTarget = parseFloat(targetWeightKg) || db.user.targetWeightKg;
    await updateFullProfile({
      name: name.trim() || db.user.name,
      ...(parsedHeight !== undefined ? { heightCm: parsedHeight } : {}),
      ...(parsedWeight !== undefined ? { weightKg: parsedWeight } : {}),
      ...(parsedTarget !== undefined ? { targetWeightKg: parsedTarget } : {}),
    });
    toast.success("Profil berhasil diperbarui! ✨");
    setShowProfileModal(false);
  };

  const handleResetProgress = () => {
    resetActiveDayToZero();
    toast.success("Perkembangan berhasil diatur ulang ke Hari 1");
    setShowResetModal(false);
  };

  const handleDeleteAll = async () => {
    setIsDeletingAll(true);
    try {
      if (authUser) {
        const res = await deleteUserAccount();
        if (!res.ok) {
          toast.error(res.message || "Gagal menghapus data akun");
          return;
        }
        toast.success("Akun & seluruh data berhasil dihapus permanen");
      } else {
        resetAllDemoData(false);
        toast.success("Semua data lokal berhasil dibersihkan");
      }
      setShowDeleteModal(false);
    } finally {
      setIsDeletingAll(false);
    }
  };

  return (
    <div className="space-y-4 pb-8 animate-in fade-in duration-300">
      {/* Top Header: SAYA + Help Button (matching screenshot) */}
      <div className="flex items-center justify-between px-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1A1A1A] font-display">
          SAYA
        </h1>
        <button
          onClick={() => setShowHelpModal(true)}
          className="w-8 h-8 rounded-full bg-cyan-50 text-cyan-600 hover:bg-cyan-100 grid place-items-center transition"
          title="Bantuan & Panduan"
        >
          <HelpCircle className="w-5 h-5" />
        </button>
      </div>

      {/* Cloud Account Card (White Card with green MASUK button matching screenshot) */}
      <div className="rounded-3xl bg-white border border-[#EBEBEB] p-5 shadow-xs space-y-3">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-neutral-200 text-neutral-600 grid place-items-center font-bold text-sm overflow-hidden shrink-0">
            {db.user.avatarUrl ? (
              <img
                src={db.user.avatarUrl}
                alt={db.user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-neutral-500 font-display">{initials}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-[#1A1A1A] truncate">
              {isCloudSynced ? db.user.name : "Simpan data ke akun cloud"}
            </h2>
            <p className="text-xs text-neutral-400 truncate">
              {isCloudSynced
                ? (authUser?.email ?? "Tersambung ke Supabase")
                : "Tidak pernah di cadangkan"}
            </p>
          </div>
        </div>

        <div>
          {isCloudSynced ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex-1 py-2.5 rounded-2xl bg-[#F0FDF4] text-emerald-700 text-xs font-bold hover:bg-emerald-100 transition"
              >
                Edit Akun
              </button>
              <button
                onClick={async () => {
                  await logout();
                  toast.success("Berhasil keluar dari akun");
                }}
                className="px-3 py-2.5 rounded-2xl bg-neutral-100 text-neutral-600 text-xs font-bold hover:bg-neutral-200 transition"
                title="Keluar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="w-full py-2.5 rounded-2xl bg-[#4ADE80] hover:bg-[#3ec772] text-[#0F391B] text-xs font-black tracking-wider uppercase text-center block shadow-xs transition active:scale-98"
            >
              MASUK
            </Link>
          )}
        </div>
      </div>

      {/* Promo Banner: HEMAT 74% HARI INI! Promo Black Friday (matching screenshot) */}
      <div className="relative overflow-hidden rounded-3xl bg-[#18181B] text-white p-4 sm:p-5 shadow-md border border-neutral-800 flex items-center justify-between">
        <div className="space-y-1 max-w-[70%]">
          <p className="text-xs font-extrabold text-[#F5C24D] uppercase tracking-wider">
            ✦ Promo Black Friday ✦
          </p>
          <h3 className="text-base sm:text-lg font-black tracking-tight font-display text-white">
            HEMAT 74% HARI INI!
          </h3>
          <p className="text-[11px] text-neutral-400">
            Dapatkan program makan custom & konsultasi gizi Yukie AI
          </p>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400/20 to-amber-700/10 grid place-items-center text-amber-300 shrink-0">
          <Sparkles className="w-7 h-7" />
        </div>
      </div>

      {/* Settings Group 1: Profil, Pengingat, Suara, Atur Ulang (matching cyan icons in screenshot) */}
      <div className="rounded-3xl bg-white border border-[#EBEBEB] overflow-hidden shadow-xs divide-y divide-neutral-100">
        <button
          onClick={() => setShowProfileModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-[#1A1A1A]">Profil Saya</span>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </button>

        <button
          onClick={() => setShowReminderModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <Bell className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-[#1A1A1A]">Pengingat</span>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </button>

        <button
          onClick={() => setShowSoundModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <Volume2 className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-[#1A1A1A]">Opsi suara</span>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </button>

        <button
          onClick={() => setShowResetModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-[#1A1A1A]">Atur Ulang Perkembangan</span>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </button>
      </div>

      {/* Settings Group 2: Bahasa, TTS, Hapus Semua Data (matching screenshot) */}
      <div className="rounded-3xl bg-white border border-[#EBEBEB] overflow-hidden shadow-xs divide-y divide-neutral-100">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <span className="text-sm font-bold text-[#1A1A1A] block">Opsi bahasa</span>
              <span className="text-[11px] text-neutral-400">Default (Bahasa Indonesia)</span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </div>

        <button
          onClick={() => setShowSoundModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-neutral-50 transition text-left"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#22D3EE]/15 text-[#0891B2] grid place-items-center shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-[#1A1A1A]">Opsi Suara (TTS)</span>
          </div>
          <ChevronRight className="w-4 h-4 text-neutral-300" />
        </button>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="w-full p-4 flex items-center justify-between hover:bg-red-50/50 transition text-left text-red-600"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 grid place-items-center shrink-0">
              <Trash2 className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold">Hapus semua data</span>
          </div>
          <ChevronRight className="w-4 h-4 text-red-300" />
        </button>
      </div>

      {/* Modal: Edit Profil */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h3 className="text-base font-bold text-[#1A1A1A]">Edit Profil Anda</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">Nama Panggilan</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm focus:border-cyan-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">Tinggi (cm)</label>
                  <input
                    type="number"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm focus:border-cyan-500 outline-hidden"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-neutral-600">Berat (kg)</label>
                  <input
                    type="number"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm focus:border-cyan-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-600">Target Berat (kg)</label>
                <input
                  type="number"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-sm focus:border-cyan-500 outline-hidden"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-bold shadow-md transition"
              >
                Simpan Profil
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Pengingat */}
      {showReminderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h3 className="text-base font-bold text-[#1A1A1A]">Jadwal Pengingat</h3>
              <button
                onClick={() => setShowReminderModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50">
                <span className="font-semibold text-neutral-800">Sarapan Pagi</span>
                <span className="text-cyan-700 font-bold">07:30 WIB</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50">
                <span className="font-semibold text-neutral-800">Makan Siang</span>
                <span className="text-cyan-700 font-bold">12:30 WIB</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50">
                <span className="font-semibold text-neutral-800">Makan Malam</span>
                <span className="text-cyan-700 font-bold">19:00 WIB</span>
              </div>
            </div>

            <button
              onClick={() => {
                toast.success("Pengingat aktif tersimpan");
                setShowReminderModal(false);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#1A1A1A] text-white text-xs font-bold"
            >
              Simpan Jadwal
            </button>
          </div>
        </div>
      )}

      {/* Modal: Opsi Suara */}
      {showSoundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h3 className="text-base font-bold text-[#1A1A1A]">Opsi Suara & Audio</h3>
              <button
                onClick={() => setShowSoundModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-neutral-800">Suara Beep Latihan</span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="w-4 h-4 accent-cyan-600 rounded"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-neutral-800">
                  Kecepatan Suara TTS
                </label>
                <select
                  value={ttsRate}
                  onChange={(e) => setTtsRate(e.target.value)}
                  className="w-full p-2 rounded-xl border border-neutral-200 text-xs"
                >
                  <option value="slow">Lambat (0.8x)</option>
                  <option value="normal">Normal (1.0x)</option>
                  <option value="fast">Cepat (1.2x)</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                toast.success("Preferensi audio tersimpan");
                setShowSoundModal(false);
              }}
              className="w-full py-2.5 rounded-2xl bg-[#1A1A1A] text-white text-xs font-bold"
            >
              Selesai
            </button>
          </div>
        </div>
      )}

      {/* Modal: Atur Ulang Perkembangan */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 grid place-items-center mx-auto">
              <RotateCcw className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-[#1A1A1A]">Atur Ulang Hari Ini?</h3>
              <p className="text-xs text-neutral-500">
                Piring misi dan status hari ini akan dimulai kembali dari awal.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 py-2.5 rounded-2xl bg-neutral-100 text-neutral-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                onClick={handleResetProgress}
                className="flex-1 py-2.5 rounded-2xl bg-[#1A1A1A] text-white text-xs font-bold"
              >
                Ya, Atur Ulang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Hapus Semua Data */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 grid place-items-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-red-600">Hapus Semua Data?</h3>
              <p className="text-xs text-neutral-500">
                Tindakan ini akan mengembalikan aplikasi ke kondisi awal. Data yang belum
                dicadangkan akan hilang.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeletingAll}
                className="flex-1 py-2.5 rounded-2xl bg-neutral-100 text-neutral-700 text-xs font-bold disabled:opacity-50"
              >
                Batal
              </button>
              <button
                onClick={handleDeleteAll}
                disabled={isDeletingAll}
                className="flex-1 py-2.5 rounded-2xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 disabled:opacity-50"
              >
                {isDeletingAll ? "Menghapus..." : "Hapus Semuanya"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Bantuan */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-neutral-100 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
              <h3 className="text-base font-bold text-[#1A1A1A]">Pusat Bantuan DietYuk</h3>
              <button
                onClick={() => setShowHelpModal(false)}
                className="w-8 h-8 rounded-full bg-neutral-100 grid place-items-center text-neutral-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-neutral-600">
              <div className="space-y-1">
                <p className="font-bold text-[#1A1A1A]">Cara memakai Resep 30 Hari:</p>
                <p>
                  Pilih hari di tab Resep untuk melihat panduan sarapan, makan siang, dan malam.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-[#1A1A1A]">Cara menjalankan Latihan Temukan:</p>
                <p>
                  Pilih menu latihan 2 menit atau HIIT untuk memulai timer interaktif pembakar
                  lemak.
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-[#1A1A1A]">Jepret Piring Misi:</p>
                <p>Klik tombol Mulai di tab Program untuk mencatat foto 3 piring harianmu.</p>
              </div>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="w-full py-2.5 rounded-2xl bg-[#1A1A1A] text-white text-xs font-bold"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
