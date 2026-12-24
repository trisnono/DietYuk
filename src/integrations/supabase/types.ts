export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          full_name: string | null;
          role: "user" | "admin";
          city: string;
          location_lat: number | null;
          location_lng: number | null;
          location_source: "auto_gps" | "manual";
          whatsapp_number: string;
          goal:
            | "turun_berat"
            | "naik_berat"
            | "jaga_berat"
            | "hidup_sehat"
            | "turun_santai"
            | "energi_fit"
            | "kebiasaan_sehat";
          activity_role: "mahasiswa" | "pekerja_muda" | "freelancer";
          plan_tier: "starter" | "bestie_plus";
          billing_cycle: "monthly" | "quarterly" | null;
          subscription_expires_at: string | null;
          onboarding_completed: boolean;
          avatar_emoji: string;
          avatar_url: string | null;
          birth_date: string | null;
          gender: "laki-laki" | "perempuan" | "male" | "female" | null;
          height_cm: number | null;
          weight_kg: number | null;
          target_weight_kg: number | null;
          activity_level: "jarang_bergerak" | "cukup_aktif" | "sangat_aktif" | null;
          allergies: string[] | null;
          diet_type: string | null;
          bmi: number | null;
          bmr: number | null;
          daily_calorie_target: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          full_name?: string | null;
          role?: "user" | "admin";
          city?: string;
          location_lat?: number | null;
          location_lng?: number | null;
          location_source?: "auto_gps" | "manual";
          whatsapp_number?: string;
          goal?:
            | "turun_berat"
            | "naik_berat"
            | "jaga_berat"
            | "hidup_sehat"
            | "turun_santai"
            | "energi_fit"
            | "kebiasaan_sehat";
          activity_role?: "mahasiswa" | "pekerja_muda" | "freelancer";
          plan_tier?: "starter" | "bestie_plus";
          billing_cycle?: "monthly" | "quarterly" | null;
          subscription_expires_at?: string | null;
          onboarding_completed?: boolean;
          avatar_emoji?: string;
          avatar_url?: string | null;
          birth_date?: string | null;
          gender?: "laki-laki" | "perempuan" | "male" | "female" | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          target_weight_kg?: number | null;
          activity_level?: "jarang_bergerak" | "cukup_aktif" | "sangat_aktif" | null;
          allergies?: string[] | null;
          diet_type?: string | null;
          bmi?: number | null;
          bmr?: number | null;
          daily_calorie_target?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          full_name?: string | null;
          role?: "user" | "admin";
          city?: string;
          location_lat?: number | null;
          location_lng?: number | null;
          location_source?: "auto_gps" | "manual";
          whatsapp_number?: string;
          goal?:
            | "turun_berat"
            | "naik_berat"
            | "jaga_berat"
            | "hidup_sehat"
            | "turun_santai"
            | "energi_fit"
            | "kebiasaan_sehat";
          activity_role?: "mahasiswa" | "pekerja_muda" | "freelancer";
          plan_tier?: "starter" | "bestie_plus";
          billing_cycle?: "monthly" | "quarterly" | null;
          subscription_expires_at?: string | null;
          onboarding_completed?: boolean;
          avatar_emoji?: string;
          avatar_url?: string | null;
          birth_date?: string | null;
          gender?: "laki-laki" | "perempuan" | "male" | "female" | null;
          height_cm?: number | null;
          weight_kg?: number | null;
          target_weight_kg?: number | null;
          activity_level?: "jarang_bergerak" | "cukup_aktif" | "sangat_aktif" | null;
          allergies?: string[] | null;
          diet_type?: string | null;
          bmi?: number | null;
          bmr?: number | null;
          daily_calorie_target?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      streaks: {
        Row: {
          user_id: string;
          current_streak: number;
          longest_streak: number;
          freeze_available_per_week: number;
          freeze_used_this_week: number;
          weekly_collage_ready: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          current_streak?: number;
          longest_streak?: number;
          freeze_available_per_week?: number;
          freeze_used_this_week?: number;
          weekly_collage_ready?: boolean;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          current_streak?: number;
          longest_streak?: number;
          freeze_available_per_week?: number;
          freeze_used_this_week?: number;
          weekly_collage_ready?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      daily_progress: {
        Row: {
          id: string;
          user_id: string;
          day_number: number;
          progress_date: string;
          status: "completed" | "active" | "locked";
          unlocked_at: string | null;
          mood_tag: "happy" | "neutral" | "tired" | null;
          streak_freeze_used: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          day_number: number;
          progress_date: string;
          status: "completed" | "active" | "locked";
          unlocked_at?: string | null;
          mood_tag?: "happy" | "neutral" | "tired" | null;
          streak_freeze_used?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          day_number?: number;
          progress_date?: string;
          status?: "completed" | "active" | "locked";
          unlocked_at?: string | null;
          mood_tag?: "happy" | "neutral" | "tired" | null;
          streak_freeze_used?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      meals: {
        Row: {
          id: string;
          user_id: string;
          daily_progress_id: string;
          day_number: number;
          slot: "pagi" | "siang" | "malam";
          title: string;
          subtitle: string;
          completed: boolean;
          photo_url: string | null;
          photo_emoji: string | null;
          caption: string | null;
          uploaded_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          daily_progress_id: string;
          day_number: number;
          slot: "pagi" | "siang" | "malam";
          title: string;
          subtitle?: string;
          completed?: boolean;
          photo_url?: string | null;
          photo_emoji?: string | null;
          caption?: string | null;
          uploaded_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          daily_progress_id?: string;
          day_number?: number;
          slot?: "pagi" | "siang" | "malam";
          title?: string;
          subtitle?: string;
          completed?: boolean;
          photo_url?: string | null;
          photo_emoji?: string | null;
          caption?: string | null;
          uploaded_at?: string | null;
        };
        Relationships: [];
      };
      diet_logs: {
        Row: {
          id: string;
          user_id: string;
          day_number: number;
          slot: "pagi" | "siang" | "malam";
          action_type: "photo_upload" | "strava_sync" | "auto_unlock" | "streak_freeze";
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          day_number: number;
          slot: "pagi" | "siang" | "malam";
          action_type: "photo_upload" | "strava_sync" | "auto_unlock" | "streak_freeze";
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          day_number?: number;
          slot?: "pagi" | "siang" | "malam";
          action_type?: "photo_upload" | "strava_sync" | "auto_unlock" | "streak_freeze";
          notes?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      yukie_settings: {
        Row: {
          user_id: string;
          selected_persona: "bestie_suportif" | "sassy_jujur" | "kalem_mindful";
          whatsapp_connected: boolean;
          is_paused: boolean;
          quiet_hours_enabled: boolean;
          quiet_hours_start: string;
          quiet_hours_end: string;
          direct_camera_link_token: string;
          last_reminder_sent_at: string | null;
        };
        Insert: {
          user_id: string;
          selected_persona?: "bestie_suportif" | "sassy_jujur" | "kalem_mindful";
          whatsapp_connected?: boolean;
          is_paused?: boolean;
          quiet_hours_enabled?: boolean;
          quiet_hours_start?: string;
          quiet_hours_end?: string;
          direct_camera_link_token?: string;
          last_reminder_sent_at?: string | null;
        };
        Update: {
          user_id?: string;
          selected_persona?: "bestie_suportif" | "sassy_jujur" | "kalem_mindful";
          whatsapp_connected?: boolean;
          is_paused?: boolean;
          quiet_hours_enabled?: boolean;
          quiet_hours_start?: string;
          quiet_hours_end?: string;
          direct_camera_link_token?: string;
          last_reminder_sent_at?: string | null;
        };
        Relationships: [];
      };
      bestie_subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_tier: "starter" | "bestie_plus";
          billing_cycle: "monthly" | "quarterly";
          status: "active" | "expired" | "cancelled";
          started_at: string;
          expires_at: string;
          voucher_code?: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_tier?: "starter" | "bestie_plus";
          billing_cycle: "monthly" | "quarterly";
          status?: "active" | "expired" | "cancelled";
          started_at?: string;
          expires_at: string;
          voucher_code?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan_tier?: "starter" | "bestie_plus";
          billing_cycle?: "monthly" | "quarterly";
          status?: "active" | "expired" | "cancelled";
          started_at?: string;
          expires_at?: string;
          voucher_code?: string | null;
        };
        Relationships: [];
      };
      vouchers: {
        Row: {
          id: string;
          code: string;
          discount_type: string;
          final_price: number;
          target_product: string;
          max_uses: number;
          used_count: number;
          is_active: boolean;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          discount_type?: string;
          final_price: number;
          target_product?: string;
          max_uses?: number;
          used_count?: number;
          is_active?: boolean;
          expires_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          discount_type?: string;
          final_price?: number;
          target_product?: string;
          max_uses?: number;
          used_count?: number;
          is_active?: boolean;
          expires_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      payment_orders: {
        Row: {
          id: string;
          user_id: string;
          plan_cycle: "monthly" | "quarterly";
          amount_idr: number;
          method: "mayar" | "qris";
          status: "pending" | "unpaid" | "paid" | "failed" | "expired";
          created_at: string;
          expires_at: string;
          paid_at: string | null;
          qris_payload: string;
          mayar_invoice_id?: string | null;
          mayar_transaction_id?: string | null;
          payment_url?: string | null;
          voucher_code?: string | null;
        };
        Insert: {
          id: string;
          user_id: string;
          plan_cycle: "monthly" | "quarterly";
          amount_idr: number;
          method?: "mayar" | "qris";
          status?: "pending" | "unpaid" | "paid" | "failed" | "expired";
          created_at?: string;
          expires_at: string;
          paid_at?: string | null;
          qris_payload: string;
          mayar_invoice_id?: string | null;
          mayar_transaction_id?: string | null;
          payment_url?: string | null;
          voucher_code?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          plan_cycle?: "monthly" | "quarterly";
          amount_idr?: number;
          method?: "mayar" | "qris";
          status?: "pending" | "unpaid" | "paid" | "failed" | "expired";
          created_at?: string;
          expires_at?: string;
          paid_at?: string | null;
          qris_payload?: string;
          mayar_invoice_id?: string | null;
          mayar_transaction_id?: string | null;
          payment_url?: string | null;
          voucher_code?: string | null;
        };
        Relationships: [];
      };
      challenges: {
        Row: {
          id: string;
          category: "lari" | "gym" | "virtual";
          title: string;
          subtitle: string;
          location: string;
          maps_query: string | null;
          schedule_label: string;
          pace_or_level: string;
          max_participants: number;
          host_name: string;
          host_city: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          category: "lari" | "gym" | "virtual";
          title: string;
          subtitle: string;
          location: string;
          maps_query?: string | null;
          schedule_label: string;
          pace_or_level: string;
          max_participants?: number;
          host_name: string;
          host_city?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          category?: "lari" | "gym" | "virtual";
          title?: string;
          subtitle?: string;
          location?: string;
          maps_query?: string | null;
          schedule_label?: string;
          pace_or_level?: string;
          max_participants?: number;
          host_name?: string;
          host_city?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      challenge_participants: {
        Row: {
          challenge_id: string;
          user_id: string;
          steps_count: number;
          streak_score: number;
          joined_at: string;
        };
        Insert: {
          challenge_id: string;
          user_id: string;
          steps_count?: number;
          streak_score?: number;
          joined_at?: string;
        };
        Update: {
          challenge_id?: string;
          user_id?: string;
          steps_count?: number;
          streak_score?: number;
          joined_at?: string;
        };
        Relationships: [];
      };
      circle_messages: {
        Row: {
          id: string;
          user_id: string | null;
          sender_name: string;
          sender_emoji: string;
          sender_role: "member" | "admin" | "me";
          streak_badge: number | null;
          text: string;
          photo_emoji: string | null;
          photo_caption: string | null;
          timestamp_label: string;
          created_at: string;
        };
        Insert: {
          id: string;
          user_id?: string | null;
          sender_name: string;
          sender_emoji: string;
          sender_role: "member" | "admin" | "me";
          streak_badge?: number | null;
          text: string;
          photo_emoji?: string | null;
          photo_caption?: string | null;
          timestamp_label: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          sender_name?: string;
          sender_emoji?: string;
          sender_role?: "member" | "admin" | "me";
          streak_badge?: number | null;
          text?: string;
          photo_emoji?: string | null;
          photo_caption?: string | null;
          timestamp_label?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      strava_connections: {
        Row: {
          user_id: string;
          connected: boolean;
          athlete_name: string;
          athlete_handle: string;
          club_name: string;
          club_members_count: number;
          weekly_target_km: number;
          auto_sync_to_siang_mission: boolean;
          last_synced_at: string | null;
        };
        Insert: {
          user_id: string;
          connected?: boolean;
          athlete_name: string;
          athlete_handle: string;
          club_name?: string;
          club_members_count?: number;
          weekly_target_km?: number;
          auto_sync_to_siang_mission?: boolean;
          last_synced_at?: string | null;
        };
        Update: {
          user_id?: string;
          connected?: boolean;
          athlete_name?: string;
          athlete_handle?: string;
          club_name?: string;
          club_members_count?: number;
          weekly_target_km?: number;
          auto_sync_to_siang_mission?: boolean;
          last_synced_at?: string | null;
        };
        Relationships: [];
      };
      strava_activities: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          type: "Run" | "Walk" | "WeightTraining";
          distance_km: number;
          duration_minutes: number;
          pace_label: string;
          steps: number;
          recorded_at: string;
          synced_to_mission: boolean;
          kudos_count: number;
        };
        Insert: {
          id: string;
          user_id: string;
          title: string;
          type: "Run" | "Walk" | "WeightTraining";
          distance_km: number;
          duration_minutes: number;
          pace_label: string;
          steps: number;
          recorded_at?: string;
          synced_to_mission?: boolean;
          kudos_count?: number;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          type?: "Run" | "Walk" | "WeightTraining";
          distance_km?: number;
          duration_minutes?: number;
          pace_label?: string;
          steps?: number;
          recorded_at?: string;
          synced_to_mission?: boolean;
          kudos_count?: number;
        };
        Relationships: [];
      };
    };
    Views: {
      leaderboard_view: {
        Row: {
          user_id: string;
          name: string;
          avatar_emoji: string;
          city: string;
          plan_tier: "starter" | "bestie_plus";
          current_streak: number;
          longest_streak: number;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
};
