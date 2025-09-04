'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useStudyStats } from '@/features/analytics/hooks/useAnalytics'
import { 
  BookOpen, 
  Brain, 
  Target, 
  TrendingUp, 
  Calendar,
  Clock,
  Award,
  Play
} from 'lucide-react'

export default function DashboardPage() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const { data: studyStats, isLoading: statsLoading } = useStudyStats()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }
  
  // モックデータ（APIデータがない場合のフォールバック）
  const stats = studyStats || {
    totalQuestions: 0,
    correctAnswers: 0,
    accuracyRate: 0,
    studyStreak: 0,
    studyTimeToday: 0,
    studyTimeWeek: 0,
    questionsToday: 0,
    dailyLimit: 10
  }

  const recentSessions = [
    { id: 1, subject: '企業経営理論', score: 75, date: '2024-01-15', duration: 30 },
    { id: 2, subject: '財務・会計', score: 82, date: '2024-01-14', duration: 25 },
    { id: 3, subject: '運営管理', score: 68, date: '2024-01-13', duration: 35 },
  ]

  return (
    <div className="container mx-auto py-6 px-4">
      {/* ヘッダーセクション */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">
            おかえりなさい、{profile?.full_name || 'ユーザー'}さん！
          </h1>
          <p className="text-muted-foreground">
            今日も学習を続けて合格に近づきましょう
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button onClick={() => router.push('/study')}>
            <Play className="h-4 w-4 mr-2" />
            学習を開始
          </Button>
          <Button variant="outline" onClick={() => router.push('/analytics')}>
            <TrendingUp className="h-4 w-4 mr-2" />
            分析を見る
          </Button>
        </div>
      </div>

      {/* 統計カード */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">正答率</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.accuracyRate}%</div>
            <p className="text-xs text-muted-foreground">
              {stats.correctAnswers}/{stats.totalQuestions}問正解
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">学習ストリーク</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.studyStreak}日</div>
            <p className="text-xs text-muted-foreground">
              継続学習中
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">今日の学習時間</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.studyTimeToday}分</div>
            <p className="text-xs text-muted-foreground">
              今週: {stats.studyTimeWeek}分
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">今日の問題数</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.questionsToday}/{stats.dailyLimit}</div>
            <p className="text-xs text-muted-foreground">
              残り {stats.dailyLimit - stats.questionsToday}問
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* 週間進捗 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              週間学習進捗
            </CardTitle>
            <CardDescription>
              今週の学習時間: {stats.studyTimeWeek}分
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>今週の進捗</span>
                <span>{stats.studyTimeWeek}/420分 ({Math.round((stats.studyTimeWeek / 420) * 100)}%)</span>
              </div>
              <Progress value={Math.min((stats.studyTimeWeek / 420) * 100, 100)} className="h-2" />
              <p className="text-xs text-muted-foreground">
                週間目標: 420分（1日60分）
              </p>
            </div>
          </CardContent>
        </Card>

        {/* AI学習提案 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI学習提案
            </CardTitle>
            <CardDescription>
              あなたの学習データに基づく推奨事項
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium mb-1">弱点科目の集中学習</p>
                <p className="text-xs text-muted-foreground">
                  「財務・会計」の正答率が低下しています。今日は10問集中して取り組みましょう。
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm font-medium mb-1">復習のタイミング</p>
                <p className="text-xs text-muted-foreground">
                  3日前の「企業経営理論」を復習することで記憶の定着が期待できます。
                </p>
              </div>
              <Button variant="outline" size="sm" className="w-full">
                詳細な分析を見る
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近の学習履歴 */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>最近の学習履歴</CardTitle>
          <CardDescription>
            直近の学習セッションの結果
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentSessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium">{session.subject}</p>
                    <p className="text-sm text-muted-foreground">
                      {session.date} • {session.duration}分
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{session.score}%</p>
                  <p className="text-sm text-muted-foreground">正答率</p>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full">
              すべての履歴を見る
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}