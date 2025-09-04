# コンポーネントアーキテクチャ設計書

## 📁 プロジェクト構成

```
sme-study-saas/
├── src/
│   ├── app/                          # Next.js 14 App Router
│   │   ├── (auth)/                   # 認証が必要なルート
│   │   │   ├── dashboard/
│   │   │   │   ├── page.tsx         # ダッシュボード
│   │   │   │   └── layout.tsx
│   │   │   ├── study/
│   │   │   │   ├── [category]/
│   │   │   │   │   └── page.tsx     # 学習セッション
│   │   │   │   └── layout.tsx
│   │   │   ├── progress/
│   │   │   │   └── page.tsx         # 進捗管理
│   │   │   ├── settings/
│   │   │   │   ├── page.tsx         # 設定
│   │   │   │   ├── profile/
│   │   │   │   ├── subscription/
│   │   │   │   └── notifications/
│   │   │   └── analytics/
│   │   │       └── page.tsx         # AI分析結果
│   │   │
│   │   ├── (public)/                 # 認証不要なルート
│   │   │   ├── page.tsx             # ランディングページ
│   │   │   ├── pricing/
│   │   │   ├── about/
│   │   │   └── auth/
│   │   │       ├── login/
│   │   │       ├── signup/
│   │   │       └── callback/
│   │   │
│   │   ├── (admin)/                  # 管理者用
│   │   │   └── admin/
│   │   │       ├── users/
│   │   │       ├── content/
│   │   │       └── analytics/
│   │   │
│   │   ├── api/                      # APIルート
│   │   │   ├── auth/
│   │   │   │   └── [...supabase]/
│   │   │   ├── stripe/
│   │   │   │   ├── webhook/
│   │   │   │   ├── checkout/
│   │   │   │   └── subscription/
│   │   │   ├── paypay/
│   │   │   │   └── webhook/
│   │   │   ├── ai/
│   │   │   │   ├── analyze/
│   │   │   │   ├── recommend/
│   │   │   │   └── explain/
│   │   │   └── study/
│   │   │       ├── session/
│   │   │       └── progress/
│   │   │
│   │   ├── layout.tsx                # ルートレイアウト
│   │   ├── error.tsx
│   │   ├── loading.tsx
│   │   └── not-found.tsx
│   │
│   ├── components/                   # UIコンポーネント
│   │   ├── ui/                      # 基礎UIコンポーネント
│   │   │   ├── button/
│   │   │   ├── card/
│   │   │   ├── dialog/
│   │   │   ├── form/
│   │   │   ├── toast/
│   │   │   └── ...shadcn/ui
│   │   │
│   │   ├── layout/                  # レイアウト系
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── MobileNav.tsx
│   │   │   └── AuthLayout.tsx
│   │   │
│   │   ├── study/                   # 学習系コンポーネント
│   │   │   ├── QuestionCard/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── QuestionDisplay.tsx
│   │   │   │   ├── AnswerSection.tsx
│   │   │   │   └── ExplanationModal.tsx
│   │   │   ├── StudySession/
│   │   │   │   ├── index.tsx
│   │   │   │   ├── SessionTimer.tsx
│   │   │   │   └── ProgressBar.tsx
│   │   │   ├── AIRecommendation/
│   │   │   │   ├── index.tsx
│   │   │   │   └── RecommendCard.tsx
│   │   │   └── MockExam/
│   │   │       ├── index.tsx
│   │   │       └── ExamTimer.tsx
│   │   │
│   │   ├── analytics/               # 分析系コンポーネント
│   │   │   ├── ProgressChart/
│   │   │   ├── WeakPointsRadar/
│   │   │   ├── StudyCalendar/
│   │   │   ├── ScorePredictor/
│   │   │   └── LearningPath/
│   │   │
│   │   ├── subscription/            # サブスクリプション系
│   │   │   ├── PricingCard/
│   │   │   ├── UpgradeModal/
│   │   │   ├── PaymentForm/
│   │   │   └── BillingHistory/
│   │   │
│   │   ├── gamification/           # ゲーミフィケーション
│   │   │   ├── StreakDisplay/
│   │   │   ├── BadgeCollection/
│   │   │   ├── Leaderboard/
│   │   │   └── LevelProgress/
│   │   │
│   │   └── shared/                  # 共通コンポーネント
│   │       ├── LoadingSpinner/
│   │       ├── ErrorBoundary/
│   │       ├── SEO/
│   │       └── PWAInstallPrompt/
│   │
│   ├── features/                    # 機能別ロジック（Clean Architecture）
│   │   ├── auth/
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   └── useSession.ts
│   │   │   ├── services/
│   │   │   │   └── authService.ts
│   │   │   └── types/
│   │   │       └── index.ts
│   │   │
│   │   ├── study/
│   │   │   ├── hooks/
│   │   │   │   ├── useQuestions.ts
│   │   │   │   ├── useStudySession.ts
│   │   │   │   └── useFavorites.ts
│   │   │   ├── services/
│   │   │   │   ├── questionService.ts
│   │   │   │   └── sessionService.ts
│   │   │   └── stores/
│   │   │       └── studyStore.ts
│   │   │
│   │   ├── analytics/
│   │   │   ├── hooks/
│   │   │   │   ├── useAnalytics.ts
│   │   │   │   └── useProgress.ts
│   │   │   ├── services/
│   │   │   │   ├── analyticsService.ts
│   │   │   │   └── aiService.ts
│   │   │   └── utils/
│   │   │       └── calculations.ts
│   │   │
│   │   ├── subscription/
│   │   │   ├── hooks/
│   │   │   │   ├── useSubscription.ts
│   │   │   │   └── useBilling.ts
│   │   │   ├── services/
│   │   │   │   ├── stripeService.ts
│   │   │   │   └── paypayService.ts
│   │   │   └── constants/
│   │   │       └── plans.ts
│   │   │
│   │   └── notification/
│   │       ├── hooks/
│   │       │   └── useNotifications.ts
│   │       ├── services/
│   │       │   └── pushService.ts
│   │       └── utils/
│   │           └── scheduler.ts
│   │
│   ├── lib/                         # 外部ライブラリ設定
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── middleware.ts
│   │   ├── stripe/
│   │   │   ├── client.ts
│   │   │   └── server.ts
│   │   ├── openai/
│   │   │   └── client.ts
│   │   ├── analytics/
│   │   │   ├── posthog.ts
│   │   │   └── sentry.ts
│   │   └── cache/
│   │       └── redis.ts
│   │
│   ├── hooks/                       # グローバルカスタムフック
│   │   ├── useMediaQuery.ts
│   │   ├── useDebounce.ts
│   │   ├── useLocalStorage.ts
│   │   └── useOffline.ts
│   │
│   ├── utils/                       # ユーティリティ関数
│   │   ├── formatters.ts
│   │   ├── validators.ts
│   │   ├── helpers.ts
│   │   └── constants.ts
│   │
│   ├── types/                       # TypeScript型定義
│   │   ├── database.types.ts       # Supabase自動生成型
│   │   ├── api.types.ts
│   │   └── global.d.ts
│   │
│   └── styles/                      # グローバルスタイル
│       ├── globals.css
│       └── themes/
│           ├── light.css
│           └── dark.css
│
├── public/                          # 静的ファイル
│   ├── manifest.json               # PWA設定
│   ├── sw.js                      # Service Worker
│   ├── icons/
│   └── images/
│
├── supabase/                       # Supabase設定
│   ├── migrations/                # DBマイグレーション
│   ├── functions/                 # Edge Functions
│   └── seed.sql                   # 初期データ
│
├── tests/                          # テスト
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── scripts/                        # ビルド・デプロイスクリプト
│   ├── generate-types.ts
│   └── seed-database.ts
│
└── 設定ファイル
    ├── .env.local
    ├── .env.production
    ├── next.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    ├── package.json
    └── middleware.ts               # Next.js Middleware
```

## 🎨 コンポーネント設計原則

### 1. Atomic Design Pattern
```
Atoms (ui/) 
  → Molecules (shared/) 
    → Organisms (study/, analytics/) 
      → Templates (layouts/) 
        → Pages (app/)
```

### 2. Feature-First Organization
各機能（auth, study, analytics, subscription）ごとに:
- **hooks/**: カスタムフック
- **services/**: ビジネスロジック
- **stores/**: 状態管理（Zustand）
- **types/**: 型定義
- **utils/**: ヘルパー関数

### 3. Server/Client Component分離
```typescript
// Server Component (デフォルト)
// app/dashboard/page.tsx
export default async function DashboardPage() {
  const data = await fetchFromSupabase()
  return <DashboardClient data={data} />
}

// Client Component (明示的)
// components/study/QuestionCard/index.tsx
'use client'
export function QuestionCard() {
  const [selected, setSelected] = useState()
  // インタラクティブなロジック
}
```

## 📊 主要コンポーネント詳細

### StudySession Component
```typescript
// components/study/StudySession/index.tsx
interface StudySessionProps {
  category: CategoryType
  mode: 'practice' | 'exam' | 'review'
  questionCount: number
  timeLimit?: number
}

export function StudySession({
  category,
  mode,
  questionCount,
  timeLimit
}: StudySessionProps) {
  // AI推奨問題の取得
  // セッション管理
  // 進捗トラッキング
  // オフライン対応
}
```

### AIRecommendation Component
```typescript
// components/study/AIRecommendation/index.tsx
interface AIRecommendationProps {
  userId: string
  targetDate: Date
  currentLevel: number
}

export function AIRecommendation({
  userId,
  targetDate,
  currentLevel
}: AIRecommendationProps) {
  // 個別最適化された学習計画
  // 弱点分析表示
  // 次回学習提案
}
```

### ProgressChart Component
```typescript
// components/analytics/ProgressChart/index.tsx
interface ProgressChartProps {
  data: ProgressData[]
  period: 'week' | 'month' | 'year'
  showPrediction: boolean
}

export function ProgressChart({
  data,
  period,
  showPrediction
}: ProgressChartProps) {
  // D3.js or Recharts実装
  // リアルタイム更新
  // 予測線表示
}
```

## 🔄 データフロー

```mermaid
graph TD
    A[User Action] --> B[Component]
    B --> C[Custom Hook]
    C --> D[Service Layer]
    D --> E[Supabase/API]
    E --> F[Database]
    
    F --> G[Response]
    G --> H[State Update]
    H --> I[UI Update]
    
    B --> J[Zustand Store]
    J --> I
    
    K[Service Worker] --> L[Cache]
    L --> C
```

## 🎯 パフォーマンス最適化

### Code Splitting
```typescript
// 動的インポート
const HeavyAnalytics = dynamic(
  () => import('@/components/analytics/HeavyChart'),
  { 
    loading: () => <Skeleton />,
    ssr: false 
  }
)
```

### 画像最適化
```typescript
// Next.js Image Component
import Image from 'next/image'

<Image
  src="/hero.webp"
  alt="Hero"
  width={1200}
  height={600}
  priority
  placeholder="blur"
/>
```

### キャッシュ戦略
```typescript
// React Query / TanStack Query
const { data } = useQuery({
  queryKey: ['questions', category],
  queryFn: fetchQuestions,
  staleTime: 5 * 60 * 1000, // 5分
  cacheTime: 10 * 60 * 1000, // 10分
})
```

## 📱 レスポンシブ設計

### ブレークポイント
```css
/* tailwind.config.js */
screens: {
  'xs': '475px',
  'sm': '640px',
  'md': '768px',
  'lg': '1024px',
  'xl': '1280px',
  '2xl': '1536px',
}
```

### モバイルファースト
```tsx
<div className="
  w-full           // mobile
  sm:w-3/4         // tablet
  lg:w-1/2         // desktop
  xl:w-1/3         // large desktop
">
```

## 🔐 セキュリティ考慮

### 認証ミドルウェア
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const session = await getSession()
  
  if (!session && request.nextUrl.pathname.startsWith('/dashboard')) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }
}

export const config = {
  matcher: ['/((?!api|_next/static|favicon.ico).*)']
}
```

### API保護
```typescript
// app/api/study/session/route.ts
export async function POST(request: Request) {
  const session = await getServerSession()
  
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    )
  }
  
  // ビジネスロジック
}
```