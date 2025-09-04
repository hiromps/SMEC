'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/ui/logo'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { 
  User, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Crown,
  BarChart3,
  BookOpen,
  TrendingUp,
  Home,
  Sparkles,
  ChevronRight,
  Zap
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

export function Header() {
  const { user, profile, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    router.push('/')
  }

  const getInitials = (name?: string) => {
    if (!name) return 'U'
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const isPremium = false // TODO: サブスクリプション状態から取得

  const navItems = user ? [
    { href: '/dashboard', label: 'ダッシュボード', icon: Home },
    { href: '/study', label: '学習', icon: BookOpen },
    { href: '/progress', label: '進捗', icon: TrendingUp },
    { href: '/analytics', label: '分析', icon: BarChart3 },
  ] : [
    { href: '/features', label: '機能', icon: Sparkles },
    { href: '/pricing', label: '料金プラン', icon: Crown },
    { href: '/about', label: 'サービス概要', icon: BookOpen },
  ]

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300",
      scrolled 
        ? "bg-white/80 backdrop-blur-xl border-b shadow-sm" 
        : "bg-white/60 backdrop-blur-md border-b border-transparent"
    )}>
      <div className="container flex h-16 items-center">
        {/* Logo Section */}
        <div className="mr-6 flex items-center">
          <Link href="/" className="flex items-center space-x-2 group">
            <Logo size="sm" showText={true} animated={false} className="transition-transform group-hover:scale-105" />
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center flex-1">
          <div className="flex items-center space-x-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-lg group",
                    isActive 
                      ? "text-blue-600" 
                      : "text-gray-600 hover:text-gray-900"
                  )}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute inset-0 bg-blue-50 rounded-lg"
                      transition={{ type: "spring", duration: 0.5 }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gray-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* Premium Badge or Upgrade Button */}
              {isPremium ? (
                <div className="hidden sm:flex items-center gap-1 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 rounded-full">
                  <Crown className="h-4 w-4 text-purple-600" />
                  <span className="text-xs font-semibold text-purple-900">Premium</span>
                </div>
              ) : (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="hidden sm:flex items-center gap-2 relative overflow-hidden group"
                  onClick={() => router.push('/pricing')}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 opacity-0 group-hover:opacity-10 transition-opacity" />
                  <Zap className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    アップグレード
                  </span>
                  <ChevronRight className="h-3 w-3 text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                </Button>
              )}
              
              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="relative h-10 w-10 rounded-full ring-2 ring-gray-200 hover:ring-blue-500 transition-all"
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={profile?.avatar_url} alt={profile?.full_name} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 text-white">
                        {getInitials(profile?.full_name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{profile?.full_name || 'ユーザー'}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                      {!isPremium && (
                        <div className="flex items-center gap-1 mt-2 text-xs">
                          <div className="px-2 py-1 bg-gray-100 rounded-full">
                            無料プラン
                          </div>
                          <span className="text-muted-foreground">• 10問/日</span>
                        </div>
                      )}
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push('/dashboard')}>
                    <Home className="mr-2 h-4 w-4" />
                    <span>ダッシュボード</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/settings/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    <span>プロフィール設定</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push('/settings')}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>アカウント設定</span>
                  </DropdownMenuItem>
                  {!isPremium && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={() => router.push('/pricing')}
                        className="bg-gradient-to-r from-blue-50 to-purple-50"
                      >
                        <Crown className="mr-2 h-4 w-4 text-blue-600" />
                        <span className="font-semibold text-blue-600">プレミアムにアップグレード</span>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>ログアウト</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                asChild
                className="hidden sm:inline-flex"
              >
                <Link href="/auth/login">ログイン</Link>
              </Button>
              <Button 
                asChild
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-md"
              >
                <Link href="/auth/signup">
                  <span className="hidden sm:inline">無料で始める</span>
                  <span className="sm:hidden">始める</span>
                </Link>
              </Button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden bg-white border-t"
          >
            <nav className="container py-4 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                      isActive 
                        ? "bg-blue-50 text-blue-600 font-medium" 
                        : "text-gray-600 hover:bg-gray-50"
                    )}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              
              {!user && (
                <>
                  <div className="border-t my-2 pt-2">
                    <Link
                      href="/auth/login"
                      className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      ログイン
                    </Link>
                    <Link
                      href="/auth/signup"
                      className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      無料で始める
                    </Link>
                  </div>
                </>
              )}
              
              {user && !isPremium && (
                <div className="border-t my-2 pt-2">
                  <Link
                    href="/pricing"
                    className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Crown className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-blue-600">プレミアムにアップグレード</span>
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}