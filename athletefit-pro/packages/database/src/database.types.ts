export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      ai_recommendation_audit_logs: {
        Row: {
          athlete_id: string
          computed_latency_ms: number | null
          contact_cleared_snapshot: boolean | null
          created_at: string | null
          id: string
          readiness_score_used: number | null
          volume_scaling_factor: number | null
        }
        Insert: {
          athlete_id: string
          computed_latency_ms?: number | null
          contact_cleared_snapshot?: boolean | null
          created_at?: string | null
          id?: string
          readiness_score_used?: number | null
          volume_scaling_factor?: number | null
        }
        Update: {
          athlete_id?: string
          computed_latency_ms?: number | null
          contact_cleared_snapshot?: boolean | null
          created_at?: string | null
          id?: string
          readiness_score_used?: number | null
          volume_scaling_factor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_recommendation_audit_logs_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      api_sync_audit_logs: {
        Row: {
          created_at: string | null
          error_code: string | null
          id: string
          is_success: boolean
          latency_ms: number
          provider: Database["public"]["Enums"]["wearable_provider"]
          samples_count: number | null
          sync_completed_at: string
          sync_started_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_code?: string | null
          id?: string
          is_success: boolean
          latency_ms: number
          provider: Database["public"]["Enums"]["wearable_provider"]
          samples_count?: number | null
          sync_completed_at: string
          sync_started_at: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_code?: string | null
          id?: string
          is_success?: boolean
          latency_ms?: number
          provider?: Database["public"]["Enums"]["wearable_provider"]
          samples_count?: number | null
          sync_completed_at?: string
          sync_started_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_sync_audit_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      athlete_injuries: {
        Row: {
          athlete_id: string
          body_part: string
          cleared_at: string | null
          cleared_by: string | null
          contact_cleared: boolean | null
          id: string
          injury_name: string
          is_concussion: boolean | null
          notes: string | null
          reported_at: string | null
          rtp_stage: string | null
        }
        Insert: {
          athlete_id: string
          body_part: string
          cleared_at?: string | null
          cleared_by?: string | null
          contact_cleared?: boolean | null
          id?: string
          injury_name: string
          is_concussion?: boolean | null
          notes?: string | null
          reported_at?: string | null
          rtp_stage?: string | null
        }
        Update: {
          athlete_id?: string
          body_part?: string
          cleared_at?: string | null
          cleared_by?: string | null
          contact_cleared?: boolean | null
          id?: string
          injury_name?: string
          is_concussion?: boolean | null
          notes?: string | null
          reported_at?: string | null
          rtp_stage?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "athlete_injuries_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "athlete_injuries_cleared_by_fkey"
            columns: ["cleared_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      athlete_profiles: {
        Row: {
          baseline_max_hr: number | null
          birth_date: string
          bmi: number | null
          created_at: string | null
          equipment_access: string[] | null
          height_cm: number
          match_day_default: string | null
          playing_tier: Database["public"]["Enums"]["training_level"] | null
          position_group: Database["public"]["Enums"]["positional_unit"]
          primary_position: string
          sex: Database["public"]["Enums"]["biological_sex"]
          sport_id: Database["public"]["Enums"]["sport_code"] | null
          updated_at: string | null
          user_id: string
          weekly_frequency: number | null
          weight_kg: number
        }
        Insert: {
          baseline_max_hr?: number | null
          birth_date: string
          bmi?: number | null
          created_at?: string | null
          equipment_access?: string[] | null
          height_cm: number
          match_day_default?: string | null
          playing_tier?: Database["public"]["Enums"]["training_level"] | null
          position_group?: Database["public"]["Enums"]["positional_unit"]
          primary_position: string
          sex: Database["public"]["Enums"]["biological_sex"]
          sport_id?: Database["public"]["Enums"]["sport_code"] | null
          updated_at?: string | null
          user_id: string
          weekly_frequency?: number | null
          weight_kg: number
        }
        Update: {
          baseline_max_hr?: number | null
          birth_date?: string
          bmi?: number | null
          created_at?: string | null
          equipment_access?: string[] | null
          height_cm?: number
          match_day_default?: string | null
          playing_tier?: Database["public"]["Enums"]["training_level"] | null
          position_group?: Database["public"]["Enums"]["positional_unit"]
          primary_position?: string
          sex?: Database["public"]["Enums"]["biological_sex"]
          sport_id?: Database["public"]["Enums"]["sport_code"] | null
          updated_at?: string | null
          user_id?: string
          weekly_frequency?: number | null
          weight_kg?: number
        }
        Relationships: [
          {
            foreignKeyName: "athlete_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      athlete_telemetry_samples: {
        Row: {
          athlete_id: string
          calories_burned: number | null
          distance_meters: number | null
          heart_rate: number | null
          hr_zone: number | null
          id: number
          provider: Database["public"]["Enums"]["wearable_provider"] | null
          recorded_at: string
          speed_mps: number | null
        }
        Insert: {
          athlete_id: string
          calories_burned?: number | null
          distance_meters?: number | null
          heart_rate?: number | null
          hr_zone?: number | null
          id?: number
          provider?: Database["public"]["Enums"]["wearable_provider"] | null
          recorded_at: string
          speed_mps?: number | null
        }
        Update: {
          athlete_id?: string
          calories_burned?: number | null
          distance_meters?: number | null
          heart_rate?: number | null
          hr_zone?: number | null
          id?: number
          provider?: Database["public"]["Enums"]["wearable_provider"] | null
          recorded_at?: string
          speed_mps?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "athlete_telemetry_samples_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          attachment_video_url: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message_text: string
          msg_type: Database["public"]["Enums"]["message_type"] | null
          related_execution_id: string | null
          sender_id: string
          thread_id: string
          video_file_size_bytes: number | null
          video_timestamp_sec: number | null
        }
        Insert: {
          attachment_video_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text: string
          msg_type?: Database["public"]["Enums"]["message_type"] | null
          related_execution_id?: string | null
          sender_id: string
          thread_id: string
          video_file_size_bytes?: number | null
          video_timestamp_sec?: number | null
        }
        Update: {
          attachment_video_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message_text?: string
          msg_type?: Database["public"]["Enums"]["message_type"] | null
          related_execution_id?: string | null
          sender_id?: string
          thread_id?: string
          video_file_size_bytes?: number | null
          video_timestamp_sec?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_related_execution_id_fkey"
            columns: ["related_execution_id"]
            isOneToOne: false
            referencedRelation: "workout_execution_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_threads: {
        Row: {
          athlete_id: string
          coach_id: string
          created_at: string | null
          id: string
          last_message_at: string | null
          organization_id: string
        }
        Insert: {
          athlete_id: string
          coach_id: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          organization_id: string
        }
        Update: {
          athlete_id?: string
          coach_id?: string
          created_at?: string | null
          id?: string
          last_message_at?: string | null
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_threads_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_threads_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_threads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_readiness_logs: {
        Row: {
          athlete_id: string
          collision_soreness_score: number | null
          created_at: string | null
          deep_sleep_minutes: number | null
          hrv_rmssd: number | null
          id: string
          is_hrv_tracked: boolean | null
          is_sleep_tracked: boolean | null
          log_date: string
          readiness_status:
            | Database["public"]["Enums"]["readiness_state"]
            | null
          recovery_score: number | null
          resting_heart_rate: number | null
          sleep_minutes: number | null
          updated_at: string | null
        }
        Insert: {
          athlete_id: string
          collision_soreness_score?: number | null
          created_at?: string | null
          deep_sleep_minutes?: number | null
          hrv_rmssd?: number | null
          id?: string
          is_hrv_tracked?: boolean | null
          is_sleep_tracked?: boolean | null
          log_date: string
          readiness_status?:
            | Database["public"]["Enums"]["readiness_state"]
            | null
          recovery_score?: number | null
          resting_heart_rate?: number | null
          sleep_minutes?: number | null
          updated_at?: string | null
        }
        Update: {
          athlete_id?: string
          collision_soreness_score?: number | null
          created_at?: string | null
          deep_sleep_minutes?: number | null
          hrv_rmssd?: number | null
          id?: string
          is_hrv_tracked?: boolean | null
          is_sleep_tracked?: boolean | null
          log_date?: string
          readiness_status?:
            | Database["public"]["Enums"]["readiness_state"]
            | null
          recovery_score?: number | null
          resting_heart_rate?: number | null
          sleep_minutes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_readiness_logs_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      exercise_catalog: {
        Row: {
          category: string
          created_at: string | null
          equipment_required: string[]
          external_api_id: string | null
          id: string
          is_contact_heavy: boolean | null
          name: string
          positional_bias: Database["public"]["Enums"]["positional_unit"] | null
          primary_muscles: string[]
          secondary_muscles: string[] | null
          sports_applicable: Database["public"]["Enums"]["sport_code"][] | null
          thumbnail_url: string | null
          video_url: string | null
        }
        Insert: {
          category: string
          created_at?: string | null
          equipment_required: string[]
          external_api_id?: string | null
          id?: string
          is_contact_heavy?: boolean | null
          name: string
          positional_bias?:
            | Database["public"]["Enums"]["positional_unit"]
            | null
          primary_muscles: string[]
          secondary_muscles?: string[] | null
          sports_applicable?: Database["public"]["Enums"]["sport_code"][] | null
          thumbnail_url?: string | null
          video_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          equipment_required?: string[]
          external_api_id?: string | null
          id?: string
          is_contact_heavy?: boolean | null
          name?: string
          positional_bias?:
            | Database["public"]["Enums"]["positional_unit"]
            | null
          primary_muscles?: string[]
          secondary_muscles?: string[] | null
          sports_applicable?: Database["public"]["Enums"]["sport_code"][] | null
          thumbnail_url?: string | null
          video_url?: string | null
        }
        Relationships: []
      }
      organization_members: {
        Row: {
          id: string
          is_active: boolean | null
          joined_at: string | null
          organization_id: string
          role: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Insert: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          organization_id: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id: string
        }
        Update: {
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          organization_id?: string
          role?: Database["public"]["Enums"]["user_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          club_timezone: string | null
          created_at: string | null
          crest_url: string | null
          id: string
          invite_code: string
          name: string
          primary_sport: Database["public"]["Enums"]["sport_code"] | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          club_timezone?: string | null
          created_at?: string | null
          crest_url?: string | null
          id?: string
          invite_code: string
          name: string
          primary_sport?: Database["public"]["Enums"]["sport_code"] | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          club_timezone?: string | null
          created_at?: string | null
          crest_url?: string | null
          id?: string
          invite_code?: string
          name?: string
          primary_sport?: Database["public"]["Enums"]["sport_code"] | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string
          full_name: string
          id: string
          preferred_theme: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          timezone: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email: string
          full_name: string
          id: string
          preferred_theme?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          timezone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string
          full_name?: string
          id?: string
          preferred_theme?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          timezone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      rugby_benchmarks: {
        Row: {
          athlete_id: string
          created_at: string | null
          id: string
          recorded_date: string
          result_seconds: number
          test_type: string
        }
        Insert: {
          athlete_id: string
          created_at?: string | null
          id?: string
          recorded_date: string
          result_seconds: number
          test_type: string
        }
        Update: {
          athlete_id?: string
          created_at?: string | null
          id?: string
          recorded_date?: string
          result_seconds?: number
          test_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "rugby_benchmarks_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      scheduled_workouts: {
        Row: {
          athlete_id: string
          created_at: string | null
          id: string
          microcycle_day: string
          scheduled_date: string
          squad_id: string | null
          status: Database["public"]["Enums"]["session_status"] | null
          workout_template_id: string
        }
        Insert: {
          athlete_id: string
          created_at?: string | null
          id?: string
          microcycle_day: string
          scheduled_date: string
          squad_id?: string | null
          status?: Database["public"]["Enums"]["session_status"] | null
          workout_template_id: string
        }
        Update: {
          athlete_id?: string
          created_at?: string | null
          id?: string
          microcycle_day?: string
          scheduled_date?: string
          squad_id?: string | null
          status?: Database["public"]["Enums"]["session_status"] | null
          workout_template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_workouts_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_workouts_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_workouts_workout_template_id_fkey"
            columns: ["workout_template_id"]
            isOneToOne: false
            referencedRelation: "workout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      squad_members: {
        Row: {
          athlete_id: string
          id: string
          is_active: boolean | null
          jersey_number: number | null
          joined_at: string | null
          position_title: string | null
          squad_id: string
        }
        Insert: {
          athlete_id: string
          id?: string
          is_active?: boolean | null
          jersey_number?: number | null
          joined_at?: string | null
          position_title?: string | null
          squad_id: string
        }
        Update: {
          athlete_id?: string
          id?: string
          is_active?: boolean | null
          jersey_number?: number | null
          joined_at?: string | null
          position_title?: string | null
          squad_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "squad_members_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "squad_members_squad_id_fkey"
            columns: ["squad_id"]
            isOneToOne: false
            referencedRelation: "squads"
            referencedColumns: ["id"]
          },
        ]
      }
      squads: {
        Row: {
          created_at: string | null
          id: string
          name: string
          organization_id: string
          unit_type: Database["public"]["Enums"]["positional_unit"] | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          organization_id: string
          unit_type?: Database["public"]["Enums"]["positional_unit"] | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          organization_id?: string
          unit_type?: Database["public"]["Enums"]["positional_unit"] | null
        }
        Relationships: [
          {
            foreignKeyName: "squads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      training_programs: {
        Row: {
          created_at: string | null
          created_by: string | null
          duration_weeks: number | null
          id: string
          is_template: boolean | null
          organization_id: string | null
          sport_type: Database["public"]["Enums"]["sport_code"] | null
          target_tier: Database["public"]["Enums"]["training_level"] | null
          title: string
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          duration_weeks?: number | null
          id?: string
          is_template?: boolean | null
          organization_id?: string | null
          sport_type?: Database["public"]["Enums"]["sport_code"] | null
          target_tier?: Database["public"]["Enums"]["training_level"] | null
          title: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          duration_weeks?: number | null
          id?: string
          is_template?: boolean | null
          organization_id?: string | null
          sport_type?: Database["public"]["Enums"]["sport_code"] | null
          target_tier?: Database["public"]["Enums"]["training_level"] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "training_programs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "training_programs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      wearable_connections: {
        Row: {
          access_token: string
          consecutive_sync_failures: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_error_message: string | null
          last_synced_at: string | null
          provider: Database["public"]["Enums"]["wearable_provider"]
          refresh_token: string | null
          scopes: string[] | null
          token_expires_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          access_token: string
          consecutive_sync_failures?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_error_message?: string | null
          last_synced_at?: string | null
          provider: Database["public"]["Enums"]["wearable_provider"]
          refresh_token?: string | null
          scopes?: string[] | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          consecutive_sync_failures?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_error_message?: string | null
          last_synced_at?: string | null
          provider?: Database["public"]["Enums"]["wearable_provider"]
          refresh_token?: string | null
          scopes?: string[] | null
          token_expires_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wearable_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      webhook_event_logs: {
        Row: {
          event_type: string
          id: string
          idempotency_key: string
          payload: Json
          processed_at: string | null
          provider: Database["public"]["Enums"]["wearable_provider"]
          status: string | null
          user_id: string | null
        }
        Insert: {
          event_type: string
          id?: string
          idempotency_key: string
          payload: Json
          processed_at?: string | null
          provider: Database["public"]["Enums"]["wearable_provider"]
          status?: string | null
          user_id?: string | null
        }
        Update: {
          event_type?: string
          id?: string
          idempotency_key?: string
          payload?: Json
          processed_at?: string | null
          provider?: Database["public"]["Enums"]["wearable_provider"]
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "webhook_event_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_execution_logs: {
        Row: {
          athlete_feedback: string | null
          athlete_id: string
          avg_heart_rate: number | null
          client_session_uuid: string | null
          coach_verified_at: string | null
          completed_at: string | null
          created_at: string | null
          duration_seconds: number | null
          high_speed_running_meters: number | null
          id: string
          peak_heart_rate: number | null
          scheduled_workout_id: string | null
          started_at: string
          sync_status: Database["public"]["Enums"]["sync_status_type"] | null
          total_tonnage_kg: number | null
          zone5_duration_seconds: number | null
        }
        Insert: {
          athlete_feedback?: string | null
          athlete_id: string
          avg_heart_rate?: number | null
          client_session_uuid?: string | null
          coach_verified_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          high_speed_running_meters?: number | null
          id?: string
          peak_heart_rate?: number | null
          scheduled_workout_id?: string | null
          started_at: string
          sync_status?: Database["public"]["Enums"]["sync_status_type"] | null
          total_tonnage_kg?: number | null
          zone5_duration_seconds?: number | null
        }
        Update: {
          athlete_feedback?: string | null
          athlete_id?: string
          avg_heart_rate?: number | null
          client_session_uuid?: string | null
          coach_verified_at?: string | null
          completed_at?: string | null
          created_at?: string | null
          duration_seconds?: number | null
          high_speed_running_meters?: number | null
          id?: string
          peak_heart_rate?: number | null
          scheduled_workout_id?: string | null
          started_at?: string
          sync_status?: Database["public"]["Enums"]["sync_status_type"] | null
          total_tonnage_kg?: number | null
          zone5_duration_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "workout_execution_logs_athlete_id_fkey"
            columns: ["athlete_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_execution_logs_scheduled_workout_id_fkey"
            columns: ["scheduled_workout_id"]
            isOneToOne: false
            referencedRelation: "scheduled_workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_set_logs: {
        Row: {
          client_set_uuid: string | null
          created_at: string | null
          execution_log_id: string
          exercise_id: string
          id: string
          is_completed: boolean | null
          reps_completed: number
          rest_taken_seconds: number | null
          rpe_rating: number | null
          set_number: number
          weight_kg: number | null
        }
        Insert: {
          client_set_uuid?: string | null
          created_at?: string | null
          execution_log_id: string
          exercise_id: string
          id?: string
          is_completed?: boolean | null
          reps_completed: number
          rest_taken_seconds?: number | null
          rpe_rating?: number | null
          set_number: number
          weight_kg?: number | null
        }
        Update: {
          client_set_uuid?: string | null
          created_at?: string | null
          execution_log_id?: string
          exercise_id?: string
          id?: string
          is_completed?: boolean | null
          reps_completed?: number
          rest_taken_seconds?: number | null
          rpe_rating?: number | null
          set_number?: number
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "workout_set_logs_execution_log_id_fkey"
            columns: ["execution_log_id"]
            isOneToOne: false
            referencedRelation: "workout_execution_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_set_logs_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercise_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_template_exercises: {
        Row: {
          coach_instructions: string | null
          exercise_id: string
          exercise_order: number
          id: string
          pct_one_rep_max: number | null
          rest_interval_seconds: number | null
          target_reps: string
          target_rpe: number | null
          target_sets: number
          workout_template_id: string
        }
        Insert: {
          coach_instructions?: string | null
          exercise_id: string
          exercise_order: number
          id?: string
          pct_one_rep_max?: number | null
          rest_interval_seconds?: number | null
          target_reps: string
          target_rpe?: number | null
          target_sets: number
          workout_template_id: string
        }
        Update: {
          coach_instructions?: string | null
          exercise_id?: string
          exercise_order?: number
          id?: string
          pct_one_rep_max?: number | null
          rest_interval_seconds?: number | null
          target_reps?: string
          target_rpe?: number | null
          target_sets?: number
          workout_template_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_template_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercise_catalog"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_template_exercises_workout_template_id_fkey"
            columns: ["workout_template_id"]
            isOneToOne: false
            referencedRelation: "workout_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_templates: {
        Row: {
          created_at: string | null
          day_number: number
          estimated_duration_min: number | null
          focus_pillar: string
          id: string
          microcycle_day: string
          program_id: string
          target_unit: Database["public"]["Enums"]["positional_unit"] | null
          title: string
        }
        Insert: {
          created_at?: string | null
          day_number: number
          estimated_duration_min?: number | null
          focus_pillar: string
          id?: string
          microcycle_day: string
          program_id: string
          target_unit?: Database["public"]["Enums"]["positional_unit"] | null
          title: string
        }
        Update: {
          created_at?: string | null
          day_number?: number
          estimated_duration_min?: number | null
          focus_pillar?: string
          id?: string
          microcycle_day?: string
          program_id?: string
          target_unit?: Database["public"]["Enums"]["positional_unit"] | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_templates_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "training_programs"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_club_id: { Args: { lookup_user_id: string }; Returns: string }
    }
    Enums: {
      biological_sex: "male" | "female" | "other"
      message_type:
        | "text"
        | "video_form_check"
        | "workout_share"
        | "coach_macro"
      positional_unit: "forwards" | "backs" | "neutral"
      readiness_state: "optimal" | "attention" | "critical_hold"
      session_status: "scheduled" | "in_progress" | "completed" | "skipped"
      sport_code:
        | "rugby_union"
        | "rugby_league"
        | "football"
        | "basketball"
        | "general_fitness"
      sync_status_type: "pending" | "synced" | "conflict_resolved" | "failed"
      training_level:
        | "novice"
        | "intermediate"
        | "amateur_club"
        | "semi_pro"
        | "representative"
      user_role: "athlete" | "coach" | "head_coach" | "physio" | "admin"
      wearable_provider:
        | "apple_health"
        | "mi_health"
        | "fitbit"
        | "garmin"
        | "health_connect"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      biological_sex: ["male", "female", "other"],
      message_type: [
        "text",
        "video_form_check",
        "workout_share",
        "coach_macro",
      ],
      positional_unit: ["forwards", "backs", "neutral"],
      readiness_state: ["optimal", "attention", "critical_hold"],
      session_status: ["scheduled", "in_progress", "completed", "skipped"],
      sport_code: [
        "rugby_union",
        "rugby_league",
        "football",
        "basketball",
        "general_fitness",
      ],
      sync_status_type: ["pending", "synced", "conflict_resolved", "failed"],
      training_level: [
        "novice",
        "intermediate",
        "amateur_club",
        "semi_pro",
        "representative",
      ],
      user_role: ["athlete", "coach", "head_coach", "physio", "admin"],
      wearable_provider: [
        "apple_health",
        "mi_health",
        "fitbit",
        "garmin",
        "health_connect",
      ],
    },
  },
} as const
