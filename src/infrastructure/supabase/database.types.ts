export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

/**
 * Typed description of the existing FlamingStore Supabase schema.
 * These types mirror the existing database tables and do not create or alter
 * any database objects.
 */
export type Database = {
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      main_categories: {
        Row: {
          created_at: string;
          id: string;
          image_path: string | null;
          is_active: boolean;
          name: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          name: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      product_images: {
        Row: {
          created_at: string;
          display_order: number;
          id: string;
          is_primary: boolean;
          product_id: string;
          storage_path: string;
        };
        Insert: {
          created_at?: string;
          display_order?: number;
          id?: string;
          is_primary?: boolean;
          product_id: string;
          storage_path: string;
        };
        Update: {
          created_at?: string;
          display_order?: number;
          id?: string;
          is_primary?: boolean;
          product_id?: string;
          storage_path?: string;
        };
        Relationships: [];
      };
      products: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          image_path: string | null;
          is_active: boolean;
          name: string;
          price: number | null;
          sort_order: number;
          subcategory_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          name: string;
          price?: number | null;
          sort_order?: number;
          subcategory_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          name?: string;
          price?: number | null;
          sort_order?: number;
          subcategory_id?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      store_profile: {
        Row: {
          currency_code: string;
          facebook_url: string | null;
          hero_description: string | null;
          hero_image_path: string | null;
          hero_title: string | null;
          id: string;
          instagram_url: string | null;
          logo_path: string | null;
          store_name: string;
          updated_at: string;
          whatsapp_number: string | null;
        };
        Insert: {
          currency_code?: string;
          facebook_url?: string | null;
          hero_description?: string | null;
          hero_image_path?: string | null;
          hero_title?: string | null;
          id?: string;
          instagram_url?: string | null;
          logo_path?: string | null;
          store_name: string;
          updated_at?: string;
          whatsapp_number?: string | null;
        };
        Update: {
          currency_code?: string;
          facebook_url?: string | null;
          hero_description?: string | null;
          hero_image_path?: string | null;
          hero_title?: string | null;
          id?: string;
          instagram_url?: string | null;
          logo_path?: string | null;
          store_name?: string;
          updated_at?: string;
          whatsapp_number?: string | null;
        };
        Relationships: [];
      };
      subcategories: {
        Row: {
          created_at: string;
          id: string;
          image_path: string | null;
          is_active: boolean;
          main_category_id: string;
          name: string;
          sort_order: number;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          main_category_id: string;
          name: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          image_path?: string | null;
          is_active?: boolean;
          main_category_id?: string;
          name?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
