import { createClient } from '@/lib/supabase/client'
import { 
  StudyStats, 
  CategoryStats, 
  ProgressPoint, 
  WeakPoint, 
  LearningStreak 
} from '../types'

export class AnalyticsService {
  private supabase = createClient()

  async getStudyStats(userId: string): Promise<StudyStats> {
    try {
      // 並行してデータを取得
      const [
        totalStats,
        todayStats,
        weekStats,
        streakData
      ] = await Promise.all([
        this.getTotalStats(userId),
        this.getTodayStats(userId),
        this.getWeekStats(userId),
        this.getStreakData(userId)
      ])

      return {
        totalQuestions: totalStats.totalQuestions,
        correctAnswers: totalStats.correctAnswers,
        accuracyRate: totalStats.accuracyRate,
        studyStreak: streakData.currentStreak,
        studyTimeToday: todayStats.studyTime,
        studyTimeWeek: weekStats.studyTime,
        studyTimeTotal: totalStats.studyTime,
        questionsToday: todayStats.questions,
        dailyLimit: 10 // フリープランの制限
      }
    } catch (error) {
      console.error('Error fetching study stats:', error)
      throw error
    }
  }

  private async getTotalStats(userId: string) {
    const { data, error } = await this.supabase
      .from('answer_history')
      .select('is_correct, time_spent')
      .eq('user_id', userId)

    if (error) throw error

    const totalQuestions = data?.length || 0
    const correctAnswers = data?.filter(item => item.is_correct).length || 0
    const accuracyRate = totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0
    const studyTime = data?.reduce((sum, item) => sum + (item.time_spent || 0), 0) || 0

    return {
      totalQuestions,
      correctAnswers,
      accuracyRate: Math.round(accuracyRate),
      studyTime: Math.round(studyTime / 60) // 分に変換
    }
  }

  private async getTodayStats(userId: string) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const { data, error } = await this.supabase
      .from('answer_history')
      .select('time_spent')
      .eq('user_id', userId)
      .gte('answered_at', today.toISOString())

    if (error) throw error

    const questions = data?.length || 0
    const studyTime = data?.reduce((sum, item) => sum + (item.time_spent || 0), 0) || 0

    return {
      questions,
      studyTime: Math.round(studyTime / 60) // 分に変換
    }
  }

  private async getWeekStats(userId: string) {
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)

    const { data, error } = await this.supabase
      .from('answer_history')
      .select('time_spent')
      .eq('user_id', userId)
      .gte('answered_at', weekAgo.toISOString())

    if (error) throw error

    const studyTime = data?.reduce((sum, item) => sum + (item.time_spent || 0), 0) || 0
    return {
      studyTime: Math.round(studyTime / 60) // 分に変換
    }
  }

  private async getStreakData(userId: string): Promise<{ currentStreak: number }> {
    // 簡略化: 実際の実装では連続学習日数を計算
    // ここではモックデータを返す
    return { currentStreak: 7 }
  }

  async getCategoryStats(userId: string): Promise<CategoryStats[]> {
    const { data, error } = await this.supabase
      .from('answer_history')
      .select(`
        is_correct,
        time_spent,
        answered_at,
        question_id
      `)
      .eq('user_id', userId)

    if (error) throw error

    // まずは簡単にカテゴリーをモックデータで返す
    // 実際の実装では question_id から questions テーブルを参照する
    const mockCategories = [
      '企業経営理論',
      '財務・会計', 
      '運営管理',
      '経営情報システム',
      '経営法務',
      '中小企業経営・政策'
    ]

    return mockCategories.map((category, index) => {
      const mockAccuracy = 60 + Math.random() * 30 // 60-90%
      return {
        category,
        totalQuestions: Math.floor(10 + Math.random() * 20),
        correctAnswers: Math.floor(6 + Math.random() * 15),
        accuracyRate: Math.round(mockAccuracy),
        averageTime: Math.floor(30 + Math.random() * 60),
        lastStudied: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        difficulty: mockAccuracy < 70 ? 'weak' : mockAccuracy < 80 ? 'medium' : 'strong'
      }
    })

    /* 本来の実装（コメントアウト）
    // カテゴリー別に集計
    const categoryMap = new Map<string, {
      total: number
      correct: number
      totalTime: number
      lastStudied: string
    }>()

    data?.forEach(item => {
      const category = 'サンプル' // item.questions?.category || 'その他'
      // 実装省略 - モックデータを使用
    })
    */
  }

  async getProgressHistory(userId: string, days: number = 30): Promise<ProgressPoint[]> {
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    const { data, error } = await this.supabase
      .from('answer_history')
      .select('is_correct, time_spent, answered_at')
      .eq('user_id', userId)
      .gte('answered_at', startDate.toISOString())
      .order('answered_at', { ascending: true })

    if (error) throw error

    // 日別に集計
    const dailyMap = new Map<string, {
      questions: number
      correct: number
      studyTime: number
    }>()

    data?.forEach(item => {
      const date = new Date(item.answered_at).toISOString().split('T')[0]
      const existing = dailyMap.get(date) || {
        questions: 0,
        correct: 0,
        studyTime: 0
      }

      dailyMap.set(date, {
        questions: existing.questions + 1,
        correct: existing.correct + (item.is_correct ? 1 : 0),
        studyTime: existing.studyTime + (item.time_spent || 0)
      })
    })

    return Array.from(dailyMap.entries()).map(([date, stats]) => ({
      date,
      questionsAnswered: stats.questions,
      correctAnswers: stats.correct,
      accuracyRate: Math.round((stats.correct / stats.questions) * 100),
      studyTime: Math.round(stats.studyTime / 60) // 分
    }))
  }

  async getWeakPoints(userId: string): Promise<WeakPoint[]> {
    const categoryStats = await this.getCategoryStats(userId)
    
    return categoryStats
      .filter(stat => stat.accuracyRate < 70)
      .map(stat => ({
        category: stat.category,
        severity: stat.accuracyRate < 50 ? 'high' as const : stat.accuracyRate < 60 ? 'medium' as const : 'low' as const,
        accuracyRate: stat.accuracyRate,
        recommendedFocus: Math.max(30, Math.round((70 - stat.accuracyRate) * 2)),
        lastStudied: stat.lastStudied,
        improvementSuggestion: this.generateImprovementSuggestion(stat.category, stat.accuracyRate)
      }))
      .sort((a, b) => a.accuracyRate - b.accuracyRate)
  }

  private generateImprovementSuggestion(category: string, accuracyRate: number): string {
    const suggestions: Record<string, string> = {
      '企業経営理論': '経営理論の基礎概念を復習し、事例問題で応用力を鍛えましょう。',
      '財務・会計': '財務諸表の読み方と経営分析手法を重点的に学習しましょう。',
      '運営管理': '生産管理とサービス管理の違いを明確にし、実際の事例で理解を深めましょう。',
      '経営情報システム': 'IT基礎知識とシステム開発の流れを体系的に整理しましょう。'
    }

    const baseSuggestion = suggestions[category] || 'この分野の基礎知識を復習し、問題演習を重ねましょう。'
    
    if (accuracyRate < 50) {
      return `${baseSuggestion} 基礎から丁寧に取り組むことをお勧めします。`
    } else if (accuracyRate < 60) {
      return `${baseSuggestion} 応用問題にも挑戦してみましょう。`
    } else {
      return `${baseSuggestion} もう一歩で得点源にできます！`
    }
  }
}