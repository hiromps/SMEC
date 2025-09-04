'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProgressPoint } from '@/features/analytics/types'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isToday } from 'date-fns'
import { ja } from 'date-fns/locale'
import { Calendar, Flame, Trophy } from 'lucide-react'

interface StudyCalendarProps {
  data: ProgressPoint[]
  currentStreak: number
  className?: string
}

export function StudyCalendar({ data, currentStreak, className }: StudyCalendarProps) {
  const currentDate = useMemo(() => new Date(), [])
  
  const { calendarDays, monthStats } = useMemo(() => {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
    
    // データをマップに変換
    const dataMap = new Map(
      data.map(point => [point.date, point])
    )
    
    const calendarDays = days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd')
      const dayData = dataMap.get(dateStr)
      
      return {
        date: day,
        dateStr,
        data: dayData,
        isStudied: !!dayData,
        isToday: isToday(day),
        weekday: format(day, 'E', { locale: ja })
      }
    })
    
    // 月間統計
    const studiedDays = data.length
    const totalQuestions = data.reduce((sum, point) => sum + point.questionsAnswered, 0)
    const averageAccuracy = data.length > 0 
      ? data.reduce((sum, point) => sum + point.accuracyRate, 0) / data.length 
      : 0
    const totalStudyTime = data.reduce((sum, point) => sum + point.studyTime, 0)
    
    return {
      calendarDays,
      monthStats: {
        studiedDays,
        totalQuestions,
        averageAccuracy: Math.round(averageAccuracy),
        totalStudyTime
      }
    }
  }, [data, currentDate])

  const getIntensityClass = (questionsAnswered: number) => {
    if (questionsAnswered === 0) return 'bg-gray-100'
    if (questionsAnswered <= 5) return 'bg-green-200'
    if (questionsAnswered <= 10) return 'bg-green-400'
    if (questionsAnswered <= 20) return 'bg-green-600'
    return 'bg-green-800'
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          {format(currentDate, 'yyyy年MM月', { locale: ja })}の学習記録
        </CardTitle>
        <CardDescription>
          毎日の学習量を可視化したカレンダー
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* 月間統計 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {monthStats.studiedDays}
            </div>
            <div className="text-xs text-muted-foreground">学習日数</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {monthStats.totalQuestions}
            </div>
            <div className="text-xs text-muted-foreground">総問題数</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-lg font-bold text-purple-600">
              {monthStats.averageAccuracy}%
            </div>
            <div className="text-xs text-muted-foreground">平均正答率</div>
          </div>
          <div className="text-center p-3 bg-orange-50 rounded-lg">
            <div className="text-lg font-bold text-orange-600 flex items-center justify-center gap-1">
              <Flame className="h-4 w-4" />
              {currentStreak}
            </div>
            <div className="text-xs text-muted-foreground">連続学習</div>
          </div>
        </div>

        {/* カレンダーグリッド */}
        <div className="space-y-2">
          {/* 曜日ヘッダー */}
          <div className="grid grid-cols-7 gap-1 text-xs font-medium text-center text-muted-foreground">
            {['日', '月', '火', '水', '木', '金', '土'].map(day => (
              <div key={day} className="p-2">{day}</div>
            ))}
          </div>
          
          {/* カレンダー本体 - 簡単な実装 */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.slice(0, 35).map((day, index) => (
              <div
                key={index}
                className={`
                  w-8 h-8 rounded-sm border cursor-pointer transition-all flex items-center justify-center text-xs font-medium
                  ${day.data ? getIntensityClass(day.data.questionsAnswered) : 'bg-gray-50 border-gray-200'}
                  ${day.isToday ? 'ring-2 ring-blue-500' : 'border-gray-200'}
                  hover:ring-2 hover:ring-gray-300
                `}
                title={day.data 
                  ? `${format(day.date, 'M/d')} - ${day.data.questionsAnswered}問 (${day.data.accuracyRate}%)`
                  : `${format(day.date, 'M/d')} - 未学習`
                }
              >
                {format(day.date, 'd')}
                {day.isToday && (
                  <div className="absolute -top-1 -right-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 強度凡例 */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">学習量</span>
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground mr-2">少</span>
            <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
            <div className="w-3 h-3 bg-green-200 rounded-sm"></div>
            <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
            <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
            <div className="w-3 h-3 bg-green-800 rounded-sm"></div>
            <span className="text-muted-foreground ml-2">多</span>
          </div>
        </div>

        {/* 連続学習の表示 */}
        {currentStreak > 0 && (
          <div className="flex items-center justify-center p-3 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg">
            <Flame className="h-5 w-5 text-orange-500 mr-2" />
            <span className="font-medium text-orange-700">
              {currentStreak}日連続で学習中！
            </span>
            {currentStreak >= 7 && <Trophy className="h-4 w-4 text-yellow-500 ml-2" />}
          </div>
        )}
      </CardContent>
    </Card>
  )
}