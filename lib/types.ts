export interface Level {
  id: string
  name: string
  display_order: number
  time_limit_minutes: number
  created_at: string
}

export interface Profile {
  id: string
  email: string
  name: string
  role: "super_admin" | "teacher"
  assigned_level_id: string | null
  created_at: string
  updated_at: string
  level?: Level
}

export interface Question {
  id: string
  level_id: string
  question: string
  option_a: string
  option_b: string
  option_c: string
  option_d: string
  correct_option: "a" | "b" | "c" | "d"
  created_at: string
  updated_at: string
}

export interface Result {
  id: string
  student_name: string
  student_surname: string
  student_phone: string | null
  level_id: string
  score: number
  total_questions: number
  percentage: number
  recommended_level: string | null
  time_taken_seconds: number | null
  created_at: string
  level?: Level
}

export interface StudentInfo {
  firstName: string
  lastName: string
  phone?: string
}

export interface TestAnswer {
  questionId: string
  selectedOption: "a" | "b" | "c" | "d" | null
}

export type Language = "en" | "uz"

export interface Translations {
  [key: string]: {
    en: string
    uz: string
  }
}
