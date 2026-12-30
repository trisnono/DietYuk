-- =============================================================================
-- DietYuk Complete Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Note: Jalankan SQL ini via Supabase SQL Editor
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Bestie',
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  city TEXT NOT NULL DEFAULT 'Sekitar Kamu',
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  location_source TEXT NOT NULL DEFAULT 'manual' CHECK (location_source IN ('auto_gps', 'manual')),
  whatsapp_number TEXT NOT NULL DEFAULT '',
  goal TEXT NOT NULL DEFAULT 'turun_berat',
  activity_role TEXT NOT NULL DEFAULT 'pekerja_muda',
  plan_tier TEXT NOT NULL DEFAULT 'starter' CHECK (plan_tier IN ('starter', 'bestie_plus')),
  billing_cycle TEXT CHECK (billing_cycle IN ('monthly', 'quarterly')),
  subscription_expires_at TIMESTAMPTZ,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  avatar_emoji TEXT NOT NULL DEFAULT '🙋‍♀️',
  avatar_url TEXT,
  birth_date DATE,
  gender TEXT CHECK (gender IN ('laki-laki', 'perempuan', 'male', 'female')),
  height_cm NUMERIC,
  weight_kg NUMERIC,
  target_weight_kg NUMERIC,
  activity_level TEXT CHECK (activity_level IN ('jarang_bergerak', 'cukup_aktif', 'sangat_aktif')),
  allergies TEXT[] DEFAULT '{}',
  diet_type TEXT DEFAULT 'tidak_ada',
  bmi NUMERIC,
  bmr NUMERIC,
  daily_calorie_target INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrasi aman untuk database yang sudah berjalan:
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS birth_date DATE;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS gender TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS height_cm NUMERIC;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS weight_kg NUMERIC;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS target_weight_kg NUMERIC;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS activity_level TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS allergies TEXT[] DEFAULT '{}';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS diet_type TEXT DEFAULT 'tidak_ada';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bmi NUMERIC;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bmr NUMERIC;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS daily_calorie_target INTEGER;

-- 2. Streaks & Freeze (1x/Minggu)
CREATE TABLE IF NOT EXISTS public.streaks (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  freeze_available_per_week INTEGER NOT NULL DEFAULT 1,
  freeze_used_this_week INTEGER NOT NULL DEFAULT 0,
  weekly_collage_ready BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Daily Progress (3-untuk-1 Auto-Unlock Map)
CREATE TABLE IF NOT EXISTS public.daily_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1),
  progress_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'locked' CHECK (status IN ('completed', 'active', 'locked')),
  unlocked_at TIMESTAMPTZ,
  mood_tag TEXT CHECK (mood_tag IN ('happy', 'neutral', 'tired')),
  streak_freeze_used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, day_number)
);

-- 4. Meals / Photo Missions (Pagi: Fuel Up, Siang: Balanced & Move, Malam: Mindful Closing)
CREATE TABLE IF NOT EXISTS public.meals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  daily_progress_id UUID NOT NULL REFERENCES public.daily_progress(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL CHECK (day_number >= 1),
  slot TEXT NOT NULL CHECK (slot IN ('pagi', 'siang', 'malam')),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  photo_url TEXT,
  photo_emoji TEXT,
  caption TEXT,
  uploaded_at TIMESTAMPTZ,
  UNIQUE (daily_progress_id, slot)
);

-- 5. Diet Logs (Audit trail for photo uploads, Strava sync, Auto-Unlock, Streak Freeze)
CREATE TABLE IF NOT EXISTS public.diet_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day_number INTEGER NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('pagi', 'siang', 'malam')),
  action_type TEXT NOT NULL CHECK (action_type IN ('photo_upload', 'strava_sync', 'auto_unlock', 'streak_freeze')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Yukie AI WhatsApp Reminder Settings (Quiet Hours 22.00-06.30, Pause/Resume, 3 Personas)
CREATE TABLE IF NOT EXISTS public.yukie_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  selected_persona TEXT NOT NULL DEFAULT 'bestie_suportif'
    CHECK (selected_persona IN ('bestie_suportif', 'sassy_jujur', 'kalem_mindful')),
  whatsapp_connected BOOLEAN NOT NULL DEFAULT FALSE,
  is_paused BOOLEAN NOT NULL DEFAULT FALSE,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_hours_start TEXT NOT NULL DEFAULT '22:00',
  quiet_hours_end TEXT NOT NULL DEFAULT '06:30',
  direct_camera_link_token TEXT NOT NULL DEFAULT '',
  last_reminder_sent_at TIMESTAMPTZ
);

-- 7. Bestie+ Subscriptions, Vouchers & Payment Orders (Mayar.id Payment Gateway)
CREATE TABLE IF NOT EXISTS public.bestie_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_tier TEXT NOT NULL DEFAULT 'bestie_plus' CHECK (plan_tier IN ('starter', 'bestie_plus')),
  billing_cycle TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  voucher_code TEXT
);

CREATE TABLE IF NOT EXISTS public.vouchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  discount_type TEXT NOT NULL DEFAULT 'fixed_price' CHECK (discount_type IN ('fixed_price')),
  final_price INTEGER NOT NULL CHECK (final_price > 0),
  target_product TEXT NOT NULL DEFAULT 'monthly',
  max_uses INTEGER NOT NULL DEFAULT 10 CHECK (max_uses > 0),
  used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active vouchers" ON public.vouchers;
DROP POLICY IF EXISTS "Admins read vouchers" ON public.vouchers;

DROP POLICY IF EXISTS "Admins manage vouchers" ON public.vouchers;
CREATE POLICY "Admins manage vouchers" ON public.vouchers
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Voucher awal Beta Tester: TEMAN1K (hanya untuk paket 1 Bulan Rp29.000 -> Rp1.000)
INSERT INTO public.vouchers (
  code,
  discount_type,
  final_price,
  target_product,
  max_uses,
  used_count,
  is_active,
  expires_at
)
VALUES (
  'TEMAN1K',
  'fixed_price',
  1000,
  'monthly',
  10,
  0,
  TRUE,
  '2026-12-31T23:59:59+07:00'
)
ON CONFLICT (code) DO NOTHING;

CREATE OR REPLACE FUNCTION public.increment_voucher_usage(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_updated INTEGER;
BEGIN
  UPDATE public.vouchers
  SET used_count = used_count + 1
  WHERE UPPER(code) = UPPER(TRIM(p_code))
    AND is_active = TRUE
    AND expires_at > NOW()
    AND used_count < max_uses;

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_voucher_usage(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_voucher_usage(TEXT) TO service_role;

CREATE TABLE IF NOT EXISTS public.payment_orders (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_cycle TEXT NOT NULL CHECK (plan_cycle IN ('monthly', 'quarterly')),
  amount_idr INTEGER NOT NULL CHECK (amount_idr > 0),
  method TEXT NOT NULL DEFAULT 'mayar' CHECK (method IN ('mayar', 'qris')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'unpaid', 'paid', 'failed', 'expired')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  qris_payload TEXT NOT NULL,
  mayar_invoice_id TEXT,
  mayar_transaction_id TEXT,
  payment_url TEXT,
  voucher_code TEXT
);

-- Migrasi aman payment_orders & bestie_subscriptions untuk integrasi Mayar.id & Voucher
ALTER TABLE public.bestie_subscriptions ADD COLUMN IF NOT EXISTS voucher_code TEXT;
ALTER TABLE public.payment_orders ADD COLUMN IF NOT EXISTS mayar_invoice_id TEXT;
ALTER TABLE public.payment_orders ADD COLUMN IF NOT EXISTS mayar_transaction_id TEXT;
ALTER TABLE public.payment_orders ADD COLUMN IF NOT EXISTS payment_url TEXT;
ALTER TABLE public.payment_orders ADD COLUMN IF NOT EXISTS voucher_code TEXT;
ALTER TABLE public.payment_orders DROP CONSTRAINT IF EXISTS payment_orders_method_check;
ALTER TABLE public.payment_orders ADD CONSTRAINT payment_orders_method_check CHECK (method IN ('mayar', 'qris'));
ALTER TABLE public.payment_orders DROP CONSTRAINT IF EXISTS payment_orders_status_check;
ALTER TABLE public.payment_orders ADD CONSTRAINT payment_orders_status_check CHECK (status IN ('pending', 'unpaid', 'paid', 'failed', 'expired'));

-- 8. Diet Bareng & Challenges (Lari Bareng, Gym Bareng, Virtual Step Battle)
CREATE TABLE IF NOT EXISTS public.challenges (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('lari', 'gym', 'virtual')),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  location TEXT NOT NULL,
  maps_query TEXT,
  schedule_label TEXT NOT NULL,
  pace_or_level TEXT NOT NULL,
  max_participants INTEGER NOT NULL DEFAULT 25,
  host_name TEXT NOT NULL,
  host_city TEXT NOT NULL DEFAULT 'Sekitar Kamu',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.challenge_participants (
  challenge_id TEXT NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  steps_count INTEGER NOT NULL DEFAULT 0,
  streak_score INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (challenge_id, user_id)
);

-- 9. Bestie+ Exclusive Circle Group Chat
CREATE TABLE IF NOT EXISTS public.circle_messages (
  id TEXT PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  sender_emoji TEXT NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('member', 'admin', 'me')),
  streak_badge INTEGER,
  text TEXT NOT NULL,
  photo_emoji TEXT,
  photo_caption TEXT,
  timestamp_label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Strava VIP Integration
CREATE TABLE IF NOT EXISTS public.strava_connections (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  connected BOOLEAN NOT NULL DEFAULT FALSE,
  athlete_name TEXT NOT NULL DEFAULT 'Bestie',
  athlete_handle TEXT NOT NULL DEFAULT '@bestie.run',
  club_name TEXT NOT NULL DEFAULT 'DietYuk Bestie+ Run Club 🇮🇩',
  club_members_count INTEGER NOT NULL DEFAULT 184,
  weekly_target_km NUMERIC(5, 2) NOT NULL DEFAULT 15.0,
  auto_sync_to_siang_mission BOOLEAN NOT NULL DEFAULT TRUE,
  last_synced_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.strava_activities (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('Run', 'Walk', 'WeightTraining')),
  distance_km NUMERIC(6, 2) NOT NULL DEFAULT 0,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  pace_label TEXT NOT NULL,
  steps INTEGER NOT NULL DEFAULT 0,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  synced_to_mission BOOLEAN NOT NULL DEFAULT FALSE,
  kudos_count INTEGER NOT NULL DEFAULT 0
);

-- Leaderboard RPC for Bestie+ Virtual Step & Streak Battle (exposes only non-PII public fields)
CREATE OR REPLACE VIEW public.leaderboard_view
WITH (security_invoker = true) AS
SELECT
  p.id AS user_id,
  p.name,
  p.avatar_emoji,
  p.city,
  p.plan_tier,
  COALESCE(s.current_streak, 0) AS current_streak,
  COALESCE(s.longest_streak, 0) AS longest_streak
FROM public.profiles p
LEFT JOIN public.streaks s ON s.user_id = p.id
ORDER BY current_streak DESC, longest_streak DESC;

CREATE OR REPLACE FUNCTION public.get_leaderboard()
RETURNS TABLE (
  user_id UUID,
  name TEXT,
  avatar_emoji TEXT,
  city TEXT,
  plan_tier TEXT,
  current_streak INTEGER,
  longest_streak INTEGER
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = 'public'
STABLE
AS $$
  SELECT
    p.id AS user_id,
    p.name,
    p.avatar_emoji,
    p.city,
    p.plan_tier,
    COALESCE(s.current_streak, 0) AS current_streak,
    COALESCE(s.longest_streak, 0) AS longest_streak
  FROM public.profiles p
  LEFT JOIN public.streaks s ON s.user_id = p.id
  ORDER BY current_streak DESC, longest_streak DESC
  LIMIT 20;
$$;

REVOKE ALL ON FUNCTION public.get_leaderboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_leaderboard() TO authenticated, service_role;

-- =============================================================================
-- INDEXES FOR FOREIGN KEYS & USER QUERIES
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_daily_progress_user_id ON public.daily_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_meals_user_id ON public.meals (user_id);
CREATE INDEX IF NOT EXISTS idx_diet_logs_user_id ON public.diet_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_bestie_subscriptions_user_id ON public.bestie_subscriptions (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_orders_user_id ON public.payment_orders (user_id);
CREATE INDEX IF NOT EXISTS idx_challenge_participants_user_id ON public.challenge_participants (user_id);
CREATE INDEX IF NOT EXISTS idx_strava_activities_user_id ON public.strava_activities (user_id);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.diet_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.yukie_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bestie_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.circle_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strava_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.strava_activities ENABLE ROW LEVEL SECURITY;

-- Strict User-Owned Data Policies (user only accesses their own data)
DROP POLICY IF EXISTS "Users manage own profile" ON public.profiles;
CREATE POLICY "Users manage own profile" ON public.profiles
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "Users manage own streak" ON public.streaks;
CREATE POLICY "Users manage own streak" ON public.streaks
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own daily_progress" ON public.daily_progress;
CREATE POLICY "Users manage own daily_progress" ON public.daily_progress
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own meals" ON public.meals;
CREATE POLICY "Users manage own meals" ON public.meals
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own diet_logs" ON public.diet_logs;
CREATE POLICY "Users manage own diet_logs" ON public.diet_logs
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own yukie_settings" ON public.yukie_settings;
CREATE POLICY "Users manage own yukie_settings" ON public.yukie_settings
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own bestie_subscriptions" ON public.bestie_subscriptions;
CREATE POLICY "Users manage own bestie_subscriptions" ON public.bestie_subscriptions
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own payment_orders" ON public.payment_orders;
CREATE POLICY "Users manage own payment_orders" ON public.payment_orders
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own strava_connections" ON public.strava_connections;
CREATE POLICY "Users manage own strava_connections" ON public.strava_connections
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Users manage own strava_activities" ON public.strava_activities;
CREATE POLICY "Users manage own strava_activities" ON public.strava_activities
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

-- Shared Community / Challenges Policies
DROP POLICY IF EXISTS "Authenticated users read challenges" ON public.challenges;
CREATE POLICY "Authenticated users read challenges" ON public.challenges
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users create own challenges" ON public.challenges;
CREATE POLICY "Users create own challenges" ON public.challenges
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = created_by);

DROP POLICY IF EXISTS "Users read challenge participants" ON public.challenge_participants;
CREATE POLICY "Users read challenge participants" ON public.challenge_participants
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Users manage own challenge participation" ON public.challenge_participants;
CREATE POLICY "Users manage own challenge participation" ON public.challenge_participants
  FOR ALL TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "Bestie+ members read circle messages" ON public.circle_messages;
CREATE POLICY "Bestie+ members read circle messages" ON public.circle_messages
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid())
        AND plan_tier = 'bestie_plus'
        AND (subscription_expires_at IS NULL OR subscription_expires_at > NOW())
    )
    OR sender_role = 'admin'
  );

DROP POLICY IF EXISTS "Bestie+ members send circle messages" ON public.circle_messages;
CREATE POLICY "Bestie+ members send circle messages" ON public.circle_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = user_id AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid())
        AND plan_tier = 'bestie_plus'
        AND (subscription_expires_at IS NULL OR subscription_expires_at > NOW())
    )
  );

-- =============================================================================
-- ADMIN HELPER & ADMIN RLS POLICIES
-- =============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = 'public'
STABLE
AS $$
  SELECT (
    lower(COALESCE(auth.jwt() ->> 'email', '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com')
    OR EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = (SELECT auth.uid()) AND role = 'admin'
    )
  );
$$;

DROP POLICY IF EXISTS "Admins view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users manage own profile" ON public.profiles;
DROP POLICY IF EXISTS "Profiles readable by authenticated" ON public.profiles;
DROP POLICY IF EXISTS "Users read own profile or admin" ON public.profiles;
DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users insert own profile" ON public.profiles;

-- User hanya dapat membaca profil miliknya sendiri atau Admin membaca seluruh profil
CREATE POLICY "Users read own profile or admin" ON public.profiles
  FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin());

-- User hanya dapat update/insert profil miliknya sendiri, kecuali Admin
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id OR public.is_admin())
  WITH CHECK ((SELECT auth.uid()) = id OR public.is_admin());

CREATE POLICY "Users insert own profile" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id OR public.is_admin());

-- Lindungi kolom hak akses & langganan agar tidak bisa diubah langsung dari client PostgREST
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = 'public'
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.role := 'user';
      NEW.plan_tier := 'starter';
      NEW.billing_cycle := NULL;
      NEW.subscription_expires_at := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
      NEW.role := OLD.role;
      NEW.plan_tier := OLD.plan_tier;
      NEW.billing_cycle := OLD.billing_cycle;
      NEW.subscription_expires_at := OLD.subscription_expires_at;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_profile_privileged_columns ON public.profiles;
CREATE TRIGGER trg_protect_profile_privileged_columns
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- Lindungi payment_orders agar status 'paid' hanya bisa ditetapkan server/admin
CREATE OR REPLACE FUNCTION public.protect_payment_order_paid_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = 'public'
AS $$
BEGIN
  IF current_user IN ('anon', 'authenticated') AND NOT public.is_admin() THEN
    IF NEW.status = 'paid' OR NEW.paid_at IS NOT NULL THEN
      RAISE EXCEPTION 'Status pembayaran lunas hanya dapat diverifikasi oleh server.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_payment_order_paid_status ON public.payment_orders;
CREATE TRIGGER trg_protect_payment_order_paid_status
  BEFORE INSERT OR UPDATE ON public.payment_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_payment_order_paid_status();

DROP POLICY IF EXISTS "Admins manage all payment_orders" ON public.payment_orders;
CREATE POLICY "Admins manage all payment_orders" ON public.payment_orders
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage all challenges" ON public.challenges;
CREATE POLICY "Admins manage all challenges" ON public.challenges
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins moderate circle_messages" ON public.circle_messages;
CREATE POLICY "Admins moderate circle_messages" ON public.circle_messages
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- =============================================================================
-- AUTO SYNC AUTH.USERS -> PUBLIC.PROFILES (TRIGGER & BACKFILL)
-- Menjamin setiap pendaftar di auth.users otomatis tercatat di public.profiles
-- =============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_name TEXT;
  v_is_admin BOOLEAN;
BEGIN
  v_name := COALESCE(
    NEW.raw_user_meta_data ->> 'name',
    NEW.raw_user_meta_data ->> 'full_name',
    split_part(NEW.email, '@', 1),
    'Bestie'
  );
  v_is_admin := (
    lower(COALESCE(NEW.email, '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com')
  );

  INSERT INTO public.profiles (
    id,
    name,
    full_name,
    city,
    role,
    plan_tier,
    onboarding_completed,
    avatar_emoji,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    v_name,
    v_name,
    'Sekitar Kamu',
    CASE WHEN v_is_admin THEN 'admin' ELSE 'user' END,
    'starter',
    FALSE,
    '🥑',
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO UPDATE SET
    role = CASE WHEN v_is_admin THEN 'admin' ELSE profiles.role END,
    name = COALESCE(profiles.name, EXCLUDED.name);

  -- Pastikan tabel streaks ada jika belum dibuat
  IF to_regclass('public.streaks') IS NOT NULL THEN
    INSERT INTO public.streaks (user_id, current_streak, longest_streak)
    VALUES (NEW.id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  -- Pastikan tabel yukie_settings ada jika belum dibuat
  IF to_regclass('public.yukie_settings') IS NOT NULL THEN
    INSERT INTO public.yukie_settings (user_id, selected_persona)
    VALUES (NEW.id, 'bestie_suportif')
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Backfill seluruh user yang sudah terdaftar di auth.users namun belum ada di profiles
INSERT INTO public.profiles (
  id,
  name,
  full_name,
  city,
  role,
  plan_tier,
  onboarding_completed,
  avatar_emoji,
  created_at,
  updated_at
)
SELECT
  u.id,
  COALESCE(u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1), 'Member'),
  COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1), 'Member'),
  'Sekitar Kamu',
  CASE
    WHEN lower(COALESCE(u.email, '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com') THEN 'admin'
    ELSE 'user'
  END,
  'starter',
  FALSE,
  '🥑',
  COALESCE(u.created_at, NOW()),
  NOW()
FROM auth.users u
ON CONFLICT (id) DO UPDATE SET
  role = CASE
    WHEN lower(COALESCE(EXCLUDED.role, '')) = 'admin' THEN 'admin'
    ELSE profiles.role
  END;

-- Pastikan tabel streaks & yukie_settings tersedia
CREATE TABLE IF NOT EXISTS public.streaks (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  freeze_available_per_week INTEGER NOT NULL DEFAULT 1,
  freeze_used_this_week INTEGER NOT NULL DEFAULT 0,
  weekly_collage_ready BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.yukie_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  selected_persona TEXT NOT NULL DEFAULT 'bestie_suportif',
  whatsapp_connected BOOLEAN NOT NULL DEFAULT FALSE,
  is_paused BOOLEAN NOT NULL DEFAULT FALSE,
  quiet_hours_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  quiet_hours_start TEXT NOT NULL DEFAULT '22:00',
  quiet_hours_end TEXT NOT NULL DEFAULT '06:30',
  direct_camera_link_token TEXT NOT NULL DEFAULT '',
  last_reminder_sent_at TIMESTAMPTZ
);

INSERT INTO public.streaks (user_id, current_streak, longest_streak)
SELECT u.id, 0, 0 FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.yukie_settings (user_id, selected_persona)
SELECT u.id, 'bestie_suportif' FROM auth.users u
ON CONFLICT (user_id) DO NOTHING;

-- =============================================================================
-- SECURE RPC UNTUK OVERVIEW DASHBOARD ADMIN (Pasti membaca seluruh user terdaftar)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_admin_overview()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_is_admin BOOLEAN;
  v_members JSONB;
  v_orders JSONB;
BEGIN
  v_is_admin := public.is_admin();
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Akses ditolak: Akun ini tidak memiliki otorisasi Admin.';
  END IF;

  -- Backfill defensif: pastikan user auth yang baru langsung sinkron ke profiles
  INSERT INTO public.profiles (
    id, name, full_name, city, role, plan_tier, onboarding_completed, avatar_emoji, created_at, updated_at
  )
  SELECT
    u.id,
    COALESCE(u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1), 'Member'),
    COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1), 'Member'),
    'Sekitar Kamu',
    CASE
      WHEN lower(COALESCE(u.email, '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com') THEN 'admin'
      ELSE 'user'
    END,
    'starter',
    FALSE,
    '🥑',
    COALESCE(u.created_at, NOW()),
    NOW()
  FROM auth.users u
  ON CONFLICT (id) DO NOTHING;

  -- Ambil list profil lengkap & streak
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', p.id,
        'name', COALESCE(p.name, p.full_name, 'Member'),
        'avatarEmoji', COALESCE(p.avatar_emoji, '🥑'),
        'city', COALESCE(p.city, 'Indonesia'),
        'role', p.role,
        'planTier', p.plan_tier,
        'currentStreak', COALESCE(s.current_streak, 0),
        'createdAt', p.created_at,
        'whatsappNumber', p.whatsapp_number
      )
      ORDER BY p.created_at DESC
    ),
    '[]'::jsonb
  ) INTO v_members
  FROM public.profiles p
  LEFT JOIN public.streaks s ON s.user_id = p.id;

  -- Ambil payment orders
  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'id', o.id,
        'userId', o.user_id,
        'userName', COALESCE(p.name, 'Member'),
        'planCycle', o.plan_cycle,
        'amountIdr', o.amount_idr,
        'status', o.status,
        'createdAt', o.created_at,
        'expiresAt', o.expires_at
      )
      ORDER BY o.created_at DESC
    ),
    '[]'::jsonb
  ) INTO v_orders
  FROM public.payment_orders o
  LEFT JOIN public.profiles p ON p.id = o.user_id;

  RETURN jsonb_build_object(
    'members', v_members,
    'orders', v_orders
  );
END;
$$;

-- =============================================================================
-- DIRECT RPC get_admin_users()
-- Membaca langsung tabel auth.users digabung dengan profiles secara realtime
-- =============================================================================
CREATE OR REPLACE FUNCTION public.get_admin_users()
RETURNS TABLE (
  id UUID,
  name TEXT,
  email TEXT,
  avatar_emoji TEXT,
  city TEXT,
  role TEXT,
  plan_tier TEXT,
  current_streak INTEGER,
  created_at TIMESTAMPTZ,
  whatsapp_number TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public', 'auth'
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Admin yang dapat melihat daftar pengguna.';
  END IF;

  -- Backfill defensif: pastikan user auth yang baru langsung sinkron ke profiles
  INSERT INTO public.profiles (
    id, name, full_name, city, role, plan_tier, onboarding_completed, avatar_emoji, created_at, updated_at
  )
  SELECT
    u.id,
    COALESCE(u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1), 'Member'),
    COALESCE(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1), 'Member'),
    'Sekitar Kamu',
    CASE
      WHEN lower(COALESCE(u.email, '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com') THEN 'admin'
      ELSE 'user'
    END,
    'starter',
    FALSE,
    '🥑',
    COALESCE(u.created_at, NOW()),
    NOW()
  FROM auth.users u
  ON CONFLICT (id) DO UPDATE SET
    name = COALESCE(profiles.name, EXCLUDED.name);

  RETURN QUERY
  SELECT
    u.id,
    COALESCE(p.name, p.full_name, u.raw_user_meta_data ->> 'name', u.raw_user_meta_data ->> 'full_name', split_part(u.email, '@', 1), 'Member')::TEXT AS name,
    u.email::TEXT AS email,
    COALESCE(p.avatar_emoji, '🥑')::TEXT AS avatar_emoji,
    COALESCE(p.city, 'Sekitar Kamu')::TEXT AS city,
    COALESCE(p.role, CASE WHEN lower(COALESCE(u.email, '')) IN ('trisnono@gmail.com', 'trisnono70565@gmail.com') THEN 'admin' ELSE 'user' END)::TEXT AS role,
    COALESCE(p.plan_tier, 'starter')::TEXT AS plan_tier,
    COALESCE(s.current_streak, 0)::INTEGER AS current_streak,
    u.created_at AS created_at,
    COALESCE(p.whatsapp_number, '')::TEXT AS whatsapp_number
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.streaks s ON s.user_id = u.id
  ORDER BY u.created_at DESC;
END;
$$;

-- =============================================================================
-- SECURE RPC: ADMIN SET MEMBER PLAN & ROLE
-- =============================================================================
CREATE OR REPLACE FUNCTION public.admin_set_member_plan(
  target_user_id UUID,
  new_plan TEXT DEFAULT NULL,
  new_role TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Admin yang dapat mengubah paket/role pengguna.';
  END IF;

  UPDATE public.profiles
  SET
    plan_tier = COALESCE(new_plan, plan_tier),
    role = COALESCE(new_role, role),
    updated_at = NOW()
  WHERE id = target_user_id;

  RETURN jsonb_build_object('success', true, 'userId', target_user_id);
END;
$$;

-- =============================================================================
-- SECURE RPC: ADMIN VERIFY / APPROVE QRIS ORDER
-- =============================================================================
CREATE OR REPLACE FUNCTION public.admin_verify_order(
  target_order_id TEXT,
  new_status TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_user_id UUID;
  v_plan_cycle TEXT;
  v_exp TIMESTAMPTZ;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: Hanya Admin yang dapat memverifikasi order pembayaran.';
  END IF;

  SELECT user_id, plan_cycle INTO v_user_id, v_plan_cycle
  FROM public.payment_orders
  WHERE id = target_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order tidak ditemukan: %', target_order_id;
  END IF;

  UPDATE public.payment_orders
  SET
    status = new_status,
    paid_at = CASE WHEN new_status = 'paid' THEN NOW() ELSE NULL END
  WHERE id = target_order_id;

  IF new_status = 'paid' THEN
    v_exp := NOW() + (CASE WHEN v_plan_cycle = 'quarterly' THEN INTERVAL '90 days' ELSE INTERVAL '30 days' END);
    UPDATE public.profiles
    SET
      plan_tier = 'bestie_plus',
      billing_cycle = v_plan_cycle,
      subscription_expires_at = v_exp,
      updated_at = NOW()
    WHERE id = v_user_id;
  END IF;

  RETURN jsonb_build_object('success', true, 'orderId', target_order_id, 'status', new_status);
END;
$$;

-- =============================================================================
-- AUTO-DOWNGRADE EXPIRED BESTIE+ SUBSCRIPTIONS
-- =============================================================================
CREATE OR REPLACE FUNCTION public.downgrade_expired_subscriptions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_count INTEGER := 0;
BEGIN
  WITH expired_profiles AS (
    UPDATE public.profiles
    SET
      plan_tier = 'starter',
      billing_cycle = NULL,
      subscription_expires_at = NULL,
      updated_at = NOW()
    WHERE plan_tier = 'bestie_plus'
      AND subscription_expires_at IS NOT NULL
      AND subscription_expires_at <= NOW()
    RETURNING id
  )
  UPDATE public.bestie_subscriptions bs
  SET status = 'expired'
  FROM expired_profiles ep
  WHERE bs.user_id = ep.id
    AND bs.status = 'active';

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- =============================================================================
-- SECURE RPC: SUBMIT QRIS ORDER (USER OR SIMULATION)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.submit_qris_order(
  p_order_id TEXT,
  p_plan_cycle TEXT,
  p_amount_idr INTEGER,
  p_qris_payload TEXT,
  p_status TEXT DEFAULT 'pending'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_uid UUID;
  v_safe_status TEXT;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Harus login untuk membuat order.';
  END IF;

  v_safe_status := lower(COALESCE(p_status, 'pending'));
  IF v_safe_status = 'paid' THEN
    RAISE EXCEPTION 'Status pembayaran lunas hanya dapat diverifikasi melalui gateway server.';
  END IF;
  IF v_safe_status NOT IN ('pending', 'unpaid', 'expired') THEN
    v_safe_status := 'pending';
  END IF;

  INSERT INTO public.payment_orders (
    id, user_id, plan_cycle, amount_idr, method, status, created_at, expires_at, paid_at, qris_payload
  )
  VALUES (
    p_order_id,
    v_uid,
    p_plan_cycle,
    p_amount_idr,
    'qris',
    v_safe_status,
    NOW(),
    NOW() + INTERVAL '15 minutes',
    NULL,
    p_qris_payload
  )
  ON CONFLICT (id) DO UPDATE SET
    status = CASE
      WHEN payment_orders.status = 'paid' THEN payment_orders.status
      ELSE EXCLUDED.status
    END
  WHERE payment_orders.user_id = v_uid;

  RETURN jsonb_build_object('success', true, 'orderId', p_order_id, 'status', v_safe_status);
END;
$$;

-- =============================================================================
-- PERMISSION GRANTS (Least-privilege: anon tidak mendapat akses tulis/admin)
-- =============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.streaks,
  public.daily_progress,
  public.meals,
  public.diet_logs,
  public.yukie_settings,
  public.bestie_subscriptions,
  public.payment_orders,
  public.challenges,
  public.challenge_participants,
  public.circle_messages,
  public.strava_connections,
  public.strava_activities,
  public.vouchers
TO authenticated;
GRANT SELECT ON public.leaderboard_view TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.get_admin_overview() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_admin_users() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_set_member_plan(UUID, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_verify_order(TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.submit_qris_order(TEXT, TEXT, INTEGER, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.get_admin_overview() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_admin_users() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_set_member_plan(UUID, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_verify_order(TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.submit_qris_order(TEXT, TEXT, INTEGER, TEXT, TEXT) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, service_role;
