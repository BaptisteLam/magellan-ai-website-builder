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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      anonymous_chat_log: {
        Row: {
          created_at: string | null
          id: string
          ip_address: string
          vibesdk_session_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          ip_address: string
          vibesdk_session_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          ip_address?: string
          vibesdk_session_id?: string
        }
        Relationships: []
      }
      billing: {
        Row: {
          billing_cycle_end: string
          billing_cycle_start: string
          created_at: string
          id: string
          messages_limit: number
          messages_used_this_month: number
          plan: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          total_cost_usd: number | null
          total_tokens_used: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_cycle_end?: string
          billing_cycle_start?: string
          created_at?: string
          id?: string
          messages_limit?: number
          messages_used_this_month?: number
          plan?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          total_cost_usd?: number | null
          total_tokens_used?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_cycle_end?: string
          billing_cycle_start?: string
          created_at?: string
          id?: string
          messages_limit?: number
          messages_used_this_month?: number
          plan?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          total_cost_usd?: number | null
          total_tokens_used?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      build_sessions: {
        Row: {
          business_sector: string | null
          cloudflare_deployment_url: string | null
          cloudflare_project_name: string | null
          created_at: string
          github_repo_name: string | null
          github_repo_url: string | null
          id: string
          initial_modules_config: Json | null
          messages: Json | null
          netlify_deployment_url: string | null
          netlify_site_id: string | null
          project_files: Json | null
          project_icon: string | null
          project_type: string | null
          public_url: string | null
          seo_descriptions: Json | null
          thumbnail_url: string | null
          title: string | null
          updated_at: string
          user_id: string
          vibesdk_session_id: string | null
          web_analytics_site_token: string | null
          website_id: string | null
        }
        Insert: {
          business_sector?: string | null
          cloudflare_deployment_url?: string | null
          cloudflare_project_name?: string | null
          created_at?: string
          github_repo_name?: string | null
          github_repo_url?: string | null
          id?: string
          initial_modules_config?: Json | null
          messages?: Json | null
          netlify_deployment_url?: string | null
          netlify_site_id?: string | null
          project_files?: Json | null
          project_icon?: string | null
          project_type?: string | null
          public_url?: string | null
          seo_descriptions?: Json | null
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
          user_id: string
          vibesdk_session_id?: string | null
          web_analytics_site_token?: string | null
          website_id?: string | null
        }
        Update: {
          business_sector?: string | null
          cloudflare_deployment_url?: string | null
          cloudflare_project_name?: string | null
          created_at?: string
          github_repo_name?: string | null
          github_repo_url?: string | null
          id?: string
          initial_modules_config?: Json | null
          messages?: Json | null
          netlify_deployment_url?: string | null
          netlify_site_id?: string | null
          project_files?: Json | null
          project_icon?: string | null
          project_type?: string | null
          public_url?: string | null
          seo_descriptions?: Json | null
          thumbnail_url?: string | null
          title?: string | null
          updated_at?: string
          user_id?: string
          vibesdk_session_id?: string | null
          web_analytics_site_token?: string | null
          website_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "build_sessions_website_id_fkey"
            columns: ["website_id"]
            isOneToOne: false
            referencedRelation: "websites"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          metadata: Json | null
          role: string
          session_id: string
          token_count: number | null
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role: string
          session_id: string
          token_count?: number | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          session_id?: string
          token_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          company: string | null
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          project_type: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          project_type?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          project_type?: string | null
        }
        Relationships: []
      }
      crm_modules: {
        Row: {
          config: Json | null
          created_at: string | null
          display_order: number
          icon: string
          id: string
          is_active: boolean | null
          module_type: string
          name: string
          project_id: string
          updated_at: string | null
        }
        Insert: {
          config?: Json | null
          created_at?: string | null
          display_order?: number
          icon: string
          id?: string
          is_active?: boolean | null
          module_type: string
          name: string
          project_id: string
          updated_at?: string | null
        }
        Update: {
          config?: Json | null
          created_at?: string | null
          display_order?: number
          icon?: string
          id?: string
          is_active?: boolean | null
          module_type?: string
          name?: string
          project_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_modules_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_widgets: {
        Row: {
          code_version: number | null
          config: Json
          created_at: string | null
          data_sources: Json | null
          display_order: number | null
          generated_code: string | null
          generation_prompt: string | null
          generation_timestamp: string | null
          id: string
          is_code_generated: boolean | null
          is_visible: boolean | null
          layout: Json
          module_id: string
          title: string
          updated_at: string | null
          widget_type: string
        }
        Insert: {
          code_version?: number | null
          config?: Json
          created_at?: string | null
          data_sources?: Json | null
          display_order?: number | null
          generated_code?: string | null
          generation_prompt?: string | null
          generation_timestamp?: string | null
          id?: string
          is_code_generated?: boolean | null
          is_visible?: boolean | null
          layout?: Json
          module_id: string
          title: string
          updated_at?: string | null
          widget_type: string
        }
        Update: {
          code_version?: number | null
          config?: Json
          created_at?: string | null
          data_sources?: Json | null
          display_order?: number | null
          generated_code?: string | null
          generation_prompt?: string | null
          generation_timestamp?: string | null
          id?: string
          is_code_generated?: boolean | null
          is_visible?: boolean | null
          layout?: Json
          module_id?: string
          title?: string
          updated_at?: string | null
          widget_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_widgets_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "crm_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_domains: {
        Row: {
          cloudflare_project_name: string
          created_at: string | null
          dns_verified: boolean | null
          domain: string
          id: string
          last_checked_at: string | null
          method: string
          provider_name: string | null
          session_id: string | null
          status: string
          user_id: string | null
          verified_at: string | null
        }
        Insert: {
          cloudflare_project_name: string
          created_at?: string | null
          dns_verified?: boolean | null
          domain: string
          id?: string
          last_checked_at?: string | null
          method: string
          provider_name?: string | null
          session_id?: string | null
          status?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Update: {
          cloudflare_project_name?: string
          created_at?: string | null
          dns_verified?: boolean | null
          domain?: string
          id?: string
          last_checked_at?: string | null
          method?: string
          provider_name?: string | null
          session_id?: string | null
          status?: string
          user_id?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_domains_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_objects: {
        Row: {
          created_at: string | null
          created_by: string | null
          data: Json
          id: string
          metadata: Json | null
          object_type: string
          project_id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          data?: Json
          id?: string
          metadata?: Json | null
          object_type: string
          project_id: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          data?: Json
          id?: string
          metadata?: Json | null
          object_type?: string
          project_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custom_objects_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custom_objects_project_id_object_type_fkey"
            columns: ["project_id", "object_type"]
            isOneToOne: false
            referencedRelation: "object_definitions"
            referencedColumns: ["project_id", "name"]
          },
        ]
      }
      generations: {
        Row: {
          code: string | null
          cost_usd: number | null
          created_at: string
          demo_url: string | null
          deployed_url: string | null
          id: string
          input_tokens: number | null
          output_tokens: number | null
          preview_url: string | null
          prompt: string
          session_id: string | null
          status: string
          tokens_used: number | null
          updated_at: string
          user_id: string
          vibesdk_session_id: string | null
        }
        Insert: {
          code?: string | null
          cost_usd?: number | null
          created_at?: string
          demo_url?: string | null
          deployed_url?: string | null
          id?: string
          input_tokens?: number | null
          output_tokens?: number | null
          preview_url?: string | null
          prompt: string
          session_id?: string | null
          status?: string
          tokens_used?: number | null
          updated_at?: string
          user_id: string
          vibesdk_session_id?: string | null
        }
        Update: {
          code?: string | null
          cost_usd?: number | null
          created_at?: string
          demo_url?: string | null
          deployed_url?: string | null
          id?: string
          input_tokens?: number | null
          output_tokens?: number | null
          preview_url?: string | null
          prompt?: string
          session_id?: string | null
          status?: string
          tokens_used?: number | null
          updated_at?: string
          user_id?: string
          vibesdk_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "generations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      object_definitions: {
        Row: {
          color: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          display_order: number | null
          fields: Json
          generated_by_ai: boolean | null
          icon: string | null
          id: string
          is_system: boolean | null
          name: string
          plural_label: string
          project_id: string
          settings: Json | null
          singular_label: string
          updated_at: string | null
          view_config: Json | null
        }
        Insert: {
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          fields?: Json
          generated_by_ai?: boolean | null
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name: string
          plural_label: string
          project_id: string
          settings?: Json | null
          singular_label: string
          updated_at?: string | null
          view_config?: Json | null
        }
        Update: {
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          display_order?: number | null
          fields?: Json
          generated_by_ai?: boolean | null
          icon?: string | null
          id?: string
          is_system?: boolean | null
          name?: string
          plural_label?: string
          project_id?: string
          settings?: Json | null
          singular_label?: string
          updated_at?: string | null
          view_config?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "object_definitions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      object_relations: {
        Row: {
          created_at: string | null
          id: string
          metadata: Json | null
          project_id: string
          relation_type: string
          source_id: string
          source_type: string
          target_id: string
          target_type: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          project_id: string
          relation_type: string
          source_id: string
          source_type: string
          target_id: string
          target_type: string
        }
        Update: {
          created_at?: string | null
          id?: string
          metadata?: Json | null
          project_id?: string
          relation_type?: string
          source_id?: string
          source_type?: string
          target_id?: string
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "object_relations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "object_relations_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "custom_objects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "object_relations_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "custom_objects"
            referencedColumns: ["id"]
          },
        ]
      }
      object_views: {
        Row: {
          created_at: string | null
          created_by: string | null
          filters: Json | null
          id: string
          is_default: boolean | null
          is_system: boolean | null
          layout_config: Json | null
          name: string
          object_type: string
          project_id: string
          sort_config: Json | null
          updated_at: string | null
          view_type: string
          visible_fields: Json | null
        }
        Insert: {
          created_at?: string | null
          created_by?: string | null
          filters?: Json | null
          id?: string
          is_default?: boolean | null
          is_system?: boolean | null
          layout_config?: Json | null
          name: string
          object_type: string
          project_id: string
          sort_config?: Json | null
          updated_at?: string | null
          view_type?: string
          visible_fields?: Json | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          filters?: Json | null
          id?: string
          is_default?: boolean | null
          is_system?: boolean | null
          layout_config?: Json | null
          name?: string
          object_type?: string
          project_id?: string
          sort_config?: Json | null
          updated_at?: string | null
          view_type?: string
          visible_fields?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "object_views_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "object_views_project_id_object_type_fkey"
            columns: ["project_id", "object_type"]
            isOneToOne: false
            referencedRelation: "object_definitions"
            referencedColumns: ["project_id", "name"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          description: string | null
          display_name: string | null
          email: string
          id: string
          messages_used: number | null
          tokens_quota: number | null
          tokens_used: number | null
          updated_at: string | null
          username: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          description?: string | null
          display_name?: string | null
          email: string
          id: string
          messages_used?: number | null
          tokens_quota?: number | null
          tokens_used?: number | null
          updated_at?: string | null
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          description?: string | null
          display_name?: string | null
          email?: string
          id?: string
          messages_used?: number | null
          tokens_quota?: number | null
          tokens_used?: number | null
          updated_at?: string | null
          username?: string | null
        }
        Relationships: []
      }
      project_blog_posts: {
        Row: {
          content: string | null
          created_at: string | null
          featured_image: string | null
          id: string
          project_id: string
          published_at: string | null
          slug: string
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          featured_image?: string | null
          id?: string
          project_id: string
          published_at?: string | null
          slug: string
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          content?: string | null
          created_at?: string | null
          featured_image?: string | null
          id?: string
          project_id?: string
          published_at?: string | null
          slug?: string
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_blog_posts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_contacts: {
        Row: {
          created_at: string | null
          email: string
          id: string
          message: string | null
          name: string
          phone: string | null
          project_id: string
          status: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          message?: string | null
          name: string
          phone?: string | null
          project_id: string
          status?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string | null
          project_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_contacts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_domains: {
        Row: {
          created_at: string | null
          dns_records: Json | null
          domain_name: string
          id: string
          is_primary: boolean | null
          project_id: string
          status: string | null
          verified_at: string | null
        }
        Insert: {
          created_at?: string | null
          dns_records?: Json | null
          domain_name: string
          id?: string
          is_primary?: boolean | null
          project_id: string
          status?: string | null
          verified_at?: string | null
        }
        Update: {
          created_at?: string | null
          dns_records?: Json | null
          domain_name?: string
          id?: string
          is_primary?: boolean | null
          project_id?: string
          status?: string | null
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_domains_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_finance: {
        Row: {
          expense_tracking: Json | null
          id: string
          payment_methods: Json | null
          project_id: string
          revenue_stats: Json | null
          updated_at: string | null
        }
        Insert: {
          expense_tracking?: Json | null
          id?: string
          payment_methods?: Json | null
          project_id: string
          revenue_stats?: Json | null
          updated_at?: string | null
        }
        Update: {
          expense_tracking?: Json | null
          id?: string
          payment_methods?: Json | null
          project_id?: string
          revenue_stats?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_finance_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_invoices: {
        Row: {
          amount: number
          client_info: Json | null
          created_at: string | null
          currency: string | null
          due_date: string | null
          id: string
          invoice_number: string
          line_items: Json | null
          paid_at: string | null
          project_id: string
          status: string | null
        }
        Insert: {
          amount: number
          client_info?: Json | null
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id?: string
          invoice_number: string
          line_items?: Json | null
          paid_at?: string | null
          project_id: string
          status?: string | null
        }
        Update: {
          amount?: number
          client_info?: Json | null
          created_at?: string | null
          currency?: string | null
          due_date?: string | null
          id?: string
          invoice_number?: string
          line_items?: Json | null
          paid_at?: string | null
          project_id?: string
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_marketing: {
        Row: {
          campaigns: Json | null
          email_settings: Json | null
          id: string
          project_id: string
          social_links: Json | null
          updated_at: string | null
        }
        Insert: {
          campaigns?: Json | null
          email_settings?: Json | null
          id?: string
          project_id: string
          social_links?: Json | null
          updated_at?: string | null
        }
        Update: {
          campaigns?: Json | null
          email_settings?: Json | null
          id?: string
          project_id?: string
          social_links?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_marketing_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: true
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_memory: {
        Row: {
          architecture: Json | null
          created_at: string | null
          known_issues: Json[] | null
          recent_changes: Json[] | null
          session_id: string
          updated_at: string | null
          user_preferences: Json | null
        }
        Insert: {
          architecture?: Json | null
          created_at?: string | null
          known_issues?: Json[] | null
          recent_changes?: Json[] | null
          session_id: string
          updated_at?: string | null
          user_preferences?: Json | null
        }
        Update: {
          architecture?: Json | null
          created_at?: string | null
          known_issues?: Json[] | null
          recent_changes?: Json[] | null
          session_id?: string
          updated_at?: string | null
          user_preferences?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "project_memory_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: true
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      project_seo: {
        Row: {
          id: string
          keywords: Json | null
          meta_description: string | null
          meta_title: string | null
          page_path: string
          project_id: string
          updated_at: string | null
        }
        Insert: {
          id?: string
          keywords?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          page_path: string
          project_id: string
          updated_at?: string | null
        }
        Update: {
          id?: string
          keywords?: Json | null
          meta_description?: string | null
          meta_title?: string | null
          page_path?: string
          project_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_seo_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          ai_response: string | null
          created_at: string
          css: string | null
          html: string | null
          id: string
          js: string | null
          name: string
          project_url: string | null
          prompt: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_response?: string | null
          created_at?: string
          css?: string | null
          html?: string | null
          id?: string
          js?: string | null
          name: string
          project_url?: string | null
          prompt?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_response?: string | null
          created_at?: string
          css?: string | null
          html?: string | null
          id?: string
          js?: string | null
          name?: string
          project_url?: string | null
          prompt?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      published_projects: {
        Row: {
          build_session_id: string
          id: string
          last_updated: string | null
          published_at: string | null
          subdomain: string
          view_count: number | null
        }
        Insert: {
          build_session_id: string
          id?: string
          last_updated?: string | null
          published_at?: string | null
          subdomain: string
          view_count?: number | null
        }
        Update: {
          build_session_id?: string
          id?: string
          last_updated?: string | null
          published_at?: string | null
          subdomain?: string
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "published_projects_build_session_id_fkey"
            columns: ["build_session_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      websites: {
        Row: {
          build_session_id: string | null
          cloudflare_project_name: string | null
          cloudflare_url: string | null
          created_at: string | null
          ga_measurement_id: string | null
          ga_property_id: string | null
          html_content: string
          id: string
          netlify_site_id: string | null
          netlify_url: string | null
          status: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          build_session_id?: string | null
          cloudflare_project_name?: string | null
          cloudflare_url?: string | null
          created_at?: string | null
          ga_measurement_id?: string | null
          ga_property_id?: string | null
          html_content: string
          id?: string
          netlify_site_id?: string | null
          netlify_url?: string | null
          status?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          build_session_id?: string | null
          cloudflare_project_name?: string | null
          cloudflare_url?: string | null
          created_at?: string | null
          ga_measurement_id?: string | null
          ga_property_id?: string | null
          html_content?: string
          id?: string
          netlify_site_id?: string | null
          netlify_url?: string | null
          status?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "websites_build_session_id_fkey"
            columns: ["build_session_id"]
            isOneToOne: false
            referencedRelation: "build_sessions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "websites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      widget_data: {
        Row: {
          created_at: string | null
          data: Json
          id: string
          metadata: Json | null
          updated_at: string | null
          widget_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json
          id?: string
          metadata?: Json | null
          updated_at?: string | null
          widget_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json
          id?: string
          metadata?: Json | null
          updated_at?: string | null
          widget_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "widget_data_widget_id_fkey"
            columns: ["widget_id"]
            isOneToOne: false
            referencedRelation: "crm_widgets"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      usage_stats: {
        Row: {
          day: string | null
          total_chats: number | null
          unique_ips: number | null
        }
        Relationships: []
      }
    }
    Functions: {
      check_user_credits: {
        Args: { p_user_id: string }
        Returns: {
          can_send: boolean
          cycle_reset: string
          messages_limit: number
          messages_used: number
          plan: string
          remaining: number
        }[]
      }
      increment_code_version: { Args: { widget_uuid: string }; Returns: number }
      increment_messages_used: {
        Args: { p_user_id: string }
        Returns: {
          can_send: boolean
          messages_limit: number
          messages_used: number
          plan: string
        }[]
      }
      increment_view_count: {
        Args: { project_subdomain: string }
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
