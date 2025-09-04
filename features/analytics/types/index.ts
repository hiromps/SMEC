export interface StudyStats {
  totalQuestions: number
  correctAnswers: number
  accuracyRate: number
  studyStreak: number
  studyTimeToday: number
  studyTimeWeek: number
  studyTimeTotal: number
  questionsToday: number
  dailyLimit: number
}

export interface CategoryStats {
  category: string
  totalQuestions: number
  correctAnswers: number
  accuracyRate: number
  averageTime: number
  lastStudied: string
  difficulty: 'weak' | 'medium' | 'strong'
}

export interface StudySession {
  id: string
  userId: string
  startedAt: string
  endedAt?: string
  questionsAnswered: number
  correctAnswers: number
  category: string
  mode: 'practice' | 'exam' | 'review'
  deviceType?: string
}

export interface ProgressPoint {
  date: string
  questionsAnswered: number
  correctAnswers: number
  accuracyRate: number
  studyTime: number
}

export interface WeakPoint {
  category: string
  subCategory?: string
  severity: 'high' | 'medium' | 'low'
  accuracyRate: number
  recommendedFocus: number // 分
  lastStudied?: string
  improvementSuggestion: string
}

export interface LearningStreak {
  currentStreak: number
  longestStreak: number
  streakHistory: Array<{
    date: string
    studyTime: number
    questionsAnswered: number
  }>
}