# 技術アーキテクチャ詳細設計書

## 1. システム構成図

```mermaid
graph TB
    subgraph "Frontend"
        A[Next.js App<br/>React + TypeScript]
        B[PWA/Service Worker]
        C[IndexedDB<br/>オフラインキャッシュ]
    end
    
    subgraph "Supabase"
        D[Auth<br/>認証]
        E[PostgreSQL<br/>データベース]
        F[Realtime<br/>WebSocket]
        G[Storage<br/>動画/画像]
        H[Edge Functions<br/>サーバーレス]
    end
    
    subgraph "AI/ML"
        I[OpenAI API<br/>GPT-4]
        J[Python FastAPI<br/>学習分析]
        K[Redis<br/>キャッシュ]
    end
    
    subgraph "Payment"
        L[Stripe<br/>クレカ決済]
        M[PayPay API<br/>QR決済]
    end
    
    subgraph "Monitoring"
        N[PostHog<br/>分析]
        O[Sentry<br/>エラー監視]
        P[Vercel Analytics]
    end
    
    A --> D
    A --> E
    A --> F
    A --> G
    A --> I
    E --> J
    J --> K
    A --> L
    A --> M
    A --> N
    A --> O
    B --> C
```

## 2. Supabase実装詳細

### 2.1 認証フロー
```typescript
// supabase/auth.ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// 認証フロー
export const authFlow = {
  // メール認証
  signUpWithEmail: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          plan: 'free',
          onboarding_completed: false
        }
      }
    })
    return { data, error }
  },
  
  // OAuth (Google/Apple)
  signInWithOAuth: async (provider: 'google' | 'apple') => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })
    return { data, error }
  }
}
```

### 2.2 データベーススキーマ
```sql
-- ユーザープロファイル
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  exam_date DATE,
  target_score INTEGER,
  study_hours_per_day INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- サブスクリプション管理
CREATE TABLE subscriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  plan_type TEXT CHECK (plan_type IN ('free', 'premium', 'enterprise')),
  status TEXT CHECK (status IN ('active', 'canceled', 'past_due')),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 学習セッション
CREATE TABLE study_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  questions_answered INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  category TEXT,
  device_type TEXT
);

-- 回答履歴
CREATE TABLE answer_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  question_id TEXT NOT NULL,
  session_id UUID REFERENCES study_sessions(id),
  selected_answer INTEGER,
  is_correct BOOLEAN,
  time_spent INTEGER, -- 秒単位
  answered_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI学習計画
CREATE TABLE study_plans (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  week_start DATE,
  plan_data JSONB, -- AI生成の詳細計画
  completion_rate DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;

-- ポリシー例
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id);
```

### 2.3 Realtime同期
```typescript
// リアルタイム学習状況同期
export const syncStudyProgress = () => {
  const channel = supabase.channel('study-progress')
  
  channel
    .on('postgres_changes', {
      event: 'INSERT',
      schema: 'public',
      table: 'answer_history',
      filter: `user_id=eq.${userId}`
    }, (payload) => {
      // 進捗バーの更新
      updateProgressBar(payload.new)
    })
    .subscribe()
}
```

## 3. AI学習最適化エンジン

### 3.1 Python FastAPI実装
```python
# app/main.py
from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
from sklearn.ensemble import RandomForestClassifier
import redis

app = FastAPI()
redis_client = redis.Redis(host='localhost', port=6379, db=0)

class LearningAnalytics(BaseModel):
    user_id: str
    answer_history: list
    study_patterns: dict

@app.post("/api/analyze-learning")
async def analyze_learning(data: LearningAnalytics):
    """
    学習パターン分析と最適化提案
    """
    # キャッシュチェック
    cached = redis_client.get(f"analysis:{data.user_id}")
    if cached:
        return json.loads(cached)
    
    # 分析ロジック
    analysis = {
        "weak_points": identify_weak_points(data.answer_history),
        "optimal_schedule": generate_schedule(data.study_patterns),
        "next_questions": recommend_questions(data.user_id),
        "predicted_score": predict_exam_score(data)
    }
    
    # キャッシュ保存（1時間）
    redis_client.setex(
        f"analysis:{data.user_id}", 
        3600, 
        json.dumps(analysis)
    )
    
    return analysis

def identify_weak_points(history):
    """
    エラーパターンから弱点を特定
    """
    # IRT (Item Response Theory) 実装
    error_patterns = {}
    for answer in history:
        if not answer['is_correct']:
            category = answer['category']
            error_patterns[category] = error_patterns.get(category, 0) + 1
    
    # 弱点スコア計算
    weak_points = []
    for category, errors in error_patterns.items():
        if errors > 3:  # 閾値
            weak_points.append({
                "category": category,
                "severity": "high" if errors > 5 else "medium",
                "recommended_focus": calculate_focus_time(errors)
            })
    
    return weak_points

def generate_schedule(patterns):
    """
    最適な学習スケジュール生成
    """
    # 最も集中できる時間帯の特定
    best_times = analyze_performance_by_time(patterns)
    
    # エビングハウスの忘却曲線に基づく復習スケジュール
    schedule = {
        "daily": {
            "morning": "新規問題 15問" if "morning" in best_times else "復習 10問",
            "lunch": "クイック復習 5問",
            "evening": "弱点克服 10問" if "evening" in best_times else "復習 5問"
        },
        "weekly_focus": calculate_weekly_focus(patterns)
    }
    
    return schedule
```

### 3.2 OpenAI統合
```typescript
// lib/openai.ts
import { OpenAI } from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function generateDetailedExplanation(
  question: string,
  correctAnswer: string,
  userAnswer: string
): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4-turbo-preview",
    messages: [{
      role: "system",
      content: "あなたは中小企業診断士試験の講師です。間違えた理由と正解への考え方を分かりやすく説明してください。"
    }, {
      role: "user",
      content: `問題: ${question}\n正解: ${correctAnswer}\n選択した答え: ${userAnswer}`
    }],
    temperature: 0.7,
    max_tokens: 500
  })
  
  return completion.choices[0].message.content
}
```

## 4. 決済システム実装

### 4.1 Stripe統合
```typescript
// app/api/stripe/route.ts
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: Request) {
  const { userId, planType } = await request.json()
  
  // Stripeカスタマー作成/取得
  const customer = await stripe.customers.create({
    metadata: { userId }
  })
  
  // サブスクリプション作成
  const subscription = await stripe.subscriptions.create({
    customer: customer.id,
    items: [{
      price: planType === 'monthly' 
        ? process.env.STRIPE_MONTHLY_PRICE_ID!
        : process.env.STRIPE_YEARLY_PRICE_ID!
    }],
    payment_behavior: 'default_incomplete',
    expand: ['latest_invoice.payment_intent']
  })
  
  // Supabaseに保存
  await supabase.from('subscriptions').insert({
    user_id: userId,
    stripe_customer_id: customer.id,
    stripe_subscription_id: subscription.id,
    plan_type: 'premium',
    status: 'active'
  })
  
  return Response.json({
    clientSecret: subscription.latest_invoice.payment_intent.client_secret
  })
}
```

### 4.2 PayPay統合
```typescript
// lib/paypay.ts
import PayPay from 'paypay-node-sdk'

const paypay = new PayPay({
  clientId: process.env.PAYPAY_CLIENT_ID!,
  clientSecret: process.env.PAYPAY_CLIENT_SECRET!,
  merchantId: process.env.PAYPAY_MERCHANT_ID!
})

export async function createPayPayPayment(amount: number, userId: string) {
  const payload = {
    merchantPaymentId: `${userId}_${Date.now()}`,
    amount: {
      amount,
      currency: "JPY"
    },
    codeType: "ORDER_QR",
    redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment/callback`,
    redirectType: "WEB_LINK",
    userAgent: "Mozilla/5.0...",
    orderDescription: "診断士学習プレミアムプラン"
  }
  
  const response = await paypay.createQRCode(payload)
  return response.data.url
}
```

## 5. PWA & オフライン対応

### 5.1 Service Worker
```javascript
// public/sw.js
const CACHE_NAME = 'sme-study-v1'
const urlsToCache = [
  '/',
  '/offline',
  '/api/questions/cached'
]

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  )
})

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // キャッシュがあればそれを返す
        if (response) {
          return response
        }
        
        // ネットワークリクエスト
        return fetch(event.request)
          .then(response => {
            // 問題データは積極的にキャッシュ
            if (event.request.url.includes('/api/questions')) {
              const responseToCache = response.clone()
              caches.open(CACHE_NAME)
                .then(cache => {
                  cache.put(event.request, responseToCache)
                })
            }
            return response
          })
      })
  )
})
```

### 5.2 IndexedDB同期
```typescript
// lib/offline-sync.ts
import Dexie from 'dexie'

class StudyDatabase extends Dexie {
  answers: Dexie.Table<AnswerRecord, number>
  
  constructor() {
    super('StudyDB')
    this.version(1).stores({
      answers: '++id, userId, questionId, timestamp, synced'
    })
  }
}

const db = new StudyDatabase()

// オフライン回答を保存
export async function saveOfflineAnswer(answer: AnswerData) {
  await db.answers.add({
    ...answer,
    synced: false,
    timestamp: Date.now()
  })
}

// オンライン復帰時に同期
export async function syncOfflineData() {
  const unsyncedAnswers = await db.answers
    .where('synced').equals(false)
    .toArray()
  
  for (const answer of unsyncedAnswers) {
    try {
      await supabase.from('answer_history').insert(answer)
      await db.answers.update(answer.id!, { synced: true })
    } catch (error) {
      console.error('Sync failed for answer:', answer.id)
    }
  }
}
```

## 6. 監視 & 分析

### 6.1 PostHog設定
```typescript
// lib/analytics.ts
import posthog from 'posthog-js'

// 初期化
posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
  api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST
})

// イベント追跡
export const analytics = {
  track: (event: string, properties?: any) => {
    posthog.capture(event, properties)
  },
  
  // 学習イベント
  trackStudySession: (data: StudySessionData) => {
    posthog.capture('study_session_completed', {
      duration: data.duration,
      questions_answered: data.questionsAnswered,
      accuracy: data.accuracy,
      category: data.category
    })
  },
  
  // コンバージョン
  trackConversion: (plan: string) => {
    posthog.capture('subscription_started', {
      plan_type: plan,
      value: plan === 'yearly' ? 29800 : 2980
    })
  }
}
```

## 7. パフォーマンス最適化

### 7.1 Next.js最適化
```typescript
// next.config.js
module.exports = {
  images: {
    domains: ['your-supabase-url.supabase.co'],
    formats: ['image/avif', 'image/webp']
  },
  
  // 静的生成
  staticPageGenerationTimeout: 120,
  
  // Bundle分析
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false
      }
    }
    return config
  },
  
  // SWC minify
  swcMinify: true,
  
  // 実験的機能
  experimental: {
    optimizeCss: true,
    serverActions: true
  }
}
```

### 7.2 データフェッチ最適化
```typescript
// app/questions/[category]/page.tsx
import { unstable_cache } from 'next/cache'

// キャッシュされたデータフェッチ
const getQuestions = unstable_cache(
  async (category: string) => {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .eq('category', category)
      .order('difficulty')
    
    return data
  },
  ['questions'],
  {
    revalidate: 3600, // 1時間キャッシュ
    tags: ['questions']
  }
)
```

## 8. セキュリティ考慮事項

### 8.1 認証・認可
- JWTトークンの適切な管理
- Row Level Security (RLS) の徹底
- APIレート制限の実装

### 8.2 データ保護
- 個人情報の暗号化
- GDPR/個人情報保護法準拠
- 定期的なセキュリティ監査

### 8.3 決済セキュリティ
- PCI DSS準拠（Stripe/PayPay側で担保）
- Webhook署名の検証
- 決済情報の非保持原則