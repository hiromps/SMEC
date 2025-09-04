# 既存アプリから SaaS への移行計画

## 📊 移行前後の比較

### 現在の構成 → 新構成への変換マップ

| 現在のファイル | 新しい場所 | 変更内容 |
|--------------|-----------|---------|
| `src/App.tsx` | `app/layout.tsx` + `app/(auth)/layout.tsx` | App RouterとLayout分離 |
| `src/pages/Home.tsx` | `app/(public)/page.tsx` | ランディングページに変更 |
| `src/pages/QuestionPage.tsx` | `app/(auth)/study/[category]/page.tsx` | 認証必須、AI機能追加 |
| `src/pages/FavoritesPage.tsx` | `app/(auth)/study/favorites/page.tsx` | プレミアム機能化 |
| `src/components/QuestionCard.tsx` | `components/study/QuestionCard/` | コンポーネント分割 |
| `src/hooks/useFavorites.ts` | `features/study/hooks/useFavorites.ts` | Feature層に移動 |
| `src/data/questions.json` | `supabase/seed.sql` | データベース移行 |

## 🔄 段階的移行ステップ

### Step 1: プロジェクト初期化（Week 1）

```bash
# 1. Next.js 14プロジェクト作成
npx create-next-app@latest sme-study-saas --typescript --tailwind --app

# 2. 必要なパッケージインストール
cd sme-study-saas
npm install @supabase/supabase-js @supabase/auth-helpers-nextjs
npm install @stripe/stripe-js stripe
npm install zustand @tanstack/react-query
npm install lucide-react framer-motion
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install next-pwa workbox-window
npm install posthog-js
npm install openai
```

### Step 2: Supabase セットアップ（Week 1）

```sql
-- supabase/migrations/001_initial_schema.sql

-- 問題マスタテーブル
CREATE TABLE questions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  question TEXT NOT NULL,
  choices JSONB NOT NULL,
  answer_index INTEGER NOT NULL,
  explanation TEXT NOT NULL,
  difficulty INTEGER DEFAULT 3,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 既存JSONデータのインポート用スクリプト
-- scripts/import-questions.ts
```

### Step 3: 認証システム実装（Week 2）

```typescript
// lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

// app/(auth)/layout.tsx
export default async function AuthLayout({
  children
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  
  if (!session) {
    redirect('/auth/login')
  }
  
  return (
    <div className="min-h-screen">
      <Header user={session.user} />
      <Sidebar />
      <main>{children}</main>
    </div>
  )
}
```

### Step 4: コンポーネント移行（Week 2-3）

#### 既存コンポーネントのリファクタリング例

**Before (現在のQuestionCard)**
```typescript
// src/components/QuestionCard.tsx
const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onNext,
  onAnswer,
  isFavorite,
  onToggleFavorite
}) => {
  // 単純な表示ロジック
}
```

**After (新QuestionCard)**
```typescript
// components/study/QuestionCard/index.tsx
'use client'

import { useStudySession } from '@/features/study/hooks/useStudySession'
import { useAIExplanation } from '@/features/analytics/hooks/useAIExplanation'
import { QuestionDisplay } from './QuestionDisplay'
import { AnswerSection } from './AnswerSection'
import { ExplanationModal } from './ExplanationModal'

export function QuestionCard({
  question,
  mode = 'practice',
  onComplete
}: QuestionCardProps) {
  const { recordAnswer, isOffline } = useStudySession()
  const { getExplanation } = useAIExplanation()
  
  // AI説明生成（プレミアム機能）
  const handleShowExplanation = async () => {
    if (subscription.isPremium) {
      const aiExplanation = await getExplanation(question, selectedAnswer)
      // ...
    }
  }
  
  // オフライン対応
  useEffect(() => {
    if (isOffline) {
      cacheQuestion(question)
    }
  }, [question])
  
  return (
    <Card className="relative">
      <QuestionDisplay question={question} />
      <AnswerSection 
        choices={question.choices}
        onSelect={handleAnswer}
      />
      {showExplanation && (
        <ExplanationModal
          explanation={question.explanation}
          aiExplanation={aiExplanation}
          isPremium={subscription.isPremium}
        />
      )}
    </Card>
  )
}
```

### Step 5: フリーミアム機能実装（Week 3-4）

```typescript
// features/subscription/hooks/useSubscription.ts
export function useSubscription() {
  const [subscription, setSubscription] = useState<Subscription>()
  
  const checkDailyLimit = () => {
    const today = new Date().toDateString()
    const stored = localStorage.getItem('dailyQuestions')
    const data = stored ? JSON.parse(stored) : { date: today, count: 0 }
    
    if (data.date !== today) {
      data = { date: today, count: 0 }
    }
    
    if (!subscription?.isPremium && data.count >= 10) {
      return { allowed: false, remaining: 0 }
    }
    
    return { allowed: true, remaining: 10 - data.count }
  }
  
  return {
    subscription,
    checkDailyLimit,
    isPremium: subscription?.plan === 'premium',
    isEnterprise: subscription?.plan === 'enterprise'
  }
}
```

### Step 6: AI機能統合（Week 4-5）

```typescript
// app/api/ai/analyze/route.ts
import { OpenAI } from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function POST(request: Request) {
  const { userId, answers } = await request.json()
  
  // Python分析APIも呼び出し
  const analysisResponse = await fetch(
    process.env.PYTHON_API_URL + '/analyze',
    {
      method: 'POST',
      body: JSON.stringify({ userId, answers })
    }
  )
  
  const analysis = await analysisResponse.json()
  
  // GPTで学習提案生成
  const completion = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [{
      role: "system",
      content: "学習アドバイザーとして個別最適化された学習提案を生成"
    }, {
      role: "user",
      content: JSON.stringify(analysis)
    }]
  })
  
  return Response.json({
    weakPoints: analysis.weakPoints,
    recommendation: completion.choices[0].message.content
  })
}
```

## 🎨 UIコンポーネント移行

### 旧デザイン → 新デザインシステム

```typescript
// 新しいデザインシステム (shadcn/ui ベース)
// components/ui/button/index.tsx
import { cva, type VariantProps } from 'class-variance-authority'

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        premium: "bg-gradient-to-r from-purple-600 to-blue-600 text-white",
        destructive: "bg-destructive text-destructive-foreground",
        outline: "border border-input bg-background hover:bg-accent",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
)
```

### カテゴリカード → 新ダッシュボード

```typescript
// components/dashboard/CategoryProgress.tsx
export function CategoryProgress({ category, progress }: Props) {
  return (
    <Card className="group hover:shadow-lg transition-all">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{category.name}</CardTitle>
          {progress.isPremium && (
            <Badge variant="premium">Premium</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Progress value={progress.completion} className="h-2" />
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">正答率:</span>
              <span className="ml-2 font-semibold">{progress.accuracy}%</span>
            </div>
            <div>
              <span className="text-muted-foreground">学習時間:</span>
              <span className="ml-2 font-semibold">{progress.hours}h</span>
            </div>
          </div>
          {progress.aiInsight && (
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertDescription>{progress.aiInsight}</AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          variant={progress.isPremium ? "premium" : "default"}
        >
          学習を開始
        </Button>
      </CardFooter>
    </Card>
  )
}
```

## 📦 データ移行スクリプト

```typescript
// scripts/migrate-data.ts
import { createClient } from '@supabase/supabase-js'
import questionsJson from '../src/data/questions.json'

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)

async function migrateQuestions() {
  console.log('Starting question migration...')
  
  for (const question of questionsJson) {
    const { error } = await supabase
      .from('questions')
      .insert({
        id: question.id,
        category: question.category,
        question: question.question,
        choices: question.choices,
        answer_index: question.answerIndex,
        explanation: question.explanation,
        difficulty: calculateDifficulty(question),
        tags: extractTags(question)
      })
    
    if (error) {
      console.error(`Failed to migrate ${question.id}:`, error)
    } else {
      console.log(`Migrated ${question.id}`)
    }
  }
  
  console.log('Migration complete!')
}

function calculateDifficulty(question: any): number {
  // 問題の文字数や選択肢の複雑さから難易度を推定
  const textLength = question.question.length
  const hasNumbers = /\d/.test(question.question)
  
  if (textLength > 200 || hasNumbers) return 4
  if (textLength > 100) return 3
  return 2
}

function extractTags(question: any): string[] {
  // カテゴリから自動的にタグを生成
  const tags = [question.category]
  
  if (question.question.includes('計算')) tags.push('計算問題')
  if (question.question.includes('理論')) tags.push('理論問題')
  if (question.question.includes('法律')) tags.push('法規')
  
  return tags
}

migrateQuestions()
```

## ✅ 移行チェックリスト

### Week 1-2
- [ ] Next.js 14プロジェクト作成
- [ ] Supabaseプロジェクトセットアップ
- [ ] 基本的な認証フロー実装
- [ ] データベーススキーマ作成
- [ ] 問題データの移行

### Week 3-4
- [ ] コンポーネント移行開始
- [ ] フリーミアム制限実装
- [ ] Stripe決済統合
- [ ] 基本的なダッシュボード作成

### Week 5-6
- [ ] AI機能の統合
- [ ] PWA対応
- [ ] オフライン機能実装
- [ ] パフォーマンス最適化

### Week 7-8
- [ ] テスト実装
- [ ] 本番環境デプロイ
- [ ] モニタリング設定
- [ ] ベータテスト開始

## 🚨 移行時の注意点

1. **データ整合性**: 既存ユーザーデータがある場合は慎重に移行
2. **URL構造変更**: SEOへの影響を考慮してリダイレクト設定
3. **パフォーマンス**: 初期ロード時間を3秒以内に
4. **モバイル対応**: タッチ操作の最適化
5. **セキュリティ**: 環境変数の適切な管理