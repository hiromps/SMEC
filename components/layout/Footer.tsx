import Link from 'next/link'
import { Logo } from '@/components/ui/logo'
import { Mail, Twitter, Github, Linkedin } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t bg-gradient-to-b from-gray-50 to-white">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand Section */}
          <div className="col-span-2">
            <Link href="/" className="inline-block mb-4">
              <Logo size="md" showText={true} animated={false} />
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              SMECは中小企業診断士試験合格を目指すすべての方のためのAI学習プラットフォーム。
              最先端のAI技術で、あなたの合格を全力サポートします。
            </p>
            <div className="flex space-x-4 mt-6">
              <Link 
                href="https://twitter.com/smec" 
                className="text-muted-foreground hover:text-blue-600 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Twitter className="h-5 w-5" />
              </Link>
              <Link 
                href="https://github.com/smec" 
                className="text-muted-foreground hover:text-gray-900 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Github className="h-5 w-5" />
              </Link>
              <Link 
                href="https://linkedin.com/company/smec" 
                className="text-muted-foreground hover:text-blue-700 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin className="h-5 w-5" />
              </Link>
              <Link 
                href="mailto:support@smec.jp" 
                className="text-muted-foreground hover:text-red-600 transition-colors"
              >
                <Mail className="h-5 w-5" />
              </Link>
            </div>
          </div>
          
          {/* Service Links */}
          <div>
            <h3 className="font-semibold mb-4 text-gray-900">サービス</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/study" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  学習機能
                </Link>
              </li>
              <li>
                <Link href="/analytics" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  学習分析
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  料金プラン
                </Link>
              </li>
              <li>
                <Link href="/features" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  機能一覧
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Support Links */}
          <div>
            <h3 className="font-semibold mb-4 text-gray-900">サポート</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/help" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  ヘルプセンター
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  お問い合わせ
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  よくある質問
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  ブログ
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Legal Links */}
          <div>
            <h3 className="font-semibold mb-4 text-gray-900">法的事項</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  利用規約
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  プライバシーポリシー
                </Link>
              </li>
              <li>
                <Link href="/commercial-law" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  特定商取引法
                </Link>
              </li>
              <li>
                <Link href="/company" className="text-muted-foreground hover:text-blue-600 transition-colors">
                  運営会社
                </Link>
              </li>
            </ul>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2">
              <p className="text-sm text-muted-foreground">
                © 2024 SMEC. All rights reserved.
              </p>
              <span className="text-muted-foreground">•</span>
              <p className="text-sm text-muted-foreground">
                Made with ❤️ for 中小企業診断士を目指す全ての人へ
              </p>
            </div>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-xs px-3 py-1 bg-green-100 text-green-800 rounded-full font-medium">
                SSL暗号化通信
              </span>
              <span className="text-xs px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-medium">
                ISO27001認証
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}