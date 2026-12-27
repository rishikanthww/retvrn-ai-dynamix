export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          age: number | null
          current_spiral_stage: string | null
          goals: string | null
          bio: string | null
          location: string | null
          occupation: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          age?: number | null
          current_spiral_stage?: string | null
          goals?: string | null
          bio?: string | null
          location?: string | null
          occupation?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          age?: number | null
          current_spiral_stage?: string | null
          goals?: string | null
          bio?: string | null
          location?: string | null
          occupation?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      journal_entries: {
        Row: {
          id: number
          user_id: string
          content: string
          entry_type: string
          created_at: string
        }
        Insert: {
          id?: number
          user_id: string
          content: string
          entry_type?: string
          created_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          content?: string
          entry_type?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "emotional_analyses_journal_entry_id_fkey"
            columns: ["id"]
            isOneToOne: false
            referencedRelation: "emotional_analyses"
            referencedColumns: ["journal_entry_id"]
          }
        ]
      }
      emotional_analyses: {
        Row: {
          id: number
          journal_entry_id: number
          sentiment_score: number | null
          emotions: Json | null
          spiral_stage_assessment: string | null
          ai_insights: string | null
          created_at: string
        }
        Insert: {
          id?: number
          journal_entry_id: number
          sentiment_score?: number | null
          emotions?: Json | null
          spiral_stage_assessment?: string | null
          ai_insights?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          journal_entry_id?: number
          sentiment_score?: number | null
          emotions?: Json | null
          spiral_stage_assessment?: string | null
          ai_insights?: string | null
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "emotional_analyses_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
