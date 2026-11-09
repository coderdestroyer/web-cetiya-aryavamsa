export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'USER' | 'MUDA_MUDI' | 'BENDAHARA' | 'ADMIN'
export type ContentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type DonationStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED' | 'CANCELLED'
export type FinancialType = 'PEMASUKAN' | 'PENGELUARAN' | 'PENYESUAIAN'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          phone_number: string | null
          role: UserRole
          avatar_url: string | null
          is_active?: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          phone_number?: string | null
          role?: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          phone_number?: string | null
          role?: UserRole
          avatar_url?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          id: string
          title: string
          slug: string
          short_description: string | null
          description: string | null
          cover_image_url: string | null
          start_date: string
          end_date: string | null
          time_text: string | null
          location: string
          status: ContentStatus
          author_id: string | null
          campaign_id?: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          short_description?: string | null
          description?: string | null
          cover_image_url?: string | null
          start_date: string
          end_date?: string | null
          time_text?: string | null
          location?: string
          status?: ContentStatus
          author_id?: string | null
          campaign_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          short_description?: string | null
          description?: string | null
          cover_image_url?: string | null
          start_date?: string
          end_date?: string | null
          time_text?: string | null
          location?: string
          status?: ContentStatus
          author_id?: string | null
          campaign_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          id: string
          title: string
          slug: string
          summary: string | null
          content: string
          cover_image_url: string | null
          category: string
          status: ContentStatus
          published_at: string | null
          author_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          summary?: string | null
          content: string
          cover_image_url?: string | null
          category?: string
          status?: ContentStatus
          published_at?: string | null
          author_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          summary?: string | null
          content?: string
          cover_image_url?: string | null
          category?: string
          status?: ContentStatus
          published_at?: string | null
          author_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      galleries: {
        Row: {
          id: string
          title: string
          slug: string
          description: string | null
          event_id: string | null
          event_date: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: string | null
          event_id?: string | null
          event_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          description?: string | null
          event_id?: string | null
          event_date?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      gallery_images: {
        Row: {
          id: string
          gallery_id: string
          image_url: string
          caption: string | null
          display_order: number
          created_at: string
        }
        Insert: {
          id?: string
          gallery_id: string
          image_url: string
          caption?: string | null
          display_order?: number
          created_at?: string
        }
        Update: {
          id?: string
          gallery_id?: string
          image_url?: string
          caption?: string | null
          display_order?: number
          created_at?: string
        }
        Relationships: []
      }
      donation_campaigns: {
        Row: {
          id: string
          title: string
          slug: string
          description: string | null
          image_url: string | null
          target_amount: number | null
          current_amount: number
          start_date: string
          end_date: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          description?: string | null
          image_url?: string | null
          target_amount?: number | null
          current_amount?: number
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          description?: string | null
          image_url?: string | null
          target_amount?: number | null
          current_amount?: number
          start_date?: string
          end_date?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          id: string
          bank_name: string
          account_holder: string
          account_number: string
          qr_image_url: string | null
          instructions: string | null
          is_active: boolean
          display_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          bank_name: string
          account_holder: string
          account_number: string
          qr_image_url?: string | null
          instructions?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          bank_name?: string
          account_holder?: string
          account_number?: string
          qr_image_url?: string | null
          instructions?: string | null
          is_active?: boolean
          display_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      donations: {
        Row: {
          id: string
          reference_number: string
          user_id: string | null
          campaign_id: string | null
          payment_method_id: string | null
          donor_name: string
          donor_email: string | null
          donor_phone: string | null
          amount: number
          proof_file_path: string
          user_note: string | null
          status: DonationStatus
          submitted_at: string
          verified_at: string | null
          verified_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reference_number: string
          user_id?: string | null
          campaign_id?: string | null
          payment_method_id?: string | null
          donor_name: string
          donor_email?: string | null
          donor_phone?: string | null
          amount: number
          proof_file_path: string
          user_note?: string | null
          status?: DonationStatus
          submitted_at?: string
          verified_at?: string | null
          verified_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reference_number?: string
          user_id?: string | null
          campaign_id?: string | null
          payment_method_id?: string | null
          donor_name?: string
          donor_email?: string | null
          donor_phone?: string | null
          amount?: number
          proof_file_path?: string
          user_note?: string | null
          status?: DonationStatus
          submitted_at?: string
          verified_at?: string | null
          verified_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      donation_verifications: {
        Row: {
          id: string
          donation_id: string
          previous_status: DonationStatus
          new_status: DonationStatus
          verified_by: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          donation_id: string
          previous_status: DonationStatus
          new_status: DonationStatus
          verified_by: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          donation_id?: string
          previous_status?: DonationStatus
          new_status?: DonationStatus
          verified_by?: string
          notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      financial_categories: {
        Row: {
          id: string
          name: string
          type: FinancialType
          description: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: FinancialType
          description?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: FinancialType
          description?: string | null
          created_at?: string
        }
        Relationships: []
      }
      financial_transactions: {
        Row: {
          id: string
          transaction_number: string
          type: FinancialType
          category_id: string | null
          amount: number
          transaction_date: string
          description: string
          proof_file_path: string | null
          donation_id: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          transaction_number: string
          type: FinancialType
          category_id?: string | null
          amount: number
          transaction_date?: string
          description: string
          proof_file_path?: string | null
          donation_id?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          transaction_number?: string
          type?: FinancialType
          category_id?: string | null
          amount?: number
          transaction_date?: string
          description?: string
          proof_file_path?: string | null
          donation_id?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          id: string
          actor_id: string | null
          action: string
          resource_type: string
          resource_id: string | null
          metadata: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          actor_id?: string | null
          action: string
          resource_type: string
          resource_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          actor_id?: string | null
          action?: string
          resource_type?: string
          resource_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
  }
}
