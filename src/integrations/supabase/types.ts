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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      anomalies: {
        Row: {
          created_at: string
          description: string
          detected_at: string
          id: string
          project_id: string
          resolved_at: string | null
          resolved_by: string | null
          severity: Database["public"]["Enums"]["anomaly_severity"]
          status: string
          type: Database["public"]["Enums"]["anomaly_type"]
        }
        Insert: {
          created_at?: string
          description: string
          detected_at?: string
          id?: string
          project_id: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: Database["public"]["Enums"]["anomaly_severity"]
          status?: string
          type: Database["public"]["Enums"]["anomaly_type"]
        }
        Update: {
          created_at?: string
          description?: string
          detected_at?: string
          id?: string
          project_id?: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: Database["public"]["Enums"]["anomaly_severity"]
          status?: string
          type?: Database["public"]["Enums"]["anomaly_type"]
        }
        Relationships: [
          {
            foreignKeyName: "anomalies_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      districts: {
        Row: {
          code: string | null
          created_at: string
          id: string
          name: string
        }
        Insert: {
          code?: string | null
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          code?: string | null
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      expenditures: {
        Row: {
          amount: number
          created_at: string
          date: string
          description: string | null
          entered_by: string
          id: string
          payment_ref_no: string | null
          project_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          date?: string
          description?: string | null
          entered_by: string
          id?: string
          payment_ref_no?: string | null
          project_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          date?: string
          description?: string | null
          entered_by?: string
          id?: string
          payment_ref_no?: string | null
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenditures_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      facilities: {
        Row: {
          address: string | null
          created_at: string
          district_id: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
          type: Database["public"]["Enums"]["facility_type"]
        }
        Insert: {
          address?: string | null
          created_at?: string
          district_id: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
          type: Database["public"]["Enums"]["facility_type"]
        }
        Update: {
          address?: string | null
          created_at?: string
          district_id?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
          type?: Database["public"]["Enums"]["facility_type"]
        }
        Relationships: [
          {
            foreignKeyName: "facilities_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      fund_allocations: {
        Row: {
          allocation_date: string
          amount_allocated: number
          created_at: string
          financial_year: string
          id: string
          project_id: string
          sanction_order_no: string | null
        }
        Insert: {
          allocation_date?: string
          amount_allocated: number
          created_at?: string
          financial_year: string
          id?: string
          project_id: string
          sanction_order_no?: string | null
        }
        Update: {
          allocation_date?: string
          amount_allocated?: number
          created_at?: string
          financial_year?: string
          id?: string
          project_id?: string
          sanction_order_no?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fund_allocations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      media_files: {
        Row: {
          captured_at: string
          created_at: string
          file_type: string
          file_url: string
          id: string
          latitude: number | null
          longitude: number | null
          milestone_update_id: string
        }
        Insert: {
          captured_at?: string
          created_at?: string
          file_type: string
          file_url: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          milestone_update_id: string
        }
        Update: {
          captured_at?: string
          created_at?: string
          file_type?: string
          file_url?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          milestone_update_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_files_milestone_update_id_fkey"
            columns: ["milestone_update_id"]
            isOneToOne: false
            referencedRelation: "milestone_updates"
            referencedColumns: ["id"]
          },
        ]
      }
      milestone_updates: {
        Row: {
          auditor_id: string
          created_at: string
          id: string
          milestone_id: string
          physical_progress_pct: number
          remarks: string | null
          status: Database["public"]["Enums"]["milestone_status"]
        }
        Insert: {
          auditor_id: string
          created_at?: string
          id?: string
          milestone_id: string
          physical_progress_pct?: number
          remarks?: string | null
          status: Database["public"]["Enums"]["milestone_status"]
        }
        Update: {
          auditor_id?: string
          created_at?: string
          id?: string
          milestone_id?: string
          physical_progress_pct?: number
          remarks?: string | null
          status?: Database["public"]["Enums"]["milestone_status"]
        }
        Relationships: [
          {
            foreignKeyName: "milestone_updates_milestone_id_fkey"
            columns: ["milestone_id"]
            isOneToOne: false
            referencedRelation: "milestones"
            referencedColumns: ["id"]
          },
        ]
      }
      milestones: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          project_id: string
          status: Database["public"]["Enums"]["milestone_status"]
          target_date: string
          weightage: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          project_id: string
          status?: Database["public"]["Enums"]["milestone_status"]
          target_date: string
          weightage?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          project_id?: string
          status?: Database["public"]["Enums"]["milestone_status"]
          target_date?: string
          weightage?: number
        }
        Relationships: [
          {
            foreignKeyName: "milestones_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          district_id: string | null
          email: string
          id: string
          name: string
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          district_id?: string | null
          email: string
          id: string
          name: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          district_id?: string | null
          email?: string
          id?: string
          name?: string
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string
          description: string | null
          district_id: string
          end_date: string | null
          facility_id: string | null
          id: string
          name: string
          scheme_id: string
          start_date: string
          status: Database["public"]["Enums"]["project_status"]
          total_grant_amount: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          district_id: string
          end_date?: string | null
          facility_id?: string | null
          id?: string
          name: string
          scheme_id: string
          start_date: string
          status?: Database["public"]["Enums"]["project_status"]
          total_grant_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          district_id?: string
          end_date?: string | null
          facility_id?: string | null
          id?: string
          name?: string
          scheme_id?: string
          start_date?: string
          status?: Database["public"]["Enums"]["project_status"]
          total_grant_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_facility_id_fkey"
            columns: ["facility_id"]
            isOneToOne: false
            referencedRelation: "facilities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "projects_scheme_id_fkey"
            columns: ["scheme_id"]
            isOneToOne: false
            referencedRelation: "schemes"
            referencedColumns: ["id"]
          },
        ]
      }
      schemes: {
        Row: {
          created_at: string
          description: string | null
          financial_year: string | null
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          financial_year?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          description?: string | null
          financial_year?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { user_id: string }
        Returns: Database["public"]["Enums"]["user_role"]
      }
    }
    Enums: {
      anomaly_severity: "low" | "medium" | "high" | "critical"
      anomaly_type:
        | "fund_mismatch"
        | "delayed_update"
        | "progress_mismatch"
        | "missing_evidence"
      facility_type: "PHC" | "CHC" | "SDH" | "DH" | "Medical_College"
      milestone_status: "pending" | "in_progress" | "completed" | "delayed"
      project_status:
        | "planned"
        | "ongoing"
        | "completed"
        | "delayed"
        | "suspended"
      user_role: "admin" | "auditor" | "viewer"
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
      anomaly_severity: ["low", "medium", "high", "critical"],
      anomaly_type: [
        "fund_mismatch",
        "delayed_update",
        "progress_mismatch",
        "missing_evidence",
      ],
      facility_type: ["PHC", "CHC", "SDH", "DH", "Medical_College"],
      milestone_status: ["pending", "in_progress", "completed", "delayed"],
      project_status: [
        "planned",
        "ongoing",
        "completed",
        "delayed",
        "suspended",
      ],
      user_role: ["admin", "auditor", "viewer"],
    },
  },
} as const
