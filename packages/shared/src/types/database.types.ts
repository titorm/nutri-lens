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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      consumption_logs: {
        Row: {
          generic_food: string | null
          id: string
          logged_at: string
          nutritional_snapshot: Json
          product_id: string | null
          quantity_g: number
          user_id: string
        }
        Insert: {
          generic_food?: string | null
          id?: string
          logged_at?: string
          nutritional_snapshot: Json
          product_id?: string | null
          quantity_g: number
          user_id: string
        }
        Update: {
          generic_food?: string | null
          id?: string
          logged_at?: string
          nutritional_snapshot?: Json
          product_id?: string | null
          quantity_g?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "consumption_logs_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      nutritional_tables: {
        Row: {
          batch_id: string | null
          calories: number
          carbs_g: number
          contributed_by: string | null
          created_at: string | null
          fat_g: number
          fiber_g: number | null
          id: string
          protein_g: number
          serving_size_g: number
          sodium_mg: number | null
          source: string
        }
        Insert: {
          batch_id?: string | null
          calories: number
          carbs_g: number
          contributed_by?: string | null
          created_at?: string | null
          fat_g: number
          fiber_g?: number | null
          id?: string
          protein_g: number
          serving_size_g: number
          sodium_mg?: number | null
          source: string
        }
        Update: {
          batch_id?: string | null
          calories?: number
          carbs_g?: number
          contributed_by?: string | null
          created_at?: string | null
          fat_g?: number
          fiber_g?: number | null
          id?: string
          protein_g?: number
          serving_size_g?: number
          sodium_mg?: number | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "nutritional_tables_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "product_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      product_batches: {
        Row: {
          id: string
          lot_number: string | null
          product_id: string | null
          production_date: string | null
        }
        Insert: {
          id?: string
          lot_number?: string | null
          product_id?: string | null
          production_date?: string | null
        }
        Update: {
          id?: string
          lot_number?: string | null
          product_id?: string | null
          production_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          category: string | null
          created_at: string | null
          ean: string | null
          id: string
          name: string
        }
        Insert: {
          brand?: string | null
          category?: string | null
          created_at?: string | null
          ean?: string | null
          id?: string
          name: string
        }
        Update: {
          brand?: string | null
          category?: string | null
          created_at?: string | null
          ean?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      receipt_imports: {
        Row: {
          created_at: string | null
          id: string
          nfce_url: string
          products_found: number | null
          products_missing: number | null
          state: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          nfce_url: string
          products_found?: number | null
          products_missing?: number | null
          state?: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          nfce_url?: string
          products_found?: number | null
          products_missing?: number | null
          state?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      recipe_items: {
        Row: {
          id: string
          is_zero_kcal: boolean | null
          product_id: string | null
          quantity_g: number
          recipe_id: string | null
        }
        Insert: {
          id?: string
          is_zero_kcal?: boolean | null
          product_id?: string | null
          quantity_g: number
          recipe_id?: string | null
        }
        Update: {
          id?: string
          is_zero_kcal?: boolean | null
          product_id?: string | null
          quantity_g?: number
          recipe_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "recipe_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_items_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          created_at: string | null
          id: string
          name: string
          servings: number | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          servings?: number | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          servings?: number | null
          user_id?: string
        }
        Relationships: []
      }
      user_goals: {
        Row: {
          active_from: string
          daily_calories: number
          daily_carbs_g: number
          daily_fat_g: number
          daily_fiber_g: number | null
          daily_protein_g: number
          daily_sodium_mg: number | null
          id: string
          user_id: string | null
        }
        Insert: {
          active_from?: string
          daily_calories: number
          daily_carbs_g: number
          daily_fat_g: number
          daily_fiber_g?: number | null
          daily_protein_g: number
          daily_sodium_mg?: number | null
          id?: string
          user_id?: string | null
        }
        Update: {
          active_from?: string
          daily_calories?: number
          daily_carbs_g?: number
          daily_fat_g?: number
          daily_fiber_g?: number | null
          daily_protein_g?: number
          daily_sodium_mg?: number | null
          id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_profiles: {
        Row: {
          biometric_enabled: boolean | null
          biological_sex: string | null
          birth_year: number | null
          consent_granted_at: string | null
          consent_refused_at: string | null
          consent_version: string | null
          created_at: string | null
          height_cm: number | null
          id: string
          is_minor: boolean | null
          macro_visibility: import('./user').MacroVisibility | null
          objective: string | null
          onboarding_completed_at: string | null
          plan: string | null
          weight_kg: number | null
        }
        Insert: {
          biometric_enabled?: boolean | null
          biological_sex?: string | null
          birth_year?: number | null
          consent_granted_at?: string | null
          consent_refused_at?: string | null
          consent_version?: string | null
          created_at?: string | null
          height_cm?: number | null
          id: string
          is_minor?: boolean | null
          macro_visibility?: import('./user').MacroVisibility | null
          objective?: string | null
          onboarding_completed_at?: string | null
          plan?: string | null
          weight_kg?: number | null
        }
        Update: {
          biometric_enabled?: boolean | null
          biological_sex?: string | null
          birth_year?: number | null
          consent_granted_at?: string | null
          consent_refused_at?: string | null
          consent_version?: string | null
          created_at?: string | null
          height_cm?: number | null
          id?: string
          is_minor?: boolean | null
          macro_visibility?: import('./user').MacroVisibility | null
          objective?: string | null
          onboarding_completed_at?: string | null
          plan?: string | null
          weight_kg?: number | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_user_profile: {
        Args: {
          p_user_id: string
          p_weight_kg: number
          p_height_cm: number
          p_biological_sex: string
          p_birth_year: number
          p_objective: string
          p_is_minor: boolean
          p_daily_calories: number
          p_daily_protein_g: number
          p_daily_carbs_g: number
          p_daily_fat_g: number
          p_daily_sodium_mg?: number | null
          p_daily_fiber_g?: number | null
        }
        Returns: {
          profileId: string
          goalsId: string
        }
      }
      delete_user_account: {
        Args: {
          target_user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
