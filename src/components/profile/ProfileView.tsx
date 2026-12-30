import {
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  Flame,
  LogIn,
  LogOut,
  RotateCcw,
  Scale,
  Settings,
  Shield,
  ShieldCheck,
  Trash2,
  TrendingDown,
  User,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { isAuthorizedAdminEmail } from "@/config/dietyuk-constants";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn, getUserInitials } from "@/lib/utils";
import {
  calculateAge,
  calculateBmi,
  calculateBmr,
  calculateDailyCalorieTarget,
  formatSubscriptionStatusLabel,
} from "@/services/dietyuk-db";
import type { ActivityLevel, DietType, Gender, HealthGoal, WeightLogEntry } from "@/types/dietyuk";

const COMMON_ALLERGIES = ["Kacang", "Seafood", "Susu", "Telur", "Gluten", "Kedelai", "Ikan"];

const DIET_OPTIONS: Array<{ id: DietType; label: string }> = [
  { id: "tidak_ada", label: "Bebas / Masakan Rumahan" },
  { id: "vegetarian", label: "Vegetarian" },
  { id: "vegan", label: "Vegan" },
  { id: "keto", label: "Ketogenik" },
  { id: "low_carb", label: "Low Carb" },
  { id: "intermittent_fasting", label: "Intermittent Fasting" },
];

export function ProfileView() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    db,
    authUser,
    updateFullProfile,
    recordWeightProgress,
    uploadAvatarImage,
    deleteUserAccount,
    logout,
  } = useDietYuk();

  const user = db.user;
  const isBestiePlus = user.planTier === "bestie_plus";
  const isAdmin = Boolean(
    authUser && (user.role === "admin" || isAuthorizedAdminEmail(authUser.email)),
  );
  const isGuest = !authUser;
  const displayName = isGuest ? "Mode Tamu" : user.fullName || user.name;
  const initials = isGuest ? "T" : getUserInitials(displayName);

  // Quick weight update state
  const [quickWeight, setQuickWeight] = useState<string>("");
  const [quickNote, setQuickNote] = useState<string>("");
  const [weightSuccessMsg, setWeightSuccessMsg] = useState<string | null>(null);

  // Edit Profil toggle & form state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editFullName, setEditFullName] = useState(user.fullName || user.name || "");
  const [editBirthDate, setEditBirthDate] = useState(user.birthDate || "2001-05-14");
  const [editGender, setEditGender] = useState<Gender>(user.gender || "perempuan");
  const [editHeightCm, setEditHeightCm] = useState(String(user.heightCm || 160));
  const [editWeightKg, setEditWeightKg] = useState(String(user.weightKg || 58));
  const [editTargetWeightKg, setEditTargetWeightKg] = useState(String(user.targetWeightKg || 52));
  const [editActivityLevel, setEditActivityLevel] = useState<ActivityLevel>(
    user.activityLevel || "cukup_aktif",
  );
  const [editGoal, setEditGoal] = useState<HealthGoal>((user.goal as HealthGoal) || "turun_berat");
  const [editAllergies, setEditAllergies] = useState<string[]>(user.allergies ?? []);
  const [editDietType, setEditDietType] = useState<DietType>(user.dietType ?? "tidak_ada");
  const [profileSuccessMsg, setProfileSuccessMsg] = useState<string | null>(null);

  // Avatar uploading
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [avatarMsg, setAvatarMsg] = useState<string | null>(null);

  // Modals
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Derived calculations
  const hasHealthMetrics = Boolean(user.weightKg && user.heightCm);
  const age = user.birthDate ? calculateAge(user.birthDate) : null;
  const bmiInfo = hasHealthMetrics ? calculateBmi(user.weightKg, user.heightCm) : null;

  // Weight History list
  const weightLogs = useMemo(() => {
    const list = [...(user.weightHistory ?? [])];
    list.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
    return list;
  }, [user.weightHistory]);

  const targetWeight = user.targetWeightKg ?? 52;
  const currentWeight = user.weightKg ?? 0;
  const remainingKg = currentWeight > 0 ? Number((currentWeight - targetWeight).toFixed(1)) : 0;

  const handleSaveQuickWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(quickWeight);
    if (!val || val < 30 || val > 250) return;

    await recordWeightProgress(val, quickNote.trim() || undefined);
    setQuickWeight("");
    setQuickNote("");
    setWeightSuccessMsg(`Berat badan terbaru (${val} kg) berhasil dicatat.`);
    setTimeout(() => setWeightSuccessMsg(null), 4000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseFloat(editHeightCm) || 160;
    const w = parseFloat(editWeightKg) || 58;
    const tw = parseFloat(editTargetWeightKg) || 52;
    const calcAge = calculateAge(editBirthDate);
    const bmiVal = calculateBmi(w, h).bmi;
    const bmrVal = calculateBmr(w, h, calcAge, editGender);
    const calTarget = calculateDailyCalorieTarget(bmrVal, editActivityLevel, editGoal);

    await updateFullProfile({
      fullName: editFullName.trim(),
      name: editFullName.trim().split(" ")[0] || editFullName.trim(),
      birthDate: editBirthDate,
      gender: editGender,
      heightCm: h,
      weightKg: w,
      targetWeightKg: tw,
      activityLevel: editActivityLevel,
      goal: editGoal,
      allergies: editAllergies,
      dietType: editDietType,
      bmi: bmiVal,
      bmr: bmrVal,
      dailyCalorieTarget: calTarget,
    });

    setIsEditingProfile(false);
    setProfileSuccessMsg("Profil kesehatan berhasil diperbarui.");
    setTimeout(() => setProfileSuccessMsg(null), 4000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    setAvatarMsg(null);
    const res = await uploadAvatarImage(file);
    setIsUploadingAvatar(false);

    if (res.ok) {
      setAvatarMsg("Foto profil berhasil diperbarui.");
      setTimeout(() => setAvatarMsg(null), 4000);
    } else {
      setAvatarMsg(res.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate({ to: "/login" });
  };

  const handleConfirmDeleteAccount = async () => {
    setIsDeleting(true);
    const res = await deleteUserAccount();
    setIsDeleting(false);
    setShowDeleteModal(false);
    if (res.ok) {
      void navigate({ to: "/login" });
    }
  };

  return (
    <div className="space-y-6 pb-6 text-[#1A1A1A]">
      {/* 1. Header Profil Minimalis */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Avatar */}
          <div className="relative shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={displayName}
                className="w-20 h-20 rounded-full object-cover border border-[#EDEDED]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#5A8F6E] text-white font-display font-bold text-2xl grid place-items-center">
                {initials}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="absolute bottom-0 right-0 p-1.5 rounded-full bg-[#1A1A1A] text-white hover:bg-[#5A8F6E] transition"
              title="Ganti Foto Profil"
            >
              <Camera className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="font-display font-bold text-xl text-[#1A1A1A]">{displayName}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F7F7F7] border border-[#EDEDED] text-[#1A1A1A]">
                {isGuest ? "Belum Login" : isBestiePlus ? "Bestie+ VIP" : "Paket Starter"}
              </span>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#1A1A1A] text-white inline-flex items-center gap-1 hover:bg-black transition shadow-xs"
                >
                  <Shield className="w-3 h-3 text-[#5A8F6E]" />
                  <span>Admin Panel</span>
                </Link>
              )}
            </div>

            <p className="text-xs text-[#8A8A8A] mb-3 truncate">
              {isGuest
                ? "Belum masuk ke akun • Masuk untuk menyimpan progres ke cloud"
                : `${authUser?.email || "Akun Terverifikasi"}${age ? ` • ${age} tahun` : ""} • ${user.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}`}
            </p>
            {!isGuest && formatSubscriptionStatusLabel(user) && (
              <p className="text-[11px] font-medium text-[#5A8F6E] -mt-2 mb-3">
                {formatSubscriptionStatusLabel(user)}
              </p>
            )}

            {/* Quick Metrics Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-xl bg-white border border-[#EDEDED] font-semibold text-[#1A1A1A] flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                <span>
                  {bmiInfo ? `BMI ${bmiInfo.bmi} (${bmiInfo.category})` : "BMI belum diatur"}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white border border-[#EDEDED] font-semibold text-[#5A8F6E] flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#5A8F6E] stroke-[1.75]" />
                <span>{user.dailyCalorieTarget ?? 1600} kkal/hari</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-white border border-[#EDEDED] font-semibold text-[#1A1A1A] flex items-center gap-1.5">
                <span>Streak {db.streak.currentStreak} Hari</span>
              </div>
            </div>

            {avatarMsg && <p className="mt-2 text-xs text-[#5A8F6E]">{avatarMsg}</p>}
          </div>

          {/* Action Buttons */}
          <div className="shrink-0 flex flex-wrap items-center justify-center gap-2">
            {isGuest ? (
              <>
                <Link
                  to="/login"
                  className="rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold flex items-center gap-1.5 px-4 py-2 transition"
                >
                  <LogIn className="w-3.5 h-3.5 stroke-[2]" />
                  Masuk / Daftar
                </Link>
                <Link
                  to="/onboarding"
                  className="rounded-xl border border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold flex items-center gap-1.5 px-3 py-2 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                  Mulai Kuis
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/onboarding"
                  className="rounded-xl border border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold flex items-center gap-1.5 px-3 py-2 transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                  Ulangi Kuis
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                  className="rounded-xl border-[#EDEDED] hover:bg-[#F7F7F7] text-[#1A1A1A] text-xs font-semibold flex items-center gap-1.5 px-4"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#8A8A8A] stroke-[1.75]" />
                  {isEditingProfile ? "Tutup Form" : "Edit Profil"}
                </Button>
              </>
            )}
          </div>
        </div>

        {profileSuccessMsg && (
          <div className="mt-4 p-3 rounded-xl bg-[#F7F7F7] border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] flex items-center gap-2">
            <Check className="w-4 h-4 text-[#5A8F6E] stroke-[2.5]" />
            {profileSuccessMsg}
          </div>
        )}
      </section>

      {/* 2. Form Edit Profil */}
      {isEditingProfile && (
        <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-5">
          <div className="border-b border-[#EDEDED] pb-3">
            <h2 className="font-display font-bold text-base text-[#1A1A1A]">
              Edit Data Diri & Preferensi
            </h2>
            <p className="text-xs text-[#8A8A8A] mt-0.5">
              Perubahan akan memperbarui kalkulasi BMI dan target kalori secara otomatis.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={editBirthDate}
                  onChange={(e) => setEditBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-sm text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={editGender}
                  onChange={(e) => setEditGender(e.target.value as Gender)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                >
                  <option value="perempuan">Perempuan</option>
                  <option value="laki-laki">Laki-laki</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Tinggi Badan (cm)
                </label>
                <input
                  type="number"
                  value={editHeightCm}
                  onChange={(e) => setEditHeightCm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Target Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={editTargetWeightKg}
                  onChange={(e) => setEditTargetWeightKg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Aktivitas Harian
                </label>
                <select
                  value={editActivityLevel}
                  onChange={(e) => setEditActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                >
                  <option value="jarang_bergerak">Jarang Bergerak</option>
                  <option value="cukup_aktif">Cukup Aktif</option>
                  <option value="sangat_aktif">Sangat Aktif</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1A1A1A] mb-1">
                  Tujuan Utama
                </label>
                <select
                  value={editGoal}
                  onChange={(e) => setEditGoal(e.target.value as HealthGoal)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EDEDED] text-xs font-semibold text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                >
                  <option value="turun_berat">Turun Berat Badan</option>
                  <option value="jaga_berat">Jaga Berat Ideal</option>
                  <option value="naik_berat">Naik Berat Badan</option>
                  <option value="hidup_sehat">Hidup Sehat & Bugar</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1A1A1A] mb-1.5">
                Pantangan Alergi
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_ALLERGIES.map((alg) => {
                  const sel = editAllergies.includes(alg);
                  return (
                    <button
                      key={alg}
                      type="button"
                      onClick={() =>
                        setEditAllergies((prev) =>
                          prev.includes(alg) ? prev.filter((x) => x !== alg) : [...prev, alg],
                        )
                      }
                      className={cn(
                        "px-2.5 py-1 rounded-lg text-xs font-semibold border transition",
                        sel
                          ? "bg-[#5A8F6E] text-white border-[#5A8F6E]"
                          : "bg-white text-[#1A1A1A] border-[#EDEDED] hover:border-[#8A8A8A]",
                      )}
                    >
                      {alg}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditingProfile(false)}
                className="rounded-xl border-[#EDEDED] text-xs font-semibold text-[#1A1A1A]"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
              >
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* 3. Progres Berat Badan & Riwayat */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Ubah Berat Badan Saat Ini */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#EDEDED] p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display font-bold text-base text-[#1A1A1A]">
              Ubah Berat Badan Saat Ini
            </h2>
            <p className="text-xs text-[#8A8A8A] mt-0.5 mb-4">
              Perbarui beratmu secara berkala untuk melacak progres secara otomatis.
            </p>

            <form onSubmit={handleSaveQuickWeight} className="space-y-3">
              <div>
                <label
                  htmlFor="quickWeightInput"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                >
                  Berat Badan Baru (kg)
                </label>
                <div className="relative">
                  <input
                    id="quickWeightInput"
                    type="number"
                    step="0.1"
                    min="30"
                    max="250"
                    placeholder={currentWeight > 0 ? String(currentWeight) : "Contoh: 58"}
                    value={quickWeight}
                    onChange={(e) => setQuickWeight(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-[#EDEDED] text-sm font-bold text-[#1A1A1A] pr-12 focus:outline-none focus:border-[#5A8F6E]"
                    required
                  />
                  <span className="absolute right-3.5 top-3 text-xs text-[#8A8A8A]">kg</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quickWeightNote"
                  className="block text-xs font-semibold text-[#1A1A1A] mb-1"
                >
                  Catatan Singkat (Opsional)
                </label>
                <input
                  id="quickWeightNote"
                  type="text"
                  placeholder="Contoh: Pagi hari sebelum sarapan"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-[#EDEDED] text-xs text-[#1A1A1A] focus:outline-none focus:border-[#5A8F6E]"
                />
              </div>

              <Button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white font-semibold text-xs transition"
              >
                Catat Berat Baru
              </Button>
            </form>

            {weightSuccessMsg && (
              <p className="mt-3 text-xs text-[#5A8F6E] flex items-center gap-1.5 font-medium">
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                {weightSuccessMsg}
              </p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[#EDEDED] flex items-center justify-between text-xs">
            <div>
              <span className="text-[#8A8A8A] block text-[11px]">Posisi Sekarang</span>
              <span className="font-bold text-[#1A1A1A] text-sm">
                {currentWeight > 0 ? `${currentWeight} kg` : "Belum diisi"}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[#8A8A8A] block text-[11px]">Target</span>
              <span className="font-bold text-[#5A8F6E] text-sm">
                {currentWeight > 0
                  ? `${targetWeight} kg (${remainingKg === 0 ? "Tercapai" : `${Math.abs(remainingKg)} kg selisih`})`
                  : `${targetWeight} kg`}
              </span>
            </div>
          </div>
        </div>

        {/* Riwayat & Grafik Mini */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-base text-[#1A1A1A]">
                Grafik Progres Berat Badan
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Targetmu: <b className="text-[#1A1A1A]">{targetWeight} kg</b>
              </p>
            </div>
            <span className="text-xs text-[#8A8A8A]">{weightLogs.length} Catatan</span>
          </div>

          <div className="p-4 rounded-xl border border-[#EDEDED] bg-white">
            {weightLogs.length > 0 ? (
              <div className="h-28 w-full flex items-end gap-2 pt-2">
                {weightLogs
                  .slice(0, 7)
                  .reverse()
                  .map((log, idx, arr) => {
                    const minW = Math.min(...arr.map((x) => x.weightKg), targetWeight) - 2;
                    const maxW = Math.max(...arr.map((x) => x.weightKg)) + 2;
                    const range = Math.max(1, maxW - minW);
                    const heightPercent = Math.max(
                      15,
                      Math.min(100, Math.round(((log.weightKg - minW) / range) * 100)),
                    );

                    return (
                      <div
                        key={log.id}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-1 group relative"
                      >
                        <span className="text-[10px] font-semibold text-[#1A1A1A]">
                          {log.weightKg}
                        </span>
                        <div
                          className="w-full max-w-[28px] rounded-t bg-[#5A8F6E] transition-all"
                          style={{ height: `${heightPercent}%` }}
                        />
                        <span className="text-[9px] text-[#8A8A8A] truncate w-full text-center">
                          {log.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-6">
                <p className="text-xs font-semibold text-[#1A1A1A]">
                  Grafikmu Masih Bersih, Yuk Mulai
                </p>
                <p className="text-[11px] text-[#8A8A8A] mt-0.5">
                  Catat berat badan pertama di kolom sebelah kiri untuk mulai melacak progres.
                </p>
              </div>
            )}
          </div>

          <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
            <h3 className="text-[11px] font-semibold text-[#8A8A8A] uppercase tracking-wider mb-1">
              Riwayat Terakhir
            </h3>
            {weightLogs.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2 rounded-lg border border-[#EDEDED] flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#1A1A1A]">{item.weightKg} kg</span>
                  {item.note && (
                    <span className="text-[#8A8A8A] truncate max-w-[180px]">• {item.note}</span>
                  )}
                </div>
                <span className="text-[11px] text-[#8A8A8A]">{item.date}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Aksi Akun: Pengaturan, Privasi, Logout, Hapus Akun */}
      <section className="rounded-2xl bg-white border border-[#EDEDED] p-6 space-y-4">
        <h2 className="font-display font-bold text-base text-[#1A1A1A]">Pengaturan & Akun</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="p-4 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] transition text-left flex items-start gap-3"
          >
            <Settings className="w-4 h-4 text-[#8A8A8A] shrink-0 mt-0.5 stroke-[1.75]" />
            <div>
              <p className="text-xs font-semibold text-[#1A1A1A]">Pengaturan</p>
              <p className="text-[11px] text-[#8A8A8A]">Notifikasi & jam makan</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="p-4 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] transition text-left flex items-start gap-3"
          >
            <ShieldCheck className="w-4 h-4 text-[#8A8A8A] shrink-0 mt-0.5 stroke-[1.75]" />
            <div>
              <p className="text-xs font-semibold text-[#1A1A1A]">Kebijakan Privasi</p>
              <p className="text-[11px] text-[#8A8A8A]">Keamanan data & foto</p>
            </div>
          </button>

          {isGuest ? (
            <Link
              to="/login"
              className="p-4 rounded-xl border border-[#5A8F6E]/40 bg-[#5A8F6E]/5 hover:border-[#5A8F6E] transition text-left flex items-start gap-3 sm:col-span-2"
            >
              <LogIn className="w-4 h-4 text-[#5A8F6E] shrink-0 mt-0.5 stroke-[2]" />
              <div>
                <p className="text-xs font-semibold text-[#1A1A1A]">Masuk / Daftar Akun</p>
                <p className="text-[11px] text-[#8A8A8A]">
                  Belum login? Masuk dengan Google atau email untuk menyimpan progres
                </p>
              </div>
            </Link>
          ) : (
            <>
              <button
                type="button"
                onClick={handleLogout}
                className="p-4 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] transition text-left flex items-start gap-3"
              >
                <LogOut className="w-4 h-4 text-[#8A8A8A] shrink-0 mt-0.5 stroke-[1.75]" />
                <div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">Keluar Akun</p>
                  <p className="text-[11px] text-[#8A8A8A]">Akhiri sesi ini</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="p-4 rounded-xl border border-[#EDEDED] hover:border-[#1A1A1A] transition text-left flex items-start gap-3"
              >
                <Trash2 className="w-4 h-4 text-[#8A8A8A] shrink-0 mt-0.5 stroke-[1.75]" />
                <div>
                  <p className="text-xs font-semibold text-[#1A1A1A]">Hapus Akun</p>
                  <p className="text-[11px] text-[#8A8A8A]">Hapus semua catatan</p>
                </div>
              </button>
            </>
          )}
        </div>
      </section>

      {/* MODAL 1: PENGATURAN */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-[#EDEDED] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#8A8A8A]" />
                Pengaturan DietYuk
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="text-[#8A8A8A] hover:text-[#1A1A1A] text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl border border-[#EDEDED] space-y-1">
                <p className="font-semibold text-[#1A1A1A]">Jam Tenang (Quiet Hours)</p>
                <p className="text-[#8A8A8A]">
                  Yukie AI tidak akan mengirimkan pesan antara pukul 22:00 s.d 06:30.
                </p>
              </div>

              <div className="p-3.5 rounded-xl border border-[#EDEDED] space-y-1">
                <p className="font-semibold text-[#1A1A1A]">Auto-Stop Pengingat</p>
                <p className="text-[#8A8A8A]">
                  Pengingat jam makan otomatis nonaktif saat 3 foto harian selesai.
                </p>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="w-full rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
            >
              Tutup Pengaturan
            </Button>
          </div>
        </div>
      )}

      {/* MODAL 2: KEBIJAKAN PRIVASI */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-2xl p-6 border border-[#EDEDED] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-[#1A1A1A] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#5A8F6E]" />
                Kebijakan Privasi
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="text-[#8A8A8A] hover:text-[#1A1A1A] text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs text-[#4A4A4A] leading-relaxed max-h-72 overflow-y-auto pr-1">
              <p>
                <b>1. Privasi Foto Piring Makanan:</b> Foto sarapan, makan siang, dan makan malam
                kamu hanya dapat dilihat oleh akun kamu sendiri. Dilindungi enkripsi Row Level
                Security (RLS).
              </p>
              <p>
                <b>2. Data Kesehatan:</b> Perhitungan BMI, BMR, dan Target Kalori adalah estimasi
                berbasis rumus Mifflin-St Jeor untuk edukasi gaya hidup sehat dan bukan diagnosa
                medis.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full rounded-xl bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-semibold"
            >
              Saya Mengerti
            </Button>
          </div>
        </div>
      )}

      {/* MODAL 3: HAPUS AKUN */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-[#1A1A1A]/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 border border-[#EDEDED] space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl border border-[#EDEDED] shrink-0">
                <AlertTriangle className="w-5 h-5 text-[#1A1A1A]" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#1A1A1A]">Hapus Akun?</h3>
                <p className="text-xs text-[#8A8A8A]">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>

            <p className="text-xs text-[#8A8A8A] leading-relaxed">
              Semua riwayat foto piring, streak, riwayat berat badan, dan profil akan dihapus secara
              permanen.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 rounded-xl border-[#EDEDED] text-xs font-semibold text-[#1A1A1A]"
                disabled={isDeleting}
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDeleteAccount}
                disabled={isDeleting}
                className="flex-1 rounded-xl bg-[#1A1A1A] hover:bg-black text-white text-xs font-semibold"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus Akun"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
