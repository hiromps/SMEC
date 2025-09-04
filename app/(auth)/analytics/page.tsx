'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { useStudyStats, useCategoryStats, useProgressHistory, useWeakPoints } from '@/features/analytics/hooks/useAnalytics'
import { ProgressChart } from '@/components/analytics/ProgressChart'
import { WeakPointsRadar } from '@/components/analytics/WeakPointsRadar'
import { StudyCalendar } from '@/components/analytics/StudyCalendar'
import { 
  TrendingUp, 
  Brain, 
  Target, 
  Calendar, 
  BookOpen,
  Clock,
  Award,
  AlertTriangle,
  Lightbulb
} from 'lucide-react'

export default function AnalyticsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'quarter'>('month')

  const { data: studyStats, isLoading: statsLoading } = useStudyStats()
  const { data: categoryStats, isLoading: categoryLoading } = useCategoryStats()
  const { data: progressHistory, isLoading: progressLoading } = useProgressHistory(30)
  const { data: weakPoints, isLoading: weakPointsLoading } = useWeakPoints()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login')
    }
  }, [user, loading, router])

  if (loading || !user) {
    return (
      <div className="container mx-auto py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const isDataLoading = statsLoading || categoryLoading || progressLoading || weakPointsLoading
  const hasData = studyStats && studyStats.totalQuestions > 0

  return (
    <div className="container mx-auto py-6 px-4">
      {/* ヘッダー */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">学習分析</h1>
          <p className="text-muted-foreground">
            あなたの学習パフォーマンスと成長を可視化
          </p>
        </div>
        <div className="flex gap-2 mt-4 md:mt-0">
          <Button variant="outline" onClick={() => router.push('/study')}>
            <BookOpen className="h-4 w-4 mr-2" />
            学習に戻る
          </Button>
          <Button onClick={() => router.push('/dashboard')}>
            <TrendingUp className="h-4 w-4 mr-2" />
            ダッシュボード
          </Button>
        </div>
      </div>

      {/* データがない場合の表示 */}
      {!isDataLoading && !hasData && (
        <div className="text-center py-12">
          <div className="max-w-md mx-auto">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">まだ学習データがありません</h2>
            <p className="text-muted-foreground mb-6">
              問題を解いて学習を始めると、詳細な分析データが表示されます
            </p>
            <Button onClick={() => router.push('/study')}>
              <BookOpen className="h-4 w-4 mr-2" />
              学習を開始する
            </Button>
          </div>
        </div>
      )}

      {/* データがある場合の分析表示 */}
      {!isDataLoading && hasData && (
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">概要</TabsTrigger>
            <TabsTrigger value="progress">進捗</TabsTrigger>
            <TabsTrigger value="weakpoints">弱点分析</TabsTrigger>
            <TabsTrigger value="calendar">カレンダー</TabsTrigger>
          </TabsList>

          {/* 概要タブ */}
          <TabsContent value="overview" className="space-y-6">
            {/* 統計カード */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">総合正答率</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{studyStats?.accuracyRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    {studyStats?.correctAnswers}/{studyStats?.totalQuestions}問正解
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">学習ストリーク</CardTitle>
                  <Award className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{studyStats?.studyStreak}日</div>
                  <p className="text-xs text-muted-foreground">
                    継続学習中
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">総学習時間</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {Math.floor((studyStats?.studyTimeTotal || 0) / 60)}h {(studyStats?.studyTimeTotal || 0) % 60}m
                  </div>
                  <p className="text-xs text-muted-foreground">
                    今週: {studyStats?.studyTimeWeek}分
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">弱点分野</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{weakPoints?.length || 0}</div>
                  <p className="text-xs text-muted-foreground">
                    要対策分野
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* 分野別習熟度 & AI提案 */}
            <div className="grid gap-6 md:grid-cols-2">
              {categoryStats && (
                <WeakPointsRadar data={categoryStats} />
              )}
              
              {/* AI学習提案 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5" />
                    AI学習提案
                  </CardTitle>
                  <CardDescription>
                    あなたの学習データに基づく個別提案
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {weakPoints && weakPoints.slice(0, 3).map((weak, index) => (
                      <div 
                        key={index}
                        className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100"
                      >
                        <div className="flex items-start gap-2">
                          <Lightbulb className="h-4 w-4 text-blue-500 mt-0.5" />
                          <div>
                            <p className="font-medium text-blue-800">
                              {weak.category}の重点学習
                            </p>
                            <p className="text-sm text-blue-600 mt-1">
                              {weak.improvementSuggestion}
                            </p>
                            <div className="text-xs text-blue-500 mt-2">
                              推奨学習時間: {weak.recommendedFocus}分/日
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    {(!weakPoints || weakPoints.length === 0) && (
                      <div className="text-center py-6 text-muted-foreground">
                        <Brain className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p>素晴らしい！弱点が見つかりませんでした</p>
                        <p className="text-sm">このまま学習を継続しましょう</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 進捗タブ */}
          <TabsContent value="progress" className="space-y-6">
            {progressHistory && (
              <ProgressChart 
                data={progressHistory} 
                period={selectedPeriod}
                showPrediction={true}
              />
            )}
          </TabsContent>

          {/* 弱点分析タブ */}
          <TabsContent value="weakpoints" className="space-y-6">
            <div className="grid gap-6">
              {categoryStats && (
                <WeakPointsRadar data={categoryStats} />
              )}
              
              {/* 詳細分析 */}
              {weakPoints && weakPoints.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>詳細弱点分析</CardTitle>
                    <CardDescription>
                      各分野の詳しい分析結果と改善提案
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {weakPoints.map((weak, index) => (
                        <div 
                          key={index}
                          className="p-4 border rounded-lg"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-medium">{weak.category}</h4>
                            <div className="text-right">
                              <span className="text-lg font-bold text-red-600">
                                {weak.accuracyRate}%
                              </span>
                              <div className="text-xs text-muted-foreground">
                                正答率
                              </div>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {weak.improvementSuggestion}
                          </p>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>推奨学習時間: {weak.recommendedFocus}分/日</span>
                            <span>重要度: {weak.severity === 'high' ? '高' : weak.severity === 'medium' ? '中' : '低'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* カレンダータブ */}
          <TabsContent value="calendar" className="space-y-6">
            {progressHistory && (
              <StudyCalendar 
                data={progressHistory}
                currentStreak={studyStats?.studyStreak || 0}
              />
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* ローディング状態 */}
      {isDataLoading && (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-100 animate-pulse rounded"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-100 animate-pulse rounded"></div>
        </div>
      )}
    </div>
  )
}