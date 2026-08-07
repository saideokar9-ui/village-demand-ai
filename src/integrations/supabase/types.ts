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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      business_profiles: {
        Row: {
          annual_revenue_range: string | null
          assets: Json
          business_name: string
          business_size: string | null
          business_type: string | null
          created_at: string
          goals: string[]
          id: string
          monthly_income_range: string | null
          notifications: Json
          occupations: string[]
          permissions: Json
          primary_income_source: string | null
          products: string[]
          secondary_income_source: string | null
          updated_at: string
          user_id: string
          worker_count: number | null
          years_in_business: number | null
        }
        Insert: {
          annual_revenue_range?: string | null
          assets?: Json
          business_name?: string
          business_size?: string | null
          business_type?: string | null
          created_at?: string
          goals?: string[]
          id?: string
          monthly_income_range?: string | null
          notifications?: Json
          occupations?: string[]
          permissions?: Json
          primary_income_source?: string | null
          products?: string[]
          secondary_income_source?: string | null
          updated_at?: string
          user_id: string
          worker_count?: number | null
          years_in_business?: number | null
        }
        Update: {
          annual_revenue_range?: string | null
          assets?: Json
          business_name?: string
          business_size?: string | null
          business_type?: string | null
          created_at?: string
          goals?: string[]
          id?: string
          monthly_income_range?: string | null
          notifications?: Json
          occupations?: string[]
          permissions?: Json
          primary_income_source?: string | null
          products?: string[]
          secondary_income_source?: string | null
          updated_at?: string
          user_id?: string
          worker_count?: number | null
          years_in_business?: number | null
        }
        Relationships: []
      }
      grains: {
        Row: {
          capacity_per_week: number
          category: string
          created_at: string
          history: number[]
          id: string
          local_name: string
          msp: number | null
          name: string
          price_per_unit: number
          region: string
          seasonality: number[]
          sector: string
          slug: string
          stock: number
          unit: string
        }
        Insert: {
          capacity_per_week?: number
          category: string
          created_at?: string
          history: number[]
          id?: string
          local_name?: string
          msp?: number | null
          name: string
          price_per_unit: number
          region?: string
          seasonality: number[]
          sector?: string
          slug: string
          stock?: number
          unit?: string
        }
        Update: {
          capacity_per_week?: number
          category?: string
          created_at?: string
          history?: number[]
          id?: string
          local_name?: string
          msp?: number | null
          name?: string
          price_per_unit?: number
          region?: string
          seasonality?: number[]
          sector?: string
          slug?: string
          stock?: number
          unit?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age: number | null
          avatar_url: string | null
          country: string
          created_at: string
          district: string
          education: string | null
          email: string
          experience_years: number | null
          full_name: string
          gender: string | null
          id: string
          onboarding_completed: boolean
          onboarding_step: number
          phone: string
          preferred_language: string
          state: string
          updated_at: string
          village: string
        }
        Insert: {
          age?: number | null
          avatar_url?: string | null
          country?: string
          created_at?: string
          district?: string
          education?: string | null
          email?: string
          experience_years?: number | null
          full_name?: string
          gender?: string | null
          id: string
          onboarding_completed?: boolean
          onboarding_step?: number
          phone?: string
          preferred_language?: string
          state?: string
          updated_at?: string
          village?: string
        }
        Update: {
          age?: number | null
          avatar_url?: string | null
          country?: string
          created_at?: string
          district?: string
          education?: string | null
          email?: string
          experience_years?: number | null
          full_name?: string
          gender?: string | null
          id?: string
          onboarding_completed?: boolean
          onboarding_step?: number
          phone?: string
          preferred_language?: string
          state?: string
          updated_at?: string
          village?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
