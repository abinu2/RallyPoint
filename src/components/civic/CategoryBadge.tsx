import { Category } from '@prisma/client'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { cn } from '@/lib/utils/cn'

// Light-mode color schemes
const categoryStyles: Record<string, { bg: string; text: string; border: string }> = {
  HOUSING:      { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200' },
  EDUCATION:    { bg: 'bg-purple-50',  text: 'text-purple-700',  border: 'border-purple-200' },
  TRANSIT:      { bg: 'bg-green-50',   text: 'text-green-700',   border: 'border-green-200' },
  PUBLIC_SAFETY:{ bg: 'bg-red-50',     text: 'text-red-700',     border: 'border-red-200' },
  HEALTHCARE:   { bg: 'bg-pink-50',    text: 'text-pink-700',    border: 'border-pink-200' },
  JOBS:         { bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200' },
  ENVIRONMENT:  { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  CIVIL_RIGHTS: { bg: 'bg-indigo-50',  text: 'text-indigo-700',  border: 'border-indigo-200' },
  CITY_SERVICES:{ bg: 'bg-cyan-50',    text: 'text-cyan-700',    border: 'border-cyan-200' },
  BUDGET:       { bg: 'bg-yellow-50',  text: 'text-yellow-700',  border: 'border-yellow-200' },
  ZONING:       { bg: 'bg-orange-50',  text: 'text-orange-700',  border: 'border-orange-200' },
  OTHER:        { bg: 'bg-stone-50',   text: 'text-stone-600',   border: 'border-stone-200' },
}

const emojiMap: Record<string, string> = {
  HOUSING: '🏠', EDUCATION: '🎓', TRANSIT: '🚌',
  PUBLIC_SAFETY: '🛡️', HEALTHCARE: '❤️', JOBS: '💼',
  ENVIRONMENT: '🌿', CIVIL_RIGHTS: '⚖️', CITY_SERVICES: '🏙️',
  BUDGET: '💰', ZONING: '📍', OTHER: '📋',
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
      {showIcon && (
        <span className="text-[10px] leading-none">{emojiMap[category] || '📋'}</span>
      )}
      <span>{meta.label}</span>
    </div>
  )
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
        <span className="text-xs text-co-text-3">+{remainingCount}</span>
      )}
    </div>
  )
}
