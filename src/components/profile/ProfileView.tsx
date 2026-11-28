import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  Flame,
  HelpCircle,
  Lock,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Scale,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingDown,
  Upload,
  User,
  Zap,
} from "lucide-react";
import { useId, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import { useDietYuk } from "@/context/dietyuk-context";
import { cn, getUserInitials } from "@/lib/utils";
import {
  calculateAge,
  calculateBmi,
  calculateBmr,
  calculateDailyCalorieTarget,
} from "@/services/dietyuk-db";
import type { ActivityLevel, DietType, Gender, HealthGoal, WeightLogEntry } from "@/types/dietyuk";

const COMMON_ALLERGIES = ["Kacang", "Seafood", "Susu", "Telur", "Gluten", "Kedelai", "Ikan"];

const DIET_OPTIONS: Array<{ id: DietType; label: string }> = [
  { id: "tidak_ada", label: "🍽️ Bebas / Masakan Rumahan" },
  { id: "vegetarian", label: "🥗 Vegetarian" },
  { id: "vegan", label: "🌱 Vegan" },
  { id: "keto", label: "🥑 Ketogenik" },
  { id: "low_carb", label: "🥦 Low Carb" },
  { id: "intermittent_fasting", label: "⏳ Intermittent Fasting" },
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
  const initials = getUserInitials(user.fullName || user.name);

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
  const [customAllergy, setCustomAllergy] = useState("");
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
  const age = calculateAge(user.birthDate);
  const bmiInfo = calculateBmi(user.weightKg, user.heightCm);

  // Weight History list & Mini Chart calculations
  const weightLogs = useMemo(() => {
    const list = [...(user.weightHistory ?? [])];
    list.sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime());
    return list;
  }, [user.weightHistory]);

  const targetWeight = user.targetWeightKg ?? 52;
  const currentWeight = user.weightKg ?? 58;
  const remainingKg = Number((currentWeight - targetWeight).toFixed(1));

  // Handle Quick Weight update
  const handleSaveQuickWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(quickWeight);
    if (!val || val < 30 || val > 250) return;

    await recordWeightProgress(val, quickNote.trim() || undefined);
    setQuickWeight("");
    setQuickNote("");
    setWeightSuccessMsg(`Berat badan terbaru (${val} kg) berhasil dicatat!`);
    setTimeout(() => setWeightSuccessMsg(null), 4000);
  };

  // Handle Edit Profile Save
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
    setProfileSuccessMsg("Profil kesehatan berhasil diperbarui!");
    setTimeout(() => setProfileSuccessMsg(null), 4000);
  };

  // Handle Avatar file selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    setAvatarMsg(null);
    const res = await uploadAvatarImage(file);
    setIsUploadingAvatar(false);
    setAvatarMsg(res.message);
    setTimeout(() => setAvatarMsg(null), 4000);
  };

  // Handle Logout
  const handleLogout = async () => {
    if (window.confirm("Apakah kamu yakin ingin keluar dari akun DietYuk?")) {
      await logout();
      navigate({ to: "/login" });
    }
  };

  // Handle Delete Account
  const handleConfirmDeleteAccount = async () => {
    setIsDeleting(true);
    await deleteUserAccount();
    setIsDeleting(false);
    setShowDeleteModal(false);
    navigate({ to: "/login" });
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-6">
      {/* 1. Header Profil Card */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-xs relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
          {/* Avatar & Upload Trigger */}
          <div className="relative group shrink-0">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName || user.name}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-white shadow-md ring-2 ring-emerald-500/20"
              />
            ) : (
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-emerald-600 text-white font-display font-extrabold text-2xl sm:text-3xl grid place-items-center border-4 border-white shadow-md ring-2 ring-emerald-500/20">
                {initials}
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-slate-900 text-white hover:bg-emerald-600 shadow-md transition transform hover:scale-105"
              title="Ganti Foto Profil"
            >
              {isUploadingAvatar ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900">
                {user.fullName || user.name}
              </h1>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full text-[11px] font-bold border",
                  isBestiePlus
                    ? "bg-amber-50 text-amber-800 border-amber-200"
                    : "bg-emerald-50 text-emerald-800 border-emerald-200",
                )}
              >
                {isBestiePlus ? "Bestie+ VIP" : "Paket Starter"}
              </span>
            </div>

            <p className="text-xs text-slate-500 mb-3 truncate">
              {authUser?.email || "Akun Terverifikasi"} • {age} tahun •{" "}
              {user.gender === "laki-laki" ? "Laki-laki" : "Perempuan"}
            </p>

            {/* Quick Metrics Badges */}
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-bold text-slate-700 flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-emerald-600" />
                <span>
                  BMI {bmiInfo.bmi} ({bmiInfo.category})
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 font-bold text-emerald-800 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-emerald-600" />
                <span>{user.dailyCalorieTarget ?? 1600} kkal/hari</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200/80 font-bold text-slate-700 flex items-center gap-1.5">
                <span>🔥 Streak {db.streak.currentStreak} Hari</span>
              </div>
            </div>

            {avatarMsg && (
              <p className="mt-2 text-xs font-semibold text-emerald-700 animate-in fade-in">
                {avatarMsg}
              </p>
            )}
          </div>

          {/* Edit Profil Button Trigger */}
          <div className="shrink-0 mt-2 sm:mt-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditingProfile(!isEditingProfile)}
              className="rounded-2xl border-slate-300 font-bold text-xs flex items-center gap-1.5 px-4"
            >
              <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
              {isEditingProfile ? "Tutup Form" : "Edit Profil"}
            </Button>
          </div>
        </div>

        {profileSuccessMsg && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {profileSuccessMsg}
          </div>
        )}
      </section>

      {/* 2. Form Edit Profil (Toggleable / Expandable) */}
      {isEditingProfile && (
        <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-7 shadow-xs space-y-5 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              Edit Data Diri & Preferensi Sehat
            </h2>
            <p className="text-xs text-slate-500">
              Perubahan akan langsung mengupdate kalkulasi BMI, BMR, dan Target Kalori harian.
            </p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={editBirthDate}
                  onChange={(e) => setEditBirthDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={editGender}
                  onChange={(e) => setEditGender(e.target.value as Gender)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="perempuan">Perempuan</option>
                  <option value="laki-laki">Laki-laki</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tinggi Badan (cm)
                </label>
                <input
                  type="number"
                  value={editHeightCm}
                  onChange={(e) => setEditHeightCm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Target Berat (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={editTargetWeightKg}
                  onChange={(e) => setEditTargetWeightKg(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Aktivitas Harian
                </label>
                <select
                  value={editActivityLevel}
                  onChange={(e) => setEditActivityLevel(e.target.value as ActivityLevel)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="jarang_bergerak">Jarang Bergerak (Banyak duduk)</option>
                  <option value="cukup_aktif">Cukup Aktif (Olahraga 2-4x seminggu)</option>
                  <option value="sangat_aktif">Sangat Aktif (Olahraga intensif 5+ kali)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tujuan Utama
                </label>
                <select
                  value={editGoal}
                  onChange={(e) => setEditGoal(e.target.value as HealthGoal)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="turun_berat">Turun Berat Badan</option>
                  <option value="naik_berat">Naik Berat Badan</option>
                  <option value="jaga_berat">Jaga Berat Ideal</option>
                  <option value="hidup_sehat">Hidup Sehat & Berenergi</option>
                </select>
              </div>
            </div>

            {/* Alergi Chips */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Pantangan Alergi
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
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
                        "px-2.5 py-1 rounded-lg text-xs font-bold border transition",
                        sel
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100",
                      )}
                    >
                      {alg}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pola Diet */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Pola Diet
              </label>
              <select
                value={editDietType}
                onChange={(e) => setEditDietType(e.target.value as DietType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-900 focus:outline-hidden focus:border-emerald-500"
              >
                {DIET_OPTIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditingProfile(false)}
                className="rounded-xl font-bold text-xs"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs"
              >
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </section>
      )}

      {/* 3. Progres Berat Badan & Riwayat Timbangan */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Left: Input Cepat Berat Badan Baru */}
        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display font-extrabold text-base text-slate-900">
                Ubah Berat Badan Saat Ini ⚖️
              </h2>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                Live Stat
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Perbarui beratmu secara berkala. Grafik progres akan otomatis terhubung.
            </p>

            <form onSubmit={handleSaveQuickWeight} className="space-y-3">
              <div>
                <label
                  htmlFor="quickWeightInput"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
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
                    placeholder={String(currentWeight)}
                    value={quickWeight}
                    onChange={(e) => setQuickWeight(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-extrabold text-slate-900 pr-12 focus:outline-hidden focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    required
                  />
                  <span className="absolute right-3.5 top-3 text-xs font-bold text-slate-400">
                    kg
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="quickWeightNote"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Catatan Singkat (Opsional)
                </label>
                <input
                  id="quickWeightNote"
                  type="text"
                  placeholder="Contoh: Timbangan pagi sebelum sarapan"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  className="w-full px-4 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <Button
                type="submit"
                className="w-full py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs transition"
              >
                Catat Berat Baru
              </Button>
            </form>

            {weightSuccessMsg && (
              <p className="mt-3 text-xs font-bold text-emerald-700 animate-in fade-in flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                {weightSuccessMsg}
              </p>
            )}
          </div>

          {/* Sisa Menuju Target */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Posisi Sekarang</span>
              <span className="font-extrabold text-slate-800 text-sm">{currentWeight} kg</span>
            </div>
            <div className="text-right">
              <span className="text-slate-400 block text-[11px]">Selisih Target</span>
              <span className="font-extrabold text-emerald-700 text-sm">
                {remainingKg === 0
                  ? "Target Tercapai! 🎉"
                  : `${Math.abs(remainingKg)} kg lagi (${remainingKg > 0 ? "turun" : "naik"})`}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Grafik Mini Progress & Riwayat Timbangan */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display font-extrabold text-base text-slate-900 flex items-center gap-1.5">
                <TrendingDown className="w-4 h-4 text-emerald-600" />
                Grafik Progres Berat Badan
              </h2>
              <p className="text-xs text-slate-500">
                Targetmu: <b>{targetWeight} kg</b>
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400">
              {weightLogs.length} Catatan
            </span>
          </div>

          {/* Mini Progress Visual Chart */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
            {weightLogs.length > 0 ? (
              <div className="space-y-3">
                {/* SVG Mini Trendline */}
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
                          {/* Tooltip on hover */}
                          <div className="opacity-0 group-hover:opacity-100 transition absolute -top-8 px-2 py-0.5 rounded-md bg-slate-900 text-white text-[10px] font-bold whitespace-nowrap pointer-events-none z-10">
                            {log.weightKg} kg ({log.date})
                          </div>

                          <span className="text-[10px] font-bold text-slate-700">
                            {log.weightKg}
                          </span>

                          <div
                            className="w-full max-w-[32px] rounded-t-lg bg-emerald-500/80 group-hover:bg-emerald-600 transition-all"
                            style={{ height: `${heightPercent}%` }}
                          />

                          <span className="text-[9px] font-semibold text-slate-400 truncate w-full text-center">
                            {log.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-1">
                <p className="text-xs font-bold text-slate-700">
                  Grafikmu Masih Bersih Nih, Yuk Mulai! ✨
                </p>
                <p className="text-[11px] text-slate-500">
                  Catat berat badan pertamamu di kolom sebelah kiri untuk mulai melacak progres
                  santaimu.
                </p>
              </div>
            )}
          </div>

          {/* Riwayat Timbangan List */}
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Riwayat Terakhir
            </h3>
            {weightLogs.map((item) => (
              <div
                key={item.id}
                className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-800">{item.weightKg} kg</span>
                  {item.note && (
                    <span className="text-slate-500 truncate max-w-[140px] sm:max-w-[200px]">
                      • {item.note}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium text-slate-400">{item.date}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Aksi Akun: Pengaturan, Kebijakan Privasi, Logout, Hapus Akun */}
      <section className="rounded-3xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="font-display font-extrabold text-base text-slate-900">
          Pengaturan & Keamanan Akun
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Tombol Pengaturan */}
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition text-left flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0">
              <Settings className="w-4 h-4 text-slate-700" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Pengaturan</p>
              <p className="text-[11px] text-slate-500">Notifikasi & Jam Makan</p>
            </div>
          </button>

          {/* Tombol Kebijakan Privasi */}
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100/80 transition text-left flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900">Kebijakan Privasi</p>
              <p className="text-[11px] text-slate-500">Keamanan data & foto</p>
            </div>
          </button>

          {/* Tombol Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="p-4 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-rose-50/50 hover:border-rose-200 transition text-left flex items-start gap-3 group"
          >
            <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0 group-hover:border-rose-200">
              <LogOut className="w-4 h-4 text-slate-700 group-hover:text-rose-600" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-slate-900 group-hover:text-rose-600">
                Keluar Akun
              </p>
              <p className="text-[11px] text-slate-500">Akhiri sesi ini</p>
            </div>
          </button>

          {/* Tombol Hapus Akun */}
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="p-4 rounded-2xl border border-rose-200/80 bg-rose-50/30 hover:bg-rose-50 transition text-left flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-white border border-rose-200 shadow-2xs shrink-0">
              <Trash2 className="w-4 h-4 text-rose-600" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-rose-700">Hapus Akun</p>
              <p className="text-[11px] text-rose-500">Hapus semua catatan</p>
            </div>
          </button>
        </div>
      </section>

      {/* MODAL 1: PENGATURAN */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-600" />
                Pengaturan DietYuk
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-800">Jam Tenang (Quiet Hours)</p>
                <p className="text-slate-500">
                  Yukie AI tidak akan mengirimkan pesan WhatsApp antara pukul <b>22:00 s.d 06:30</b>
                  .
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-800">Auto-Stop Pengingat</p>
                <p className="text-slate-500">
                  Pengingat jam makan otomatis nonaktif saat 3 foto (sarapan, siang, malam) selesai.
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                <p className="font-bold text-slate-800">Integrasi WhatsApp</p>
                <p className="text-slate-500">
                  Nomor terdaftar: <b>{user.whatsappNumber || "Belum diatur"}</b>
                </p>
              </div>
            </div>

            <Button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
            >
              Tutup Pengaturan
            </Button>
          </div>
        </div>
      )}

      {/* MODAL 2: KEBIJAKAN PRIVASI */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Kebijakan Privasi & Keamanan
              </h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="text-slate-400 hover:text-slate-700 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-600 leading-relaxed max-h-72 overflow-y-auto pr-1">
              <p>
                <b>1. Privasi Foto Piring Makanan:</b> Foto sarapan, makan siang, dan makan malam
                kamu hanya dapat dilihat oleh kamu sendiri. Seluruh data dilindungi enkripsi Row
                Level Security (RLS) di database Supabase.
              </p>
              <p>
                <b>2. Data Medis & Perhitungan:</b> Perhitungan BMI, BMR, dan Target Kalori adalah
                estimasi berbasis rumus ilmiah Mifflin-St Jeor untuk edukasi gaya hidup sehat dan
                bukan merupakan resep diagnosis medis pengganti dokter spesialis.
              </p>
              <p>
                <b>3. Keamanan Akun:</b> DietYuk tidak pernah membagikan nomor WhatsApp atau data
                pribadi kepada pihak ketiga untuk kepentingan iklan.
              </p>
            </div>

            <Button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
            >
              Saya Mengerti
            </Button>
          </div>
        </div>
      )}

      {/* MODAL 3: KONFIRMASI HAPUS AKUN */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-rose-200 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 rounded-2xl bg-rose-100 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-slate-900">
                  Hapus Akun Permanen?
                </h3>
                <p className="text-xs text-slate-500">Tindakan ini tidak dapat dibatalkan.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Semua riwayat jepretan piring, streak harian, riwayat berat badan, dan profil
              kesehatanmu akan dihapus dari server secara permanen.
            </p>

            <div className="flex items-center gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 rounded-2xl font-bold text-xs"
                disabled={isDeleting}
              >
                Batal
              </Button>
              <Button
                type="button"
                onClick={handleConfirmDeleteAccount}
                disabled={isDeleting}
                className="flex-1 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-xs"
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
