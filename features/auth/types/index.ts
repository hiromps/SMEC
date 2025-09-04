import { User } from '@supabase/supabase-js'

export interface SignUpData {
  email: string
  password: string
  fullName: string
}

export interface SignInData {
  email: string
  password: string
}

export interface AuthUser extends User {
  // 追加のユーザープロパティがあれば定義
}

export interface Profile {
  id: string
  full_name?: string
  avatar_url?: string
  exam_date?: string
  target_score?: number
  study_hours_per_day?: number
  onboarding_completed?: boolean
  created_at?: string
  updated_at?: string
}