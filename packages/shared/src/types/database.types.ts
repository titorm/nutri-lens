// Placeholder — replace with output of:
// supabase gen types typescript --project-id <project-id> > packages/shared/src/types/database.types.ts
//
// This type mirrors the schema defined in supabase/migrations/001_initial_schema.sql

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          weight_kg: number | null;
          height_cm: number | null;
          biological_sex: 'M' | 'F' | null;
          birth_year: number | null;
          plan: 'free' | 'paid';
          created_at: string;
        };
        Insert: {
          id: string;
          weight_kg?: number | null;
          height_cm?: number | null;
          biological_sex?: 'M' | 'F' | null;
          birth_year?: number | null;
          plan?: 'free' | 'paid';
          created_at?: string;
        };
        Update: {
          id?: string;
          weight_kg?: number | null;
          height_cm?: number | null;
          biological_sex?: 'M' | 'F' | null;
          birth_year?: number | null;
          plan?: 'free' | 'paid';
          created_at?: string;
        };
      };
      user_goals: {
        Row: {
          id: string;
          user_id: string | null;
          daily_calories: number;
          daily_protein_g: number;
          daily_carbs_g: number;
          daily_fat_g: number;
          daily_sodium_mg: number | null;
          daily_fiber_g: number | null;
          active_from: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          daily_calories: number;
          daily_protein_g: number;
          daily_carbs_g: number;
          daily_fat_g: number;
          daily_sodium_mg?: number | null;
          daily_fiber_g?: number | null;
          active_from?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          daily_calories?: number;
          daily_protein_g?: number;
          daily_carbs_g?: number;
          daily_fat_g?: number;
          daily_sodium_mg?: number | null;
          daily_fiber_g?: number | null;
          active_from?: string;
        };
      };
      products: {
        Row: {
          id: string;
          ean: string | null;
          name: string;
          brand: string | null;
          category: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          ean?: string | null;
          name: string;
          brand?: string | null;
          category?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          ean?: string | null;
          name?: string;
          brand?: string | null;
          category?: string | null;
          created_at?: string;
        };
      };
      product_batches: {
        Row: {
          id: string;
          product_id: string | null;
          lot_number: string | null;
          production_date: string | null;
        };
        Insert: {
          id?: string;
          product_id?: string | null;
          lot_number?: string | null;
          production_date?: string | null;
        };
        Update: {
          id?: string;
          product_id?: string | null;
          lot_number?: string | null;
          production_date?: string | null;
        };
      };
      nutritional_tables: {
        Row: {
          id: string;
          batch_id: string | null;
          source: 'openfoodfacts' | 'ocr_auto' | 'manual';
          serving_size_g: number;
          calories: number;
          protein_g: number;
          carbs_g: number;
          fat_g: number;
          sodium_mg: number | null;
          fiber_g: number | null;
          contributed_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          batch_id?: string | null;
          source: 'openfoodfacts' | 'ocr_auto' | 'manual';
          serving_size_g: number;
          calories: number;
          protein_g: number;
          carbs_g: number;
          fat_g: number;
          sodium_mg?: number | null;
          fiber_g?: number | null;
          contributed_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          batch_id?: string | null;
          source?: 'openfoodfacts' | 'ocr_auto' | 'manual';
          serving_size_g?: number;
          calories?: number;
          protein_g?: number;
          carbs_g?: number;
          fat_g?: number;
          sodium_mg?: number | null;
          fiber_g?: number | null;
          contributed_by?: string | null;
          created_at?: string;
        };
      };
      consumption_logs: {
        Row: {
          id: string;
          user_id: string;
          logged_at: string;
          product_id: string | null;
          generic_food: string | null;
          quantity_g: number;
          nutritional_snapshot: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          logged_at?: string;
          product_id?: string | null;
          generic_food?: string | null;
          quantity_g: number;
          nutritional_snapshot: Json;
        };
        Update: {
          id?: string;
          user_id?: string;
          logged_at?: string;
          product_id?: string | null;
          generic_food?: string | null;
          quantity_g?: number;
          nutritional_snapshot?: Json;
        };
      };
      recipes: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          servings: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          servings?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          servings?: number;
          created_at?: string;
        };
      };
      recipe_items: {
        Row: {
          id: string;
          recipe_id: string | null;
          product_id: string | null;
          quantity_g: number;
          is_zero_kcal: boolean;
        };
        Insert: {
          id?: string;
          recipe_id?: string | null;
          product_id?: string | null;
          quantity_g: number;
          is_zero_kcal?: boolean;
        };
        Update: {
          id?: string;
          recipe_id?: string | null;
          product_id?: string | null;
          quantity_g?: number;
          is_zero_kcal?: boolean;
        };
      };
      receipt_imports: {
        Row: {
          id: string;
          user_id: string;
          nfce_url: string;
          state: string;
          status: 'pending' | 'processing' | 'done' | 'failed';
          products_found: number;
          products_missing: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          nfce_url: string;
          state?: string;
          status?: 'pending' | 'processing' | 'done' | 'failed';
          products_found?: number;
          products_missing?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          nfce_url?: string;
          state?: string;
          status?: 'pending' | 'processing' | 'done' | 'failed';
          products_found?: number;
          products_missing?: number;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
