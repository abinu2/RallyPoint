import { Category } from '@prisma/client'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { cn } from '@/lib/utils/cn'

// Map category values to dark-mode-friendly color schemes
const categoryStyles: Record<string, { bg: string; text: string; border: string }> = {
  HOUSING: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/25' },
  EDUCATION: { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/25' },
  TRANSIT: { bg: 'bg-green-500/15', text: 'text-green-400', border: 'border-green-500/25' },
  PUBLIC_SAFETY: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/25' },
  HEALTHCARE: { bg: 'bg-pink-500/15', text: 'text-pink-400', border: 'border-pink-500/25' },
  JOBS: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/25' },
  ENVIRONMENT: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  CIVIL_RIGHTS: { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/25' },
  CITY_SERVICES: { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/25' },
  BUDGET: { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/25' },
  STUDENT: { bg: 'bg-violet-500/15', text: 'text-violet-400', border: 'border-violet-500/25' },
  OTHER: { bg: 'bg-zinc-700/30', text: 'text-zinc-400', border: 'border-zinc-600/30' },
}

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export function CategoryBadge({
  category,
  size = 'md',
  showIcon = true,
  className,
}: CategoryBadgeProps) {
  const meta = CIVIC_CATEGORIES.find((c) => c.value === category)
  if (!meta) return null

  const styles = categoryStyles[category] || categoryStyles.OTHER

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border font-medium',
        styles.bg,
        styles.text,
        styles.border,
        sizeClasses[size],
        className
      )}
    >
      {showIcon && meta.icon && (
        <span className="text-[10px] leading-none">{getEmoji(category)}</span>
      )}
      <span>{meta.label}</span>
    </div>
  )
}

function getEmoji(category: Category): string {
  const map: Record<string, string> = {
    HOUSING: '🏠', EDUCATION: '🎓', TRANSIT: '🚌',
    PUBLIC_SAFETY: '🛡️', HEALTHCARE: '❤️', JOBS: '💼',
    ENVIRONMENT: '🌿', CIVIL_RIGHTS: '⚖️', CITY_SERVICES: '🏙️',
    BUDGET: '💰', STUDENT: '📚', OTHER: '📋',
  }
  return map[category] || '📋'
}

interface CategoryBadgeListProps {
  categories: Category[]
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export function CategoryBadgeList({
  categories,
  max = 3,
  size = 'sm',
  showIcon = false,
  className,
}: CategoryBadgeListProps) {
  const displayCategories = categories.slice(0, max)
  const remainingCount = categories.length - max

  return (
    <div className={cn('flex flex-wrap items-center gap-1.5', className)}>
      {displayCategories.map((category) => (
        <CategoryBadge
          key={category}
          category={category}
          size={size}
          showIcon={showIcon}
        />
      ))}
      {remainingCount > 0 && (
        <span className="text-xs text-zinc-600">+{remainingCount}</span>
      )}
    </div>
  )
}
