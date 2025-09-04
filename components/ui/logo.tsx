import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  animated?: boolean
}

export function Logo({ className, size = 'md', showText = true, animated = false }: LogoProps) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  }

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl'
  }

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className={cn(
        'relative flex items-center justify-center',
        sizeClasses[size],
        animated && 'animate-pulse'
      )}>
        {/* グラデーション背景 */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-xl opacity-90 blur-sm" />
        
        {/* メインロゴ - SMECの文字をデザイン化 */}
        <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-xl shadow-xl flex items-center justify-center">
          <span className={cn(
            "font-black text-white",
            size === 'sm' ? 'text-xs px-2 py-1' : 
            size === 'md' ? 'text-sm px-2.5 py-1.5' : 
            size === 'lg' ? 'text-base px-3 py-2' : 
            'text-lg px-4 py-2.5'
          )}>
            SMEC
          </span>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={cn(
            'font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent',
            textSizeClasses[size]
          )}>
            SMEC
          </span>
          <span className="text-xs text-gray-500">中小企業診断士試験対策</span>
        </div>
      )}
    </div>
  )
}