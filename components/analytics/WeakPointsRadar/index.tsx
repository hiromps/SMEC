'use client'

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CategoryStats } from '@/features/analytics/types'
import { Brain, Target, TrendingDown } from 'lucide-react'

interface WeakPointsRadarProps {
  data: CategoryStats[]
  className?: string
}

export function WeakPointsRadar({ data, className }: WeakPointsRadarProps) {
  const radarData = data.map(category => ({
    subject: category.category.length > 8 
      ? category.category.substring(0, 8) + '...' 
      : category.category,
    fullName: category.category,
    score: category.accuracyRate,
    difficulty: category.difficulty
  }))

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'weak': return 'text-red-600 bg-red-50'
      case 'medium': return 'text-yellow-600 bg-yellow-50'
      case 'strong': return 'text-green-600 bg-green-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'weak': return '要対策'
      case 'medium': return '標準'
      case 'strong': return '得意'
      default: return '未学習'
    }
  }

  const weakCategories = data.filter(cat => cat.difficulty === 'weak')
  const averageScore = data.reduce((sum, cat) => sum + cat.accuracyRate, 0) / data.length

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium">{data.fullName}</p>
          <p className="text-blue-600">正答率: {data.score}%</p>
          <Badge className={getDifficultyColor(data.difficulty)}>
            {getDifficultyText(data.difficulty)}
          </Badge>
        </div>
      )
    }
    return null
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          分野別習熟度
        </CardTitle>
        <CardDescription>
          各分野の理解度をレーダーチャートで表示
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {/* 統計サマリー */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {Math.round(averageScore)}%
            </div>
            <div className="text-xs text-muted-foreground">総合正答率</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {data.filter(cat => cat.difficulty === 'strong').length}
            </div>
            <div className="text-xs text-muted-foreground">得意分野</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-lg font-bold text-red-600">
              {weakCategories.length}
            </div>
            <div className="text-xs text-muted-foreground">要対策分野</div>
          </div>
        </div>

        {/* レーダーチャート */}
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis 
                dataKey="subject" 
                fontSize={12}
                tick={{ fill: '#6b7280' }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                fontSize={10}
                tick={{ fill: '#9ca3af' }}
              />
              <Radar
                name="正答率"
                dataKey="score"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.2}
                strokeWidth={2}
                dot={{ fill: '#3b82f6', strokeWidth: 1, r: 3 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 弱点分野の詳細 */}
        {weakCategories.length > 0 && (
          <div className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              <Target className="h-4 w-4 text-red-500" />
              <h4 className="font-medium text-red-700">重点対策が必要な分野</h4>
            </div>
            <div className="space-y-2">
              {weakCategories.map((category, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100"
                >
                  <div>
                    <p className="font-medium text-red-800">{category.category}</p>
                    <p className="text-xs text-red-600">
                      {category.totalQuestions}問中{category.correctAnswers}問正解
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-red-600">
                      {category.accuracyRate}%
                    </div>
                    <Badge variant="destructive" className="text-xs">
                      要対策
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.length === 0 && (
          <div className="flex flex-col items-center justify-center h-[300px] text-muted-foreground">
            <Brain className="h-12 w-12 mb-4 opacity-50" />
            <div className="text-lg font-medium mb-2">データがありません</div>
            <div className="text-sm text-center">
              問題を解くと各分野の習熟度が<br />
              表示されます
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}