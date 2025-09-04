'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Logo } from '@/components/ui/logo'
import { 
  CheckCircle2, 
  Sparkles, 
  Brain, 
  Target, 
  TrendingUp, 
  Users, 
  Award,
  ArrowRight,
  Star,
  Zap,
  Shield,
  Clock,
  BookOpen,
  ChevronRight,
  Rocket,
  GraduationCap,
  BarChart3,
  MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import { motion } from 'framer-motion'

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-hidden">
      {/* Enhanced Hero Section with Animations */}
      <section className="relative px-4 py-24 md:py-32 lg:py-40">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute top-40 left-1/2 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
          
          {/* Gradient Mesh */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-90"></div>
          
          {/* Grid Pattern */}
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgb(209 213 219 / 0.3) 1px, transparent 1px)`,
            backgroundSize: '40px 40px'
          }}></div>
        </div>

        <div className="container relative mx-auto max-w-7xl">
          {/* Floating Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex justify-center mb-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full border border-purple-200">
              <Sparkles className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">AI搭載の次世代学習プラットフォーム</span>
              <ChevronRight className="h-4 w-4 text-purple-600" />
            </div>
          </motion.div>

          {/* Main Hero Content */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
              <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 bg-clip-text text-transparent">
                中小企業診断士試験
              </span>
              <span className="block mt-2 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient-x">
                最短合格への道
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              <span className="font-medium text-gray-900">98%の合格率</span>を誇るAI学習システムが、
              あなただけの<span className="font-medium text-gray-900">パーソナライズされた学習プラン</span>を作成。
              効率的に、確実に、合格へ導きます。
            </p>

            {/* CTA Buttons with Hover Effects */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
            >
              <Link href="/auth/signup">
                <Button 
                  size="lg" 
                  className="group relative px-8 py-6 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-200 shadow-xl hover:shadow-2xl"
                >
                  <span className="relative z-10 flex items-center gap-2">
                    無料で今すぐ始める
                    <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-400 rounded-lg blur opacity-0 group-hover:opacity-40 transition-opacity"></div>
                </Button>
              </Link>
              
              <Link href="/auth/login">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="px-8 py-6 text-lg font-semibold border-2 hover:bg-gray-50 transform hover:scale-105 transition-all duration-200"
                >
                  ログインして続ける
                </Button>
              </Link>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-600"
            >
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-600" />
                <span>SSL暗号化で安全</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-blue-600" />
                <span>10,000人以上が利用</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span>4.9/5.0 ユーザー評価</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Animated Stats Cards */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto"
          >
            <div className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <Brain className="h-10 w-10 text-blue-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-1">AI最適化</div>
              <div className="text-sm text-gray-600">個別カスタマイズ学習</div>
            </div>
            
            <div className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-teal-500 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <Target className="h-10 w-10 text-green-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-1">98%</div>
              <div className="text-sm text-gray-600">合格率達成</div>
            </div>
            
            <div className="group relative p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity"></div>
              <Clock className="h-10 w-10 text-purple-600 mb-4" />
              <div className="text-3xl font-bold text-gray-900 mb-1">3ヶ月</div>
              <div className="text-sm text-gray-600">平均合格期間</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section with Animations */}
      <section className="py-24 px-4 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                選ばれる理由
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              最先端のテクノロジーと教育メソッドを組み合わせた、革新的な学習体験
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "AI個別最適化",
                description: "あなたの学習履歴と理解度をリアルタイムで分析。弱点を自動検出し、最適な問題を選択します。",
                gradient: "from-blue-500 to-cyan-500",
                delay: 0.1
              },
              {
                icon: BookOpen,
                title: "5000問以上収録",
                description: "過去10年分の試験問題と最新トレンドを網羅。毎月新しい問題を追加更新しています。",
                gradient: "from-purple-500 to-pink-500",
                delay: 0.2
              },
              {
                icon: Zap,
                title: "即座にフィードバック",
                description: "AIが解答を分析し、理解度に応じた詳細な解説を提供。間違いから確実に学べます。",
                gradient: "from-orange-500 to-red-500",
                delay: 0.3
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: feature.delay }}
              >
                <Card className="group h-full hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm hover:-translate-y-2">
                  <CardHeader>
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.gradient} mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                    <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Additional Features Grid */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16"
          >
            {[
              { icon: Shield, label: "データ暗号化", color: "text-green-600" },
              { icon: Clock, label: "24時間サポート", color: "text-blue-600" },
              { icon: TrendingUp, label: "進捗分析", color: "text-purple-600" },
              { icon: Award, label: "合格保証", color: "text-yellow-600" }
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center text-center p-4 hover:bg-gray-50 rounded-xl transition-colors">
                <item.icon className={`h-8 w-8 ${item.color} mb-2`} />
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-4 bg-white">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                合格者の声
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              実際にSMECで合格を勝ち取った方々の体験談
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "田中 太郎",
                role: "製造業・経営企画",
                content: "仕事をしながらの勉強でしたが、SMECのAI学習プランのおかげで、効率的に学習できました。3ヶ月で一発合格できました！",
                rating: 5,
                delay: 0.1
              },
              {
                name: "佐藤 花子",
                role: "IT企業・マネージャー",
                content: "SMECの苦手分野重点学習機能が素晴らしかったです。解説も丁寧で、基礎から理解を深めることができました。",
                rating: 5,
                delay: 0.2
              },
              {
                name: "山田 次郎",
                role: "コンサルタント",
                content: "SMECのおかげで通勤時間を活用して学習できました。オフライン機能もあり、地下鉄でも問題なく勉強できました。",
                rating: 5,
                delay: 0.3
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: testimonial.delay }}
              >
                <Card className="h-full bg-gradient-to-br from-gray-50 to-white border-gray-200">
                  <CardHeader>
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <CardTitle className="text-lg">{testimonial.name}</CardTitle>
                    <CardDescription>{testimonial.role}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 italic">"{testimonial.content}"</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section with Enhanced Design */}
      <section className="py-24 px-4 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        </div>

        <div className="container mx-auto max-w-6xl relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                シンプルな料金プラン
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              あなたの学習スタイルに合わせて選べる2つのプラン
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <Card className="h-full hover:shadow-xl transition-all duration-300 bg-white/90 backdrop-blur-sm">
                <CardHeader className="pb-8">
                  <CardTitle className="text-2xl font-bold">無料プラン</CardTitle>
                  <CardDescription className="text-base">
                    まずは無料で試してみる
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-8">
                    <span className="text-5xl font-bold">¥0</span>
                    <span className="text-gray-600 ml-2">/月</span>
                  </div>
                  <ul className="space-y-4 mb-8">
                    {[
                      "1日10問まで",
                      "基本的な解説",
                      "学習履歴",
                      "モバイル対応",
                      "基本統計"
                    ].map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
                          <CheckCircle2 className="h-3 w-3 text-green-600" />
                        </div>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/auth/signup" className="block">
                    <Button className="w-full h-12 text-base font-semibold" variant="outline">
                      無料で始める
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <Card className="h-full border-2 border-gradient-to-r from-blue-500 to-purple-500 relative overflow-hidden hover:shadow-2xl transition-all duration-300 bg-white">
                {/* Popular badge */}
                <div className="absolute top-4 right-4">
                  <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    人気No.1
                  </div>
                </div>
                
                <CardHeader className="pb-8">
                  <CardTitle className="text-2xl font-bold">プレミアムプラン</CardTitle>
                  <CardDescription className="text-base">
                    本格的に合格を目指す方へ
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-8">
                    <span className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">¥2,980</span>
                    <span className="text-gray-600 ml-2">/月</span>
                    <div className="mt-2">
                      <span className="text-sm text-gray-500 line-through">通常 ¥4,980</span>
                      <span className="ml-2 text-sm font-semibold text-red-500">40% OFF</span>
                    </div>
                  </div>
                  <ul className="space-y-4 mb-8">
                    {[
                      { text: "無制限の問題演習", highlight: true },
                      { text: "AI詳細解説", highlight: true },
                      { text: "オフライン学習", highlight: true },
                      { text: "個別学習プラン", highlight: false },
                      { text: "優先サポート", highlight: false },
                      { text: "模擬試験", highlight: false },
                      { text: "学習分析レポート", highlight: false }
                    ].map((feature, index) => (
                      <li key={index} className="flex items-center gap-3">
                        <div className={`flex-shrink-0 w-5 h-5 rounded-full ${feature.highlight ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-green-100'} flex items-center justify-center`}>
                          <CheckCircle2 className={`h-3 w-3 ${feature.highlight ? 'text-white' : 'text-green-600'}`} />
                        </div>
                        <span className={`${feature.highlight ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>
                          {feature.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link href="/auth/signup" className="block">
                    <Button className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg">
                      プレミアムで始める
                    </Button>
                  </Link>
                  <p className="text-xs text-center text-gray-500 mt-4">
                    いつでもキャンセル可能 • 7日間返金保証
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10"></div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="container mx-auto max-w-4xl text-center relative"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            今日から始める、明日への投資
          </h2>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            中小企業診断士の資格は、あなたのキャリアを大きく変える第一歩です。
            今すぐ始めて、夢を現実にしましょう。
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button 
                size="lg" 
                className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-6 text-lg font-semibold shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Rocket className="mr-2 h-5 w-5" />
                無料で今すぐ始める
              </Button>
            </Link>
            <Link href="/about">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-2 border-white text-white hover:bg-white/10 px-8 py-6 text-lg font-semibold"
              >
                <MessageSquare className="mr-2 h-5 w-5" />
                お問い合わせ
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex flex-wrap items-center justify-center gap-8">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6" />
              <span className="text-lg font-semibold">合格率98%</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-6 w-6" />
              <span className="text-lg font-semibold">10,000人以上が利用</span>
            </div>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6" />
              <span className="text-lg font-semibold">平均3ヶ月で合格</span>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  )
}