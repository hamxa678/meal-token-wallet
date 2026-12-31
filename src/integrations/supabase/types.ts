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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admin_invites: {
        Row: {
          email: string
        }
        ComputedFields: never
        Insert: {
          email: string
        }
        Update: {
          email?: string
        }
        Relationships: []
      }
      billing_intents: {
        Row: {
          coupon_id: string | null
          created_at: string
          discount_percent: number
          environment: string
          id: string
          plan: string
          restaurant_id: string
          transaction_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id?: string | null
          created_at?: string
          discount_percent?: number
          environment: string
          id?: string
          plan: string
          restaurant_id: string
          transaction_id?: string | null
          user_id: string
        }
        Update: {
          coupon_id?: string | null
          created_at?: string
          discount_percent?: number
          environment?: string
          id?: string
          plan?: string
          restaurant_id?: string
          transaction_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_intents_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_intents_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "billing_intents_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "billing_intents_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_intents_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      card_placements: {
        Row: {
          active: boolean
          deposited_at: string
          restaurant_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          deposited_at?: string
          restaurant_id: string
          student_id: string
        }
        Update: {
          active?: boolean
          deposited_at?: string
          restaurant_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_placements_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_placements_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_placements_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_placements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "card_placements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "card_placements_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      card_requests: {
        Row: {
          created_at: string
          from_restaurant_id: string | null
          from_status: string | null
          id: string
          restaurant_id: string
          status: string
          student_code: string
          student_id: string
          student_name: string
          to_status: string
          university: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          from_restaurant_id?: string | null
          from_status?: string | null
          id?: string
          restaurant_id: string
          status?: string
          student_code: string
          student_id: string
          student_name: string
          to_status?: string
          university: string
        }
        Update: {
          created_at?: string
          from_restaurant_id?: string | null
          from_status?: string | null
          id?: string
          restaurant_id?: string
          status?: string
          student_code?: string
          student_id?: string
          student_name?: string
          to_status?: string
          university?: string
        }
        Relationships: [
          {
            foreignKeyName: "card_requests_from_restaurant_id_fkey"
            columns: ["from_restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_requests_from_restaurant_id_fkey"
            columns: ["from_restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_requests_from_restaurant_id_fkey"
            columns: ["from_restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "card_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "card_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "card_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "card_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_redemptions: {
        Row: {
          coupon_id: string
          created_at: string
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          created_at?: string
          restaurant_id: string
        }
        Update: {
          coupon_id?: string
          created_at?: string
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "coupon_redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "coupon_redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          applicable_to: string
          code: string
          created_at: string
          description: string
          discount_percent: number
          id: string
          max_usage: number | null
          new_only: boolean
          restaurant_ids: string[]
          status: string
          usage_count: number
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          applicable_to?: string
          code: string
          created_at?: string
          description: string
          discount_percent: number
          id?: string
          max_usage?: number | null
          new_only?: boolean
          restaurant_ids?: string[]
          status?: string
          usage_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          applicable_to?: string
          code?: string
          created_at?: string
          description?: string
          discount_percent?: number
          id?: string
          max_usage?: number | null
          new_only?: boolean
          restaurant_ids?: string[]
          status?: string
          usage_count?: number
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      gift_requests: {
        Row: {
          amount: number
          created_at: string
          id: string
          payer_id: string
          payer_name: string
          requester_code: string
          requester_id: string
          requester_name: string
          restaurant_id: string
          restaurant_name: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          payer_id: string
          payer_name: string
          requester_code: string
          requester_id: string
          requester_name: string
          restaurant_id: string
          restaurant_name: string
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          payer_id?: string
          payer_name?: string
          requester_code?: string
          requester_id?: string
          requester_name?: string
          restaurant_id?: string
          restaurant_name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_requests_payer_id_fkey"
            columns: ["payer_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "gift_requests_payer_id_fkey"
            columns: ["payer_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "gift_requests_payer_id_fkey"
            columns: ["payer_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "gift_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "gift_requests_requester_id_fkey"
            columns: ["requester_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gift_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "gift_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "gift_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger: {
        Row: {
          amount: number
          created_at: string
          description: string
          id: string
          kind: string
          order_id: string | null
          redemption_id: string | null
          restaurant_id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description: string
          id?: string
          kind: string
          order_id?: string | null
          redemption_id?: string | null
          restaurant_id: string
          student_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          id?: string
          kind?: string
          order_id?: string | null
          redemption_id?: string | null
          restaurant_id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ledger_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_redemption_id_fkey"
            columns: ["redemption_id"]
            isOneToOne: false
            referencedRelation: "redemptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          available: boolean
          category: string
          created_at: string
          description: string
          id: string
          name: string
          price: number
          restaurant_id: string
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category: string
          created_at?: string
          description?: string
          id?: string
          name: string
          price: number
          restaurant_id: string
        }
        Update: {
          available?: boolean
          category?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          price?: number
          restaurant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "menu_items_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_invites: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          recipient_id: string
          recipient_name: string
          restaurant_id: string
          restaurant_name: string
          sender_id: string
          sender_name: string
          status: string
          verification_code: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          kind: string
          recipient_id: string
          recipient_name: string
          restaurant_id: string
          restaurant_name: string
          sender_id: string
          sender_name: string
          status?: string
          verification_code?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          recipient_id?: string
          recipient_name?: string
          restaurant_id?: string
          restaurant_name?: string
          sender_id?: string
          sender_name?: string
          status?: string
          verification_code?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_invites_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "order_invites_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "order_invites_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_invites_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "order_invites_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "order_invites_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_invites_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "order_invites_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "order_invites_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          buddy_code: string | null
          buddy_id: string | null
          buddy_name: string | null
          buddy_verified: boolean
          created_at: string
          id: string
          items: NonNullable<Json>
          restaurant_id: string
          split_with: string[]
          status: string
          student_id: string
          student_name: string
          tip: number
          total: number
        }
        ComputedFields: never
        Insert: {
          buddy_code?: string | null
          buddy_id?: string | null
          buddy_name?: string | null
          buddy_verified?: boolean
          created_at?: string
          id?: string
          items: NonNullable<Json>
          restaurant_id: string
          split_with?: string[]
          status?: string
          student_id: string
          student_name: string
          tip?: number
          total: number
        }
        Update: {
          buddy_code?: string | null
          buddy_id?: string | null
          buddy_name?: string | null
          buddy_verified?: boolean
          created_at?: string
          id?: string
          items?: NonNullable<Json>
          restaurant_id?: string
          split_with?: string[]
          status?: string
          student_id?: string
          student_name?: string
          tip?: number
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_buddy_id_fkey"
            columns: ["buddy_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "orders_buddy_id_fkey"
            columns: ["buddy_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "orders_buddy_id_fkey"
            columns: ["buddy_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "orders_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "orders_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "orders_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          announcement: string
          dinner_ends_at: string
          dinner_starts_at: string
          dinner_token_price: number
          id: boolean
          lunch_ends_at: string
          lunch_starts_at: string
          lunch_token_price: number
          platform_fee_percent: number
        }
        ComputedFields: never
        Insert: {
          announcement?: string
          dinner_ends_at?: string
          dinner_starts_at?: string
          dinner_token_price?: number
          id?: boolean
          lunch_ends_at?: string
          lunch_starts_at?: string
          lunch_token_price?: number
          platform_fee_percent?: number
        }
        Update: {
          announcement?: string
          dinner_ends_at?: string
          dinner_starts_at?: string
          dinner_token_price?: number
          id?: boolean
          lunch_ends_at?: string
          lunch_starts_at?: string
          lunch_token_price?: number
          platform_fee_percent?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          id: string
        }
        ComputedFields: never
        Insert: {
          id: string
        }
        Update: {
          id?: string
        }
        Relationships: []
      }
      redemptions: {
        Row: {
          amount: number
          created_at: string
          failure_reason: string | null
          id: string
          restaurant_id: string
          source: string
          status: string
          student_code: string
          student_id: string
          student_name: string
          token_date: string
          token_type: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          failure_reason?: string | null
          id?: string
          restaurant_id: string
          source?: string
          status: string
          student_code: string
          student_id: string
          student_name: string
          token_date: string
          token_type: string
        }
        Update: {
          amount?: number
          created_at?: string
          failure_reason?: string | null
          id?: string
          restaurant_id?: string
          source?: string
          status?: string
          student_code?: string
          student_id?: string
          student_name?: string
          token_date?: string
          token_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "redemptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "redemptions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "redemptions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "redemptions_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_details: {
        Row: {
          email: string
          owner_name: string
          phone: string | null
          plan: string | null
          restaurant_id: string
          seating_capacity: number | null
          subscription_status: string
          trial_ends_at: string | null
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          owner_name: string
          phone?: string | null
          plan?: string | null
          restaurant_id: string
          seating_capacity?: number | null
          subscription_status?: string
          trial_ends_at?: string | null
          vat_number?: string | null
        }
        Update: {
          email?: string
          owner_name?: string
          phone?: string | null
          plan?: string | null
          restaurant_id?: string
          seating_capacity?: number | null
          subscription_status?: string
          trial_ends_at?: string | null
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "restaurant_details_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "restaurant_details_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "restaurant_details_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: true
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurants: {
        Row: {
          address: string
          city: string
          created_at: string
          cuisine: string
          id: string
          name: string
          owner_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          address: string
          city: string
          created_at?: string
          cuisine: string
          id?: string
          name: string
          owner_id: string
          status?: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string
          cuisine?: string
          id?: string
          name?: string
          owner_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "restaurants_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      students: {
        Row: {
          course: string
          created_at: string
          date_of_birth: string | null
          email: string
          first_name: string
          full_name: string
          id: string
          last_name: string
          phone: string | null
          status: string
          student_code: string
          university: string
          year_of_study: string | null
        }
        ComputedFields: never
        Insert: {
          course: string
          created_at?: string
          date_of_birth?: string | null
          email: string
          first_name: string
          full_name: string
          id: string
          last_name: string
          phone?: string | null
          status?: string
          student_code: string
          university: string
          year_of_study?: string | null
        }
        Update: {
          course?: string
          created_at?: string
          date_of_birth?: string | null
          email?: string
          first_name?: string
          full_name?: string
          id?: string
          last_name?: string
          phone?: string | null
          status?: string
          student_code?: string
          university?: string
          year_of_study?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "students_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          created_at: string
          current_period_end: string | null
          environment: string
          id: string
          paddle_customer_id: string
          paddle_subscription_id: string
          plan: string
          price_id: string
          product_id: string
          restaurant_id: string
          source_updated_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment: string
          id?: string
          paddle_customer_id: string
          paddle_subscription_id: string
          plan: string
          price_id: string
          product_id: string
          restaurant_id: string
          source_updated_at: string
          status: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean
          created_at?: string
          current_period_end?: string | null
          environment?: string
          id?: string
          paddle_customer_id?: string
          paddle_subscription_id?: string
          plan?: string
          price_id?: string
          product_id?: string
          restaurant_id?: string
          source_updated_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "subscriptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "subscriptions_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      welfare_requests: {
        Row: {
          amount: number
          code: string | null
          code_sent_at: string | null
          created_at: string
          failure_reason: string | null
          id: string
          restaurant_id: string
          status: string
          student_code: string
          student_id: string
          student_name: string
          token_date: string
          token_type: string
          university: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          code?: string | null
          code_sent_at?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          restaurant_id: string
          status?: string
          student_code: string
          student_id: string
          student_name: string
          token_date: string
          token_type: string
          university: string
        }
        Update: {
          amount?: number
          code?: string | null
          code_sent_at?: string | null
          created_at?: string
          failure_reason?: string | null
          id?: string
          restaurant_id?: string
          status?: string
          student_code?: string
          student_id?: string
          student_name?: string
          token_date?: string
          token_type?: string
          university?: string
        }
        Relationships: [
          {
            foreignKeyName: "welfare_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "welfare_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "welfare_requests_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "welfare_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "welfare_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "welfare_requests_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      admin_restaurant_stats: {
        Row: {
          restaurant_id: string | null
          total_revenue: number | null
          total_students: number | null
        }
        ComputedFields: never
        Insert: {
          restaurant_id?: string | null
          total_revenue?: never
          total_students?: never
        }
        Update: {
          restaurant_id?: string | null
          total_revenue?: never
          total_students?: never
        }
        Relationships: []
      }
      admin_student_stats: {
        Row: {
          current_restaurants: string | null
          student_id: string | null
          total_spent: number | null
        }
        ComputedFields: never
        Insert: {
          current_restaurants?: never
          student_id?: string | null
          total_spent?: never
        }
        Update: {
          current_restaurants?: never
          student_id?: string | null
          total_spent?: never
        }
        Relationships: [
          {
            foreignKeyName: "students_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      balances: {
        Row: {
          balance: number | null
          restaurant_id: string | null
          student_id: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "admin_restaurant_stats"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurant_summary"
            referencedColumns: ["restaurant_id"]
          },
          {
            foreignKeyName: "ledger_restaurant_id_fkey"
            columns: ["restaurant_id"]
            isOneToOne: false
            referencedRelation: "restaurants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "admin_student_stats"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "restaurant_students"
            referencedColumns: ["student_id"]
          },
          {
            foreignKeyName: "ledger_student_id_fkey"
            columns: ["student_id"]
            isOneToOne: false
            referencedRelation: "students"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_summary: {
        Row: {
          active_coupons: number | null
          active_restaurants: number | null
          active_students: number | null
          failed_redemptions: number | null
          order_revenue: number | null
          pending_restaurants: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      restaurant_students: {
        Row: {
          balance: number | null
          card_active: boolean | null
          course: string | null
          deposited_at: string | null
          email: string | null
          full_name: string | null
          last_visit: string | null
          pending_swap: boolean | null
          restaurant_id: string | null
          student_code: string | null
          student_id: string | null
          tokens_redeemed: number | null
          total_orders: number | null
          total_spent: number | null
          university: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "students_id_fkey"
            columns: ["student_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      restaurant_summary: {
        Row: {
          active_orders: number | null
          cards_held: number | null
          credit_held: number | null
          failed_today: number | null
          pending_cards: number | null
          restaurant_id: string | null
          tokens_today: number | null
        }
        ComputedFields: never
        Insert: {
          active_orders?: never
          cards_held?: never
          credit_held?: never
          failed_today?: never
          pending_cards?: never
          restaurant_id?: string | null
          tokens_today?: never
        }
        Update: {
          active_orders?: never
          cards_held?: never
          credit_held?: never
          failed_today?: never
          pending_cards?: never
          restaurant_id?: string | null
          tokens_today?: never
        }
        Relationships: []
      }
    }
    Functions: {
      _balance: {
        Args: { p_restaurant: string; p_student: string }
        Returns: number
      }
      _coupon_for: {
        Args: { p_code: string; p_restaurant: string }
        Returns: {
          applicable_to: string
          code: string
          created_at: string
          description: string
          discount_percent: number
          id: string
          max_usage: number | null
          new_only: boolean
          restaurant_ids: string[]
          status: string
          usage_count: number
          valid_from: string | null
          valid_until: string | null
        }
        SetofOptions: {
          from: "*"
          to: "coupons"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _lock: { Args: { p_id: string }; Returns: undefined }
      _open_restaurant: {
        Args: { p_id: string }
        Returns: {
          address: string
          city: string
          created_at: string
          cuisine: string
          id: string
          name: string
          owner_id: string
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "restaurants"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _paid_restaurant_id: { Args: Record<PropertyKey, never>; Returns: string }
      _restaurant_id: { Args: Record<PropertyKey, never>; Returns: string }
      _student: {
        Args: Record<PropertyKey, never>
        Returns: {
          course: string
          created_at: string
          date_of_birth: string | null
          email: string
          first_name: string
          full_name: string
          id: string
          last_name: string
          phone: string | null
          status: string
          student_code: string
          university: string
          year_of_study: string | null
        }
        SetofOptions: {
          from: "*"
          to: "students"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      _transfer: {
        Args: {
          p_amount: number
          p_from: string
          p_restaurant: string
          p_to: string
        }
        Returns: undefined
      }
      advance_order: { Args: { p_id: string }; Returns: string }
      app_now: { Args: Record<PropertyKey, never>; Returns: string }
      apply_paid_subscription: {
        Args: { p_data: Json; p_intent: string }
        Returns: undefined
      }
      begin_paid_checkout: {
        Args: { p_coupon?: string; p_environment: string; p_plan: string }
        Returns: {
          coupon_id: string | null
          created_at: string
          discount_percent: number
          environment: string
          id: string
          plan: string
          restaurant_id: string
          transaction_id: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "billing_intents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      can_manage_restaurant: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      cancel_order: { Args: { p_id: string }; Returns: undefined }
      cancel_order_invite: { Args: { p_id: string }; Returns: undefined }
      cancel_welfare_request: { Args: { p_id: string }; Returns: undefined }
      check_coupon: { Args: { p_code: string }; Returns: number }
      create_gift_request: {
        Args: { p_amount: number; p_payer: string; p_restaurant: string }
        Returns: string
      }
      create_order_invite: {
        Args: {
          p_amount?: number
          p_kind: string
          p_recipient: string
          p_restaurant: string
        }
        Returns: string
      }
      create_welfare_request: {
        Args: { p_restaurant: string }
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      log_redemption: {
        Args: {
          p_amount: number
          p_id: string
          p_reason?: string
          p_student: string
          p_success: boolean
          p_type: string
        }
        Returns: string
      }
      meal_window: { Args: Record<PropertyKey, never>; Returns: string }
      my_restaurant_id: { Args: Record<PropertyKey, never>; Returns: string }
      my_student_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      place_order: {
        Args: {
          p_buddy?: string
          p_items: Json
          p_restaurant: string
          p_split?: string[]
          p_tip?: number
        }
        Returns: Json
      }
      request_card: {
        Args: { p_from?: string; p_restaurant: string }
        Returns: string
      }
      resolve_welfare_request: {
        Args: { p_id: string; p_reason?: string; p_success: boolean }
        Returns: undefined
      }
      respond_card_request: {
        Args: { p_accept: boolean; p_id: string }
        Returns: undefined
      }
      respond_gift_request: {
        Args: { p_accept: boolean; p_id: string }
        Returns: undefined
      }
      respond_order_invite: {
        Args: { p_accept: boolean; p_id: string }
        Returns: undefined
      }
      respond_welfare_request: {
        Args: { p_approve: boolean; p_id: string }
        Returns: undefined
      }
      restaurant_has_access: { Args: { p_id: string }; Returns: boolean }
      rome_today: { Args: Record<PropertyKey, never>; Returns: string }
      search_students: {
        Args: { p_query: string }
        Returns: {
          full_name: string
          id: string
          student_code: string
          university: string
        }[]
      }
      send_gift: {
        Args: { p_amount: number; p_recipient: string; p_restaurant: string }
        Returns: undefined
      }
      send_welfare_code: {
        Args: { p_code: string; p_id: string }
        Returns: undefined
      }
      subscribe: { Args: { p_coupon?: string; p_plan: string }; Returns: Json }
    }
    Enums: {
      app_role: "student" | "restaurant" | "admin"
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
      app_role: ["student", "restaurant", "admin"],
    },
  },
} as const
