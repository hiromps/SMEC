'use client'

import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProgressPoint } from '@/features/analytics/types'
import { format, parseISO } from 'date-fns'
import { ja } from 'date-fns/locale'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface ProgressChartProps {
  data: ProgressPoint[]
  period: 'week' | 'month' | 'quarter'
  showPrediction?: boolean
  className?: string
}

export function ProgressChart({ 
  data, 
  period, 
  showPrediction = false, 
  className 
}: ProgressChartProps) {
  
  const chartData = useMemo(() => {
    return data.map(point => ({
      ...point,
      date: format(parseISO(point.date), 'MM/dd', { locale: ja }),
      fullDate: point.date
    }))
  }, [data])

  const trend = useMemo(() => {
    if (data.length < 2) return null
    
    const recent = data.slice(-7) // 直近7日
    const firstWeek = recent.slice(0, Math.ceil(recent.length / 2))
    const secondWeek = recent.slice(Math.ceil(recent.length / 2))
    
    const firstAvg = firstWeek.reduce((sum, p) => sum + p.accuracyRate, 0) / firstWeek.length
    const secondAvg = secondWeek.reduce((sum, p) => sum + p.accuracyRate, 0) / secondWeek.length
    
    const change = secondAvg - firstAvg
    
    if (Math.abs(change) < 2) return { type: 'stable', change: 0 }
    return { type: change > 0 ? 'up' : 'down', change: Math.abs(change) }
  }, [data])

  const stats = useMemo(() => {
    if (!data.length) return { avg: 0, best: 0, total: 0 }
    
    const avgAccuracy = data.reduce((sum, p) => sum + p.accuracyRate, 0) / data.length
    const bestAccuracy = Math.max(...data.map(p => p.accuracyRate))
    const totalQuestions = data.reduce((sum, p) => sum + p.questionsAnswered, 0)
    
    return {
      avg: Math.round(avgAccuracy),
      best: Math.round(bestAccuracy),
      total: totalQuestions
    }
  }, [data])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.fullDate}</p>
          <div className="space-y-1 mt-2">
            <p className="text-blue-600">
              正答率: {payload[0].value}%
            </p>
            <p className="text-green-600">
              問題数: {data.questionsAnswered}問
            </p>
            <p className="text-purple-600">
              学習時間: {data.studyTime}分
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  const getTrendIcon = () => {
    if (!trend) return <Minus className="h-4 w-4 text-gray-400" />
    
    switch (trend.type) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Minus className="h-4 w-4 text-gray-400" />
    }
  }

  const getTrendText = () => {
    if (!trend) return "データ不足"
    
    switch (trend.type) {
      case 'up':
        return `+${trend.change.toFixed(1)}% 向上`
      case 'down':
        return `-${trend.change.toFixed(1)}% 低下`
      default:
        return "安定"
    }
  }

  const getTrendColor = () => {
    if (!trend) return "text-gray-500"
    
    switch (trend.type) {
      case 'up':
        return "text-green-600"
      case 'down':
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              学習進捗チャート
              {getTrendIcon()}
            </CardTitle>
            <CardDescription>
              {period === 'week' && '過去1週間'}
              {period === 'month' && '過去1ヶ月'}
              {period === 'quarter' && '過去3ヶ月'}
              の学習成果
            </CardDescription>
          </div>
          <div className="text-right">
            <div className={`text-sm font-medium ${getTrendColor()}`}>
              {getTrendText()}
            </div>
            <div className="text-xs text-muted-foreground">
              直近の変化
            </div>
          </div>
        </div>
        
        {/* 統計サマリー */}
        <div className="flex gap-4 mt-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.avg}%</div>
            <div className="text-xs text-muted-foreground">平均正答率</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.best}%</div>
            <div className="text-xs text-muted-foreground">最高正答率</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.total}</div>
            <div className="text-xs text-muted-foreground">総問題数</div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                domain={[0, 100]}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="accuracyRate"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#3b82f6' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {data.length === 0 && (
          <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
            <div className="text-lg font-medium mb-2">データがありません</div>
            <div className="text-sm">学習を開始するとグラフが表示されます</div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}