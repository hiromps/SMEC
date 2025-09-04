# 実装ワークフロー詳細計画

## 🎯 実装フェーズ概要

```mermaid
gantt
    title 実装スケジュール（12週間）
    dateFormat  YYYY-MM-DD
    section Phase 1 基盤
    プロジェクト初期化     :a1, 2024-01-08, 3d
    Supabase設定           :a2, after a1, 4d
    認証システム           :a3, after a2, 7d
    
    section Phase 2 コア
    問題システム移行       :b1, after a3, 7d
    AI基礎実装            :b2, after b1, 7d
    
    section Phase 3 収益化
    Stripe統合            :c1, after b2, 7d
    フリーミアム実装      :c2, after c1, 5d
    
    section Phase 4 最適化
    PWA実装               :d1, after c2, 5d
    パフォーマンス        :d2, after d1, 3d
```

## 📋 Phase 1: 基盤構築（Week 1-3）

### Week 1: プロジェクト初期化

#### Day 1-2: 環境構築
```bash
# タスク1: Next.js プロジェクト作成
npx create-next-app@latest sme-study-saas \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

cd sme-study-saas

# タスク2: 必要パッケージインストール
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs @supabase/ssr
npm install @stripe/stripe-js stripe
npm install zustand @tanstack/react-query @tanstack/react-query-devtools
npm install lucide-react framer-motion clsx class-variance-authority
npm install tailwind-merge @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install react-hook-form zod @hookform/resolvers
npm install next-pwa workbox-window
npm install posthog-js @sentry/nextjs
npm install openai
npm install date-fns recharts

# タスク3: 開発ツール設定
npm install -D @types/node prettier eslint-config-prettier
npm install -D @typescript-eslint/parser @typescript-eslint/eslint-plugin

# タスク4: shadcn/ui初期化
npx shadcn-ui@latest init
```

#### Day 3: プロジェクト構成
```typescript
// タスク5: ディレクトリ構造作成
// scripts/setup-structure.js
const fs = require('fs');
const path = require('path');

const directories = [
  'src/app/(auth)',
  'src/app/(public)',
  'src/app/(admin)',
  'src/app/api/auth',
  'src/app/api/stripe',
  'src/app/api/ai',
  'src/components/ui',
  'src/components/layout',
  'src/components/study',
  'src/components/analytics',
  'src/components/subscription',
  'src/features/auth/hooks',
  'src/features/auth/services',
  'src/features/study/hooks',
  'src/features/study/services',
  'src/features/analytics/hooks',
  'src/features/subscription/hooks',
  'src/lib/supabase',
  'src/lib/stripe',
  'src/lib/openai',
  'src/types',
  'src/utils',
  'supabase/migrations',
  'supabase/functions',
  'public/icons'
];

directories.forEach(dir => {
  fs.mkdirSync(path.join(process.cwd(), dir), { recursive: true });
});
```

### Week 2: Supabase統合

#### Day 4-5: Supabase プロジェクト設定
```sql
-- タスク6: データベーススキーマ作成
-- supabase/migrations/001_initial_schema.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ユーザープロファイル
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  exam_date DATE,
  target_score INTEGER,
  study_hours_per_day INTEGER DEFAULT 2,
  onboarding_completed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 問題マスタ
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  choices JSONB NOT NULL,
  answer_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  difficulty INTEGER DEFAULT 3 CHECK (difficulty >= 1 AND difficulty <= 5),
  tags TEXT[],
  times_answered INTEGER DEFAULT 0,
  correct_rate DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 学習セッション
CREATE TABLE study_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  questions_answered INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  category TEXT,
  mode TEXT CHECK (mode IN ('practice', 'exam', 'review')),
  device_type TEXT,
  is_offline_sync BOOLEAN DEFAULT false
);

-- 回答履歴
CREATE TABLE answer_history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id UUID REFERENCES study_sessions(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES questions(id),
  selected_answer INTEGER,
  is_correct BOOLEAN,
  time_spent INTEGER, -- 秒
  confidence_level INTEGER CHECK (confidence_level >= 1 AND confidence_level <= 5),
  answered_at TIMESTAMPTZ DEFAULT NOW()
);

-- サブスクリプション
CREATE TABLE subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  plan_type TEXT CHECK (plan_type IN ('free', 'premium', 'enterprise')),
  status TEXT CHECK (status IN ('active', 'canceled', 'past_due', 'trialing')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- お気に入り
CREATE TABLE favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES questions(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, question_id)
);

-- AI学習提案
CREATE TABLE ai_recommendations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  recommendation_type TEXT,
  content JSONB,
  is_applied BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answer_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;

-- RLSポリシー
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can view own sessions" ON study_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own sessions" ON study_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
```

#### Day 6-7: Supabase クライアント実装
```typescript
// タスク7: Supabase クライアント設定
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'
import { Database } from '@/types/database.types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// src/lib/supabase/server.ts
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Database } from '@/types/database.types'

export async function createServerSupabaseClient() {
  const cookieStore = cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          cookieStore.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          cookieStore.set({ name, value: '', ...options })
        }
      }
    }
  )
}

// タスク8: 型生成スクリプト
// package.json に追加
"scripts": {
  "generate:types": "supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.types.ts"
}
```

### Week 3: 認証システム実装

#### Day 8-10: 認証フロー構築
```typescript
// タスク9: 認証サービス実装
// src/features/auth/services/authService.ts
import { createClient } from '@/lib/supabase/client'
import { SignUpData, SignInData, User } from '../types'

export class AuthService {
  private supabase = createClient()

  async signUp(data: SignUpData) {
    const { data: authData, error } = await this.supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
        data: {
          full_name: data.fullName,
          onboarding_completed: false
        }
      }
    })

    if (error) throw error

    // プロファイル作成
    if (authData.user) {
      await this.supabase.from('profiles').insert({
        id: authData.user.id,
        full_name: data.fullName
      })
    }

    return authData
  }

  async signIn(data: SignInData) {
    const { data: authData, error } = await this.supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password
    })

    if (error) throw error
    return authData
  }

  async signInWithOAuth(provider: 'google' | 'apple') {
    const { data, error } = await this.supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })

    if (error) throw error
    return data
  }

  async signOut() {
    const { error } = await this.supabase.auth.signOut()
    if (error) throw error
  }

  async getCurrentUser() {
    const { data: { user } } = await this.supabase.auth.getUser()
    return user
  }
}

// タスク10: 認証フック実装
// src/features/auth/hooks/useAuth.ts
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { AuthService } from '../services/authService'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const authService = new AuthService()

  useEffect(() => {
    const supabase = createClient()

    // 初期認証状態を取得
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // 認証状態の変更を監視
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return {
    user,
    loading,
    signUp: authService.signUp.bind(authService),
    signIn: authService.signIn.bind(authService),
    signInWithOAuth: authService.signInWithOAuth.bind(authService),
    signOut: authService.signOut.bind(authService)
  }
}
```

#### Day 11-12: 認証ページ作成
```typescript
// タスク11: ログインページ実装
// src/app/(public)/auth/login/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Loader2, Mail } from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('正しいメールアドレスを入力してください'),
  password: z.string().min(8, 'パスワードは8文字以上必要です')
})

type LoginForm = z.infer<typeof loginSchema>

export default function LoginPage() {
  const router = useRouter()
  const { signIn, signInWithOAuth } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  })

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true)
    try {
      await signIn(data)
      router.push('/dashboard')
    } catch (error) {
      console.error('Login error:', error)
      // トースト通知などでエラー表示
    } finally {
      setIsLoading(false)
    }
  }

  const handleOAuthLogin = async (provider: 'google' | 'apple') => {
    setIsLoading(true)
    try {
      await signInWithOAuth(provider)
    } catch (error) {
      console.error('OAuth login error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>ログイン</CardTitle>
          <CardDescription>
            中小企業診断士学習プラットフォームへようこそ
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Input
                {...register('email')}
                type="email"
                placeholder="メールアドレス"
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Input
                {...register('password')}
                type="password"
                placeholder="パスワード"
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Mail className="mr-2 h-4 w-4" />
              )}
              ログイン
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-muted-foreground">または</span>
            </div>
          </div>

          <div className="space-y-2">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuthLogin('google')}
              disabled={isLoading}
            >
              Googleでログイン
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handleOAuthLogin('apple')}
              disabled={isLoading}
            >
              Appleでログイン
            </Button>
          </div>

          <div className="text-center text-sm">
            アカウントをお持ちでない方は{' '}
            <a href="/auth/signup" className="text-blue-600 hover:underline">
              新規登録
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
```

## 📋 Phase 2: コア機能実装（Week 4-6）

### Week 4: 問題演習システム移行

#### Day 13-15: データ移行
```typescript
// タスク12: 問題データ移行スクリプト
// scripts/migrate-questions.ts
import { createClient } from '@supabase/supabase-js'
import questionsJson from '../src/data/questions.json'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

async function migrateQuestions() {
  console.log('🚀 Starting question migration...')
  
  const batchSize = 50
  for (let i = 0; i < questionsJson.length; i += batchSize) {
    const batch = questionsJson.slice(i, i + batchSize)
    
    const { error } = await supabase.from('questions').insert(
      batch.map(q => ({
        id: q.id,
        category: q.category,
        question: q.question,
        choices: q.choices,
        answer_index: q.answerIndex,
        explanation: q.explanation,
        difficulty: calculateDifficulty(q),
        tags: extractTags(q)
      }))
    )
    
    if (error) {
      console.error(`❌ Batch ${i / batchSize} failed:`, error)
    } else {
      console.log(`✅ Migrated batch ${i / batchSize + 1}/${Math.ceil(questionsJson.length / batchSize)}`)
    }
  }
  
  console.log('✨ Migration complete!')
}

function calculateDifficulty(question: any): number {
  const textLength = question.question.length
  if (textLength > 200) return 4
  if (textLength > 100) return 3
  return 2
}

function extractTags(question: any): string[] {
  const tags = [question.category]
  if (question.question.includes('計算')) tags.push('計算問題')
  if (question.question.includes('理論')) tags.push('理論問題')
  return tags
}

migrateQuestions()
```

#### Day 16-18: 問題表示コンポーネント
```typescript
// タスク13: QuestionCard コンポーネント実装
// src/components/study/QuestionCard/index.tsx
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { QuestionDisplay } from './QuestionDisplay'
import { AnswerSection } from './AnswerSection'
import { ExplanationModal } from './ExplanationModal'
import { useStudySession } from '@/features/study/hooks/useStudySession'
import { Question } from '@/types'
import { Heart, Brain, Clock } from 'lucide-react'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  mode: 'practice' | 'exam' | 'review'
  onNext: () => void
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  mode,
  onNext
}: QuestionCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [timeSpent, setTimeSpent] = useState(0)
  const [startTime] = useState(Date.now())
  
  const { recordAnswer, toggleFavorite, isFavorite } = useStudySession()

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeSpent(Math.floor((Date.now() - startTime) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [startTime])

  const handleSubmit = async () => {
    if (selectedAnswer === null) return
    
    const isCorrect = selectedAnswer === question.answerIndex
    await recordAnswer({
      questionId: question.id,
      selectedAnswer,
      isCorrect,
      timeSpent
    })
    
    setShowResult(true)
  }

  const handleNext = () => {
    setSelectedAnswer(null)
    setShowResult(false)
    onNext()
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">
            問題 {questionNumber} / {totalQuestions}
          </CardTitle>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">{formatTime(timeSpent)}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toggleFavorite(question.id)}
            >
              <Heart
                className={`h-5 w-5 ${
                  isFavorite(question.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'
                }`}
              />
            </Button>
          </div>
        </div>
        <Progress 
          value={(questionNumber / totalQuestions) * 100} 
          className="mt-2"
        />
      </CardHeader>
      
      <CardContent className="space-y-6">
        <QuestionDisplay question={question.question} />
        
        <AnswerSection
          choices={question.choices}
          selectedAnswer={selectedAnswer}
          correctAnswer={showResult ? question.answerIndex : null}
          onSelect={setSelectedAnswer}
          disabled={showResult}
        />
        
        {showResult && (
          <ExplanationModal
            explanation={question.explanation}
            isCorrect={selectedAnswer === question.answerIndex}
            questionId={question.id}
          />
        )}
      </CardContent>
      
      <CardFooter className="flex justify-between">
        {!showResult ? (
          <Button 
            onClick={handleSubmit} 
            disabled={selectedAnswer === null}
            className="w-full"
          >
            回答する
          </Button>
        ) : (
          <Button onClick={handleNext} className="w-full">
            次の問題へ
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
```

### Week 5: AI基礎実装

#### Day 19-21: OpenAI統合
```typescript
// タスク14: AI サービス実装
// src/features/analytics/services/aiService.ts
import { OpenAI } from 'openai'
import { AnswerHistory, WeakPoint, StudyRecommendation } from '../types'

export class AIService {
  private openai: OpenAI

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    })
  }

  async analyzeWeakPoints(history: AnswerHistory[]): Promise<WeakPoint[]> {
    // カテゴリ別の正答率を計算
    const categoryStats = this.calculateCategoryStats(history)
    
    // GPTで詳細分析
    const prompt = `
      以下の学習履歴から弱点を分析し、改善提案を生成してください：
      ${JSON.stringify(categoryStats)}
    `
    
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: '中小企業診断士試験の学習アドバイザーとして、具体的な弱点分析と改善提案を行ってください。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1000
    })

    return this.parseWeakPoints(completion.choices[0].message.content!)
  }

  async generateStudyPlan(
    userId: string,
    examDate: Date,
    weakPoints: WeakPoint[]
  ): Promise<StudyRecommendation> {
    const daysUntilExam = Math.floor(
      (examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    )

    const prompt = `
      試験まで${daysUntilExam}日の受験生に対して、
      以下の弱点を克服するための学習計画を作成してください：
      ${JSON.stringify(weakPoints)}
    `

    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: '効率的で実現可能な学習計画を提案する専門家として回答してください。'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.6,
      max_tokens: 1500
    })

    return this.parseStudyPlan(completion.choices[0].message.content!)
  }

  async generateDetailedExplanation(
    question: string,
    correctAnswer: string,
    userAnswer: string
  ): Promise<string> {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content: '中小企業診断士試験の講師として、間違えた理由と正解への考え方を分かりやすく説明してください。'
        },
        {
          role: 'user',
          content: `
            問題: ${question}
            正解: ${correctAnswer}
            あなたの答え: ${userAnswer}
            
            なぜ間違えたのか、どう考えれば正解にたどり着けるか説明してください。
          `
        }
      ],
      temperature: 0.7,
      max_tokens: 500
    })

    return completion.choices[0].message.content!
  }

  private calculateCategoryStats(history: AnswerHistory[]) {
    const stats: Record<string, { total: number; correct: number }> = {}
    
    history.forEach(answer => {
      const category = answer.category
      if (!stats[category]) {
        stats[category] = { total: 0, correct: 0 }
      }
      stats[category].total++
      if (answer.isCorrect) {
        stats[category].correct++
      }
    })

    return Object.entries(stats).map(([category, data]) => ({
      category,
      accuracy: (data.correct / data.total) * 100,
      totalQuestions: data.total
    }))
  }

  private parseWeakPoints(content: string): WeakPoint[] {
    // GPTレスポンスをパース
    // 実装は省略
    return []
  }

  private parseStudyPlan(content: string): StudyRecommendation {
    // GPTレスポンスをパース
    // 実装は省略
    return {} as StudyRecommendation
  }
}
```

## 📋 Phase 3: 収益化機能（Week 7-9）

### Week 7: Stripe決済統合

#### Day 22-24: Stripe設定
```typescript
// タスク15: Stripe サービス実装
// src/features/subscription/services/stripeService.ts
import Stripe from 'stripe'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export class StripeService {
  private stripe: Stripe

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2023-10-16'
    })
  }

  async createCheckoutSession(userId: string, priceId: string) {
    const supabase = await createServerSupabaseClient()
    
    // 既存のカスタマーを確認
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', userId)
      .single()

    let customerId = subscription?.stripe_customer_id

    if (!customerId) {
      // 新規カスタマー作成
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      const customer = await this.stripe.customers.create({
        email: profile?.email,
        metadata: { userId }
      })

      customerId = customer.id

      // Supabaseに保存
      await supabase.from('subscriptions').upsert({
        user_id: userId,
        stripe_customer_id: customerId,
        plan_type: 'free',
        status: 'active'
      })
    }

    // チェックアウトセッション作成
    const session = await this.stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
      metadata: { userId }
    })

    return session
  }

  async handleWebhook(signature: string, payload: string) {
    const event = this.stripe.webhooks.constructEvent(
      payload,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )

    const supabase = await createServerSupabaseClient()

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        await this.handleCheckoutComplete(session, supabase)
        break
      }
      
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        await this.handleSubscriptionUpdate(subscription, supabase)
        break
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        await this.handleSubscriptionCancel(subscription, supabase)
        break
      }
    }
  }

  private async handleCheckoutComplete(
    session: Stripe.Checkout.Session,
    supabase: any
  ) {
    const userId = session.metadata?.userId
    if (!userId) return

    await supabase.from('subscriptions').update({
      stripe_subscription_id: session.subscription,
      plan_type: 'premium',
      status: 'active',
      current_period_start: new Date(),
      current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    }).eq('user_id', userId)
  }

  private async handleSubscriptionUpdate(
    subscription: Stripe.Subscription,
    supabase: any
  ) {
    await supabase.from('subscriptions').update({
      status: subscription.status,
      current_period_end: new Date(subscription.current_period_end * 1000),
      cancel_at_period_end: subscription.cancel_at_period_end
    }).eq('stripe_subscription_id', subscription.id)
  }

  private async handleSubscriptionCancel(
    subscription: Stripe.Subscription,
    supabase: any
  ) {
    await supabase.from('subscriptions').update({
      status: 'canceled',
      plan_type: 'free'
    }).eq('stripe_subscription_id', subscription.id)
  }
}
```

### Week 8: フリーミアム機能

#### Day 25-27: 制限機能実装
```typescript
// タスク16: フリーミアム制限実装
// src/features/subscription/hooks/useSubscription.ts
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Subscription } from '../types'

const FREE_DAILY_LIMIT = 10

export function useSubscription(userId?: string) {
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [dailyUsage, setDailyUsage] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    const fetchSubscription = async () => {
      const supabase = createClient()
      
      // サブスクリプション情報取得
      const { data } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', userId)
        .single()

      setSubscription(data)

      // 本日の使用量を取得
      if (data?.plan_type === 'free') {
        const today = new Date()
        today.setHours(0, 0, 0, 0)

        const { count } = await supabase
          .from('answer_history')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', userId)
          .gte('answered_at', today.toISOString())

        setDailyUsage(count || 0)
      }

      setLoading(false)
    }

    fetchSubscription()
  }, [userId])

  const checkLimit = () => {
    if (subscription?.plan_type !== 'free') {
      return { allowed: true, remaining: Infinity }
    }

    const remaining = FREE_DAILY_LIMIT - dailyUsage
    return {
      allowed: remaining > 0,
      remaining: Math.max(0, remaining)
    }
  }

  const incrementUsage = () => {
    setDailyUsage(prev => prev + 1)
  }

  return {
    subscription,
    loading,
    isPremium: subscription?.plan_type === 'premium',
    isEnterprise: subscription?.plan_type === 'enterprise',
    checkLimit,
    incrementUsage,
    dailyUsage,
    dailyLimit: FREE_DAILY_LIMIT
  }
}

// タスク17: アップグレード促進モーダル
// src/components/subscription/UpgradeModal.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Crown, Check, X } from 'lucide-react'

interface UpgradeModalProps {
  isOpen: boolean
  onClose: () => void
  remainingQuestions: number
}

export function UpgradeModal({ isOpen, onClose, remainingQuestions }: UpgradeModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            本日の無料枠終了
          </DialogTitle>
          <DialogDescription>
            本日の無料問題（10問）を使い切りました。
            プレミアムプランで無制限に学習しましょう！
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="rounded-lg border p-4">
            <h4 className="font-semibold mb-3">プレミアムプランの特典</h4>
            <ul className="space-y-2">
              {[
                '無制限の問題演習',
                'AI個別学習プラン',
                '詳細な解説 + 動画解説',
                '弱点分析レポート',
                'オフライン学習対応'
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-500" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-center">
            <p className="text-2xl font-bold">月額 ¥2,980</p>
            <p className="text-sm text-muted-foreground">
              年額プランなら2ヶ月分お得！
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={onClose} className="flex-1">
            明日また来る
          </Button>
          <Button className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600">
            アップグレード
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

## 📋 Phase 4: 最適化（Week 10-12）

### Week 10-11: PWA実装

#### Day 28-30: Service Worker設定
```typescript
// タスク18: PWA設定
// public/sw.js
const CACHE_NAME = 'sme-study-v1'
const urlsToCache = [
  '/',
  '/offline',
  '/manifest.json'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
  )
})

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        if (response) {
          return response
        }
        return fetch(event.request)
      })
  )
})

// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
})

module.exports = withPWA({
  // Next.js config
})
```

## 🎯 実装チェックリスト

### Phase 1 完了条件
- [ ] プロジェクト初期化完了
- [ ] Supabaseデータベース作成
- [ ] 認証フロー動作確認
- [ ] ログイン/サインアップページ完成

### Phase 2 完了条件
- [ ] 問題データ移行完了
- [ ] 問題演習機能動作
- [ ] AI分析基礎実装
- [ ] 学習履歴保存

### Phase 3 完了条件
- [ ] Stripe決済動作確認
- [ ] フリーミアム制限動作
- [ ] アップグレードフロー完成

### Phase 4 完了条件
- [ ] PWAインストール可能
- [ ] オフライン動作確認
- [ ] パフォーマンス最適化

## 📊 進捗管理

毎週金曜日にレビューを実施:
1. 完了タスクの確認
2. 課題の洗い出し
3. 次週計画の調整
4. デモ実施