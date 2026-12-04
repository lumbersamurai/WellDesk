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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      agenda_appointments: {
        Row: {
          channel: Database["public"]["Enums"]["booking_channel"]
          client_id: string
          created_at: string
          created_by: string | null
          ends_at: string
          id: string
          price_at_booking: number
          service_id: string
          source_id: number | null
          space_id: string
          starts_at: string
          status: Database["public"]["Enums"]["appointment_status"]
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          channel?: Database["public"]["Enums"]["booking_channel"]
          client_id: string
          created_at?: string
          created_by?: string | null
          ends_at: string
          id?: string
          price_at_booking?: number
          service_id: string
          source_id?: number | null
          space_id: string
          starts_at: string
          status?: Database["public"]["Enums"]["appointment_status"]
          therapist_id: string
        }
        Update: {
          channel?: Database["public"]["Enums"]["booking_channel"]
          client_id?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string
          id?: string
          price_at_booking?: number
          service_id?: string
          source_id?: number | null
          space_id?: string
          starts_at?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_appointments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "core_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "core_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "core_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "core_sales_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "core_spaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_can_use_space"
            columns: ["therapist_id", "space_id"]
            isOneToOne: false
            referencedRelation: "core_therapist_spaces"
            referencedColumns: ["therapist_id", "space_id"]
          },
        ]
      }
      agenda_availability_exceptions: {
        Row: {
          ends_at: string
          id: string
          reason: string | null
          starts_at: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          ends_at: string
          id?: string
          reason?: string | null
          starts_at: string
          therapist_id: string
        }
        Update: {
          ends_at?: string
          id?: string
          reason?: string | null
          starts_at?: string
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agenda_availability_exceptions_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      agenda_availability_rules: {
        Row: {
          end_time: string
          id: string
          space_id: string | null
          start_time: string
          therapist_id: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          end_time: string
          id?: string
          space_id?: string | null
          start_time: string
          therapist_id: string
          weekday: number
        }
        Update: {
          end_time?: string
          id?: string
          space_id?: string | null
          start_time?: string
          therapist_id?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "agenda_availability_rules_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "core_spaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_availability_rules_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      connect_messages_log: {
        Row: {
          body: string | null
          client_id: string | null
          created_at: string
          direction: string
          id: string
          platform: string
          provider_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          client_id?: string | null
          created_at?: string
          direction: string
          id?: string
          platform: string
          provider_message_id?: string | null
        }
        Update: {
          body?: string | null
          client_id?: string | null
          created_at?: string
          direction?: string
          id?: string
          platform?: string
          provider_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "connect_messages_log_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "core_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      connect_reminders: {
        Row: {
          appointment_id: string
          channel: string
          error: string | null
          id: string
          provider_message_id: string | null
          scheduled_for: string
          sent_at: string | null
          status: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          channel?: string
          error?: string | null
          id?: string
          provider_message_id?: string | null
          scheduled_for: string
          sent_at?: string | null
          status?: string
          template_name: string
        }
        Update: {
          appointment_id?: string
          channel?: string
          error?: string | null
          id?: string
          provider_message_id?: string | null
          scheduled_for?: string
          sent_at?: string | null
          status?: string
          template_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "connect_reminders_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_appointments"
            referencedColumns: ["id"]
          },
        ]
      }
      core_audit_log: {
        Row: {
          action: string
          actor: string | null
          created_at: string
          id: number
          record_id: string | null
          table_name: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor?: string | null
          created_at?: string
          id?: never
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor?: string | null
          created_at?: string
          id?: never
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      core_client_therapists: {
        Row: {
          client_id: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          therapist_id: string
        }
        Update: {
          client_id?: string
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "core_client_therapists_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "core_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "core_client_therapists_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      core_clients: {
        Row: {
          created_at: string
          email: string | null
          full_name: string
          id: string
          instagram_handle: string | null
          instagram_user_id: string | null
          phone: string | null
          referred_by_therapist_id: string | null
          source_id: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          instagram_handle?: string | null
          instagram_user_id?: string | null
          phone?: string | null
          referred_by_therapist_id?: string | null
          source_id?: number | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          instagram_handle?: string | null
          instagram_user_id?: string | null
          phone?: string | null
          referred_by_therapist_id?: string | null
          source_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "core_clients_referred_by_therapist_id_fkey"
            columns: ["referred_by_therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "core_clients_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "core_sales_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      core_locations: {
        Row: {
          active: boolean
          address: string | null
          city: string | null
          id: string
          name: string
          phone: string | null
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          city?: string | null
          id?: string
          name: string
          phone?: string | null
          slug: string
        }
        Update: {
          active?: boolean
          address?: string | null
          city?: string | null
          id?: string
          name?: string
          phone?: string | null
          slug?: string
        }
        Relationships: []
      }
      core_profiles: {
        Row: {
          full_name: string
          id: string
          phone: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        ComputedFields: never
        Insert: {
          full_name: string
          id: string
          phone?: string | null
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          full_name?: string
          id?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      core_sales_sources: {
        Row: {
          code: string
          id: number
          label: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: never
          label: string
        }
        Update: {
          code?: string
          id?: never
          label?: string
        }
        Relationships: []
      }
      core_services: {
        Row: {
          active: boolean
          base_price: number
          description: string | null
          duration_min: number
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          base_price: number
          description?: string | null
          duration_min: number
          id?: string
          name: string
          slug: string
        }
        Update: {
          active?: boolean
          base_price?: number
          description?: string | null
          duration_min?: number
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      core_spaces: {
        Row: {
          active: boolean
          id: string
          kind: Database["public"]["Enums"]["space_kind"]
          location_id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["space_kind"]
          location_id: string
          name: string
        }
        Update: {
          active?: boolean
          id?: string
          kind?: Database["public"]["Enums"]["space_kind"]
          location_id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "core_spaces_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "core_locations"
            referencedColumns: ["id"]
          },
        ]
      }
      core_therapist_spaces: {
        Row: {
          space_id: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          space_id: string
          therapist_id: string
        }
        Update: {
          space_id?: string
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "core_therapist_spaces_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "core_spaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "core_therapist_spaces_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      core_therapists: {
        Row: {
          active: boolean
          id: string
          profile_id: string
          public_bio: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          profile_id: string
          public_bio?: string | null
        }
        Update: {
          active?: boolean
          id?: string
          profile_id?: string
          public_bio?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "core_therapists_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "core_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      finance_payments: {
        Row: {
          amount: number
          appointment_id: string
          id: string
          method: string
          note: string | null
          paid_at: string
          received_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          appointment_id: string
          id?: string
          method?: string
          note?: string | null
          paid_at?: string
          received_by?: string | null
        }
        Update: {
          amount?: number
          appointment_id?: string
          id?: string
          method?: string
          note?: string | null
          paid_at?: string
          received_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "finance_payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "finance_payments_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "core_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      patients_clinical_notes: {
        Row: {
          appointment_id: string | null
          client_id: string
          created_at: string
          id: string
          note: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          client_id: string
          created_at?: string
          id?: string
          note: string
          therapist_id: string
        }
        Update: {
          appointment_id?: string | null
          client_id?: string
          created_at?: string
          id?: string
          note?: string
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "patients_clinical_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "agenda_appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patients_clinical_notes_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "core_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "patients_clinical_notes_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
      patients_consents: {
        Row: {
          client_id: string
          privacy_accepted_at: string | null
          updated_at: string
          whatsapp_opt_in_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_id: string
          privacy_accepted_at?: string | null
          updated_at?: string
          whatsapp_opt_in_at?: string | null
        }
        Update: {
          client_id?: string
          privacy_accepted_at?: string | null
          updated_at?: string
          whatsapp_opt_in_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "patients_consents_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "core_clients"
            referencedColumns: ["id"]
          },
        ]
      }
      team_therapist_services: {
        Row: {
          active: boolean
          price: number
          service_id: string
          therapist_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          price: number
          service_id: string
          therapist_id: string
        }
        Update: {
          active?: boolean
          price?: number
          service_id?: string
          therapist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_therapist_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "core_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_therapist_services_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      reports_appointments_by_source: {
        Row: {
          appointments: number | null
          month: string | null
          service_id: string | null
          source: string | null
          space_id: string | null
          therapist_id: string | null
          total_price: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "agenda_appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "core_services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_space_id_fkey"
            columns: ["space_id"]
            isOneToOne: false
            referencedRelation: "core_spaces"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agenda_appointments_therapist_id_fkey"
            columns: ["therapist_id"]
            isOneToOne: false
            referencedRelation: "core_therapists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "therapist_can_use_space"
            columns: ["therapist_id", "space_id"]
            isOneToOne: false
            referencedRelation: "core_therapist_spaces"
            referencedColumns: ["therapist_id", "space_id"]
          },
        ]
      }
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      my_therapist_id: { Args: Record<PropertyKey, never>; Returns: string }
      team_service_price: {
        Args: { p_service: string; p_therapist: string }
        Returns: number
      }
    }
    Enums: {
      app_role: "admin" | "therapist"
      appointment_status:
        | "pending"
        | "confirmed"
        | "completed"
        | "cancelled"
        | "no_show"
      booking_channel: "admin" | "web" | "instagram" | "whatsapp"
      space_kind: "private" | "shared"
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
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      app_role: ["admin", "therapist"],
      appointment_status: [
        "pending",
        "confirmed",
        "completed",
        "cancelled",
        "no_show",
      ],
      booking_channel: ["admin", "web", "instagram", "whatsapp"],
      space_kind: ["private", "shared"],
    },
  },
} as const
