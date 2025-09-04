# 中小企業診断士学習SaaS

中小企業診断士試験対策のためのAI個別最適化学習プラットフォーム

## 🚀 プロジェクト概要

このプロジェクトは、働きながら中小企業診断士資格取得を目指す社会人向けの学習支援SaaSです。AI技術を活用した個別最適化学習とフリーミアムモデルにより、効率的な学習体験を提供します。

## 📋 主な機能

- **AI個別最適化学習**: 学習履歴から弱点を分析し、最適な学習プランを自動生成
- **問題演習システム**: 5つのカテゴリー（財務・会計、運営管理、マーケティング、経済学、企業経営理論）
- **フリーミアムモデル**: 無料プラン（1日10問）とプレミアムプラン（無制限＋AI機能）
- **学習分析**: 進捗追跡、弱点分析、予測スコア表示
- **オフライン対応**: PWA実装による通信環境に左右されない学習
- **決済システム**: Stripe/PayPay対応

## 🛠️ 技術スタック

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui
- **Backend**: Supabase (Auth, Database, Realtime)
- **AI/ML**: OpenAI API, Python FastAPI (学習分析エンジン)
- **Payment**: Stripe, PayPay
- **Analytics**: PostHog, Vercel Analytics
- **State Management**: Zustand, TanStack Query

## 📁 プロジェクト構成

```
src/
├── app/                # Next.js App Router
│   ├── (auth)/        # 認証が必要なルート
│   ├── (public)/      # 公開ページ
│   └── api/           # APIエンドポイント
├── components/        # UIコンポーネント
├── features/          # 機能別ビジネスロジック
├── lib/              # 外部ライブラリ設定
└── types/            # TypeScript型定義
```

## 🚀 開発環境のセットアップ

### 前提条件

- Node.js 18.0以上
- npm 9.0以上
- Supabaseアカウント
- Stripeアカウント（決済機能用）
- OpenAI APIキー（AI機能用）

### インストール

```bash
# 依存関係のインストール
npm install

# 環境変数の設定
cp .env.local.example .env.local
# .env.localを編集して必要な環境変数を設定
```

### 開発サーバーの起動

```bash
npm run dev
```

http://localhost:3000 でアプリケーションが起動します。

## 📝 環境変数

必要な環境変数は `.env.local.example` を参照してください。

主な環境変数:
- `NEXT_PUBLIC_SUPABASE_URL`: SupabaseプロジェクトURL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase匿名キー
- `STRIPE_SECRET_KEY`: Stripeシークレットキー
- `OPENAI_API_KEY`: OpenAI APIキー

## 🧪 テスト

```bash
# ユニットテスト
npm run test

# E2Eテスト
npm run test:e2e
```

## 📦 ビルド

```bash
# 本番ビルド
npm run build

# ビルドのプレビュー
npm run preview
```

## 🚢 デプロイ

Vercelへのデプロイ:

```bash
# Vercel CLIでデプロイ
npx vercel
```

## 📚 ドキュメント

詳細なドキュメントは以下を参照:

- [要件定義書](../tac-practice/SAAS_REQUIREMENTS.md)
- [技術アーキテクチャ](../tac-practice/TECHNICAL_ARCHITECTURE.md)
- [コンポーネント設計](../tac-practice/COMPONENT_ARCHITECTURE.md)
- [実装ワークフロー](../tac-practice/IMPLEMENTATION_WORKFLOW.md)

## 🤝 貢献

プルリクエストは歓迎します。大きな変更の場合は、まずissueを開いて変更内容について議論してください。

## 📄 ライセンス

[MIT](https://choosealicense.com/licenses/mit/)

---

**現在のステータス**: MVP開発中 🚧

次のステップ:
1. Supabase認証システムの実装
2. 問題データの移行
3. AI学習分析機能の実装
4. Stripe決済統合