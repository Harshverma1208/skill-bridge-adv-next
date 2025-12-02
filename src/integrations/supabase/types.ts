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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      companies: {
        Row: {
          benefits: string[] | null
          created_at: string
          description: string | null
          id: string
          industry: string
          location: string | null
          logo_url: string | null
          name: string
          size_range: string | null
          tech_stack: string[] | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          benefits?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          industry: string
          location?: string | null
          logo_url?: string | null
          name: string
          size_range?: string | null
          tech_stack?: string[] | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          benefits?: string[] | null
          created_at?: string
          description?: string | null
          id?: string
          industry?: string
          location?: string | null
          logo_url?: string | null
          name?: string
          size_range?: string | null
          tech_stack?: string[] | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      courses: {
        Row: {
          category: string
          created_at: string
          difficulty: string
          duration_hours: number | null
          id: string
          is_free: boolean | null
          provider: string
          rating: number | null
          skills_covered: string[] | null
          title: string
          updated_at: string
          url: string
        }
        Insert: {
          category: string
          created_at?: string
          difficulty: string
          duration_hours?: number | null
          id?: string
          is_free?: boolean | null
          provider: string
          rating?: number | null
          skills_covered?: string[] | null
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          category?: string
          created_at?: string
          difficulty?: string
          duration_hours?: number | null
          id?: string
          is_free?: boolean | null
          provider?: string
          rating?: number | null
          skills_covered?: string[] | null
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      hr_profiles: {
        Row: {
          company: string
          created_at: string
          email: string | null
          id: string
          linkedin_url: string | null
          location: string | null
          name: string
          specialization: string
          years_experience: number | null
        }
        Insert: {
          company: string
          created_at?: string
          email?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          name: string
          specialization: string
          years_experience?: number | null
        }
        Update: {
          company?: string
          created_at?: string
          email?: string | null
          id?: string
          linkedin_url?: string | null
          location?: string | null
          name?: string
          specialization?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      job_trends_cache: {
        Row: {
          average_salary: number | null
          created_at: string
          domain: string
          growth_percentage: number | null
          id: string
          job_count: number | null
          last_updated: string
          location: string | null
          role_category: string
          top_skills: Json | null
        }
        Insert: {
          average_salary?: number | null
          created_at?: string
          domain: string
          growth_percentage?: number | null
          id?: string
          job_count?: number | null
          last_updated?: string
          location?: string | null
          role_category: string
          top_skills?: Json | null
        }
        Update: {
          average_salary?: number | null
          created_at?: string
          domain?: string
          growth_percentage?: number | null
          id?: string
          job_count?: number | null
          last_updated?: string
          location?: string | null
          role_category?: string
          top_skills?: Json | null
        }
        Relationships: []
      }
      news: {
        Row: {
          category: string
          content: string | null
          created_at: string
          id: string
          published_at: string
          source: string
          title: string
          url: string
        }
        Insert: {
          category: string
          content?: string | null
          created_at?: string
          id?: string
          published_at: string
          source: string
          title: string
          url: string
        }
        Update: {
          category?: string
          content?: string | null
          created_at?: string
          id?: string
          published_at?: string
          source?: string
          title?: string
          url?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string | null
          experience_level: string | null
          full_name: string | null
          id: string
          target_industry: string | null
          target_role: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id?: string
          target_industry?: string | null
          target_role?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string | null
          experience_level?: string | null
          full_name?: string | null
          id?: string
          target_industry?: string | null
          target_role?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      roadmaps: {
        Row: {
          created_at: string
          estimated_duration_months: number | null
          id: string
          progress: number | null
          steps: Json
          target_role: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          estimated_duration_months?: number | null
          id?: string
          progress?: number | null
          steps?: Json
          target_role: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          estimated_duration_months?: number | null
          id?: string
          progress?: number | null
          steps?: Json
          target_role?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      skill_analyses: {
        Row: {
          analysis_score: number | null
          created_at: string
          current_skills: Json
          id: string
          recommendations: string | null
          skill_gaps: Json
          target_industry: string
          target_role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          analysis_score?: number | null
          created_at?: string
          current_skills?: Json
          id?: string
          recommendations?: string | null
          skill_gaps?: Json
          target_industry: string
          target_role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          analysis_score?: number | null
          created_at?: string
          current_skills?: Json
          id?: string
          recommendations?: string | null
          skill_gaps?: Json
          target_industry?: string
          target_role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      skills: {
        Row: {
          category: string
          created_at: string
          demand_score: number
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          demand_score?: number
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          demand_score?: number
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_courses: {
        Row: {
          completed_at: string | null
          course_id: string
          created_at: string
          id: string
          progress_percentage: number | null
          started_at: string | null
          status: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          course_id: string
          created_at?: string
          id?: string
          progress_percentage?: number | null
          started_at?: string | null
          status?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          course_id?: string
          created_at?: string
          id?: string
          progress_percentage?: number | null
          started_at?: string | null
          status?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_courses_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_news_bookmarks: {
        Row: {
          bookmarked_at: string
          id: string
          news_id: string
          user_id: string
        }
        Insert: {
          bookmarked_at?: string
          id?: string
          news_id: string
          user_id: string
        }
        Update: {
          bookmarked_at?: string
          id?: string
          news_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_news_bookmarks_news_id_fkey"
            columns: ["news_id"]
            isOneToOne: false
            referencedRelation: "news"
            referencedColumns: ["id"]
          },
        ]
      }
      user_resume_analysis: {
        Row: {
          analysis_date: string
          ats_score: number | null
          created_at: string
          experience_summary: string | null
          extracted_skills: Json | null
          id: string
          improvement_areas: Json | null
          missing_skills: Json | null
          recommendations: Json | null
          resume_file_path: string | null
          soft_skills: Json | null
          technical_skills: Json | null
          user_id: string
        }
        Insert: {
          analysis_date?: string
          ats_score?: number | null
          created_at?: string
          experience_summary?: string | null
          extracted_skills?: Json | null
          id?: string
          improvement_areas?: Json | null
          missing_skills?: Json | null
          recommendations?: Json | null
          resume_file_path?: string | null
          soft_skills?: Json | null
          technical_skills?: Json | null
          user_id: string
        }
        Update: {
          analysis_date?: string
          ats_score?: number | null
          created_at?: string
          experience_summary?: string | null
          extracted_skills?: Json | null
          id?: string
          improvement_areas?: Json | null
          missing_skills?: Json | null
          recommendations?: Json | null
          resume_file_path?: string | null
          soft_skills?: Json | null
          technical_skills?: Json | null
          user_id?: string
        }
        Relationships: []
      }
      user_skills: {
        Row: {
          created_at: string
          id: string
          proficiency_level: number | null
          skill_category: string
          skill_name: string
          updated_at: string
          user_id: string
          verified: boolean | null
        }
        Insert: {
          created_at?: string
          id?: string
          proficiency_level?: number | null
          skill_category: string
          skill_name: string
          updated_at?: string
          user_id: string
          verified?: boolean | null
        }
        Update: {
          created_at?: string
          id?: string
          proficiency_level?: number | null
          skill_category?: string
          skill_name?: string
          updated_at?: string
          user_id?: string
          verified?: boolean | null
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
