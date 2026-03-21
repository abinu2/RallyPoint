'use client'

import Link from 'next/link'
import { Category, CivicItemType, CivicItemStatus, JurisdictionLevel, EngagementAction } from '@prisma/client'
import { CategoryBadge } from './CategoryBadge'
import { SupportBar } from './SupportBar'
import { DeadlineChip } from './DeadlineChip'
import { QuickActions } from './QuickActions'
import { cn } from '@/lib/utils/cn'
import { truncate } from '@/lib/utils/format'
import { MessageCircle, BadgeCheck } from 'lucide-react'

export interface CivicItemCardData {
  id: string
  title: string
  slug: string
  categories: Category[]
  type: CivicItemType
  status: CivicItemStatus
  jurisdictionTags: string[]
  jurisdictionLevel: JurisdictionLevel
  summary: string
  deadline: Date | null
  currentSupport: number
  targetSupport: number | null
  allowsOnlineSignature: boolean
  tags: string[]
  districtIds: string[]
  latitude: number | null
  longitude: number | null
  commentCount?: number
  engagementCount?: number
  userActions?: EngagementAction[]
}

interface CivicItemCardProps {
  item: CivicItemCardData
  onEngage?: (action: EngagementAction) => Promise<void>
  className?: string
}

export function CivicItemCard({ item, onEngage, className }: CivicItemCardProps) {
  const primaryCategory = item.categories[0]
  const jurisdiction = item.jurisdictionTags[0] || 'Local'

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-[var(--radius-lg)]',
        'border border-co-border bg-co-bg transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-co-border-2 hover:shadow-card-hover',
        className
      )}
    >
      <div className="flex flex-1 flex-col p-5">
        {/* Meta row */}
        <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
          {primaryCategory && <CategoryBadge category={primaryCategory} size="sm" />}

          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ background: 'var(--co-bg-3)', color: 'var(--co-text-3)', border: '1px solid var(--co-border)' }}
          >
            {jurisdiction}
          </span>
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
            style={{ background: 'var(--co-bg-3)', color: 'var(--co-text-3)', border: '1px solid var(--co-border)' }}
          >
            {item.type.replace(/_/g, ' ')}
          </span>

          {item.status === 'ACTIVE' && (
            <div className="ml-auto flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--co-success)' }}>
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified
            </div>
          )}
        </div>

        {/* Title */}
        <Link href={`/issues/${item.slug}`} className="group/title mb-2 block">
          <h3
            className="line-clamp-2 text-[15px] font-semibold leading-snug transition-colors duration-200 text-co-text group-hover/title:text-co-brand"
          >
            {item.title}
          </h3>
        </Link>

        {/* Summary */}
        <p className="mb-4 line-clamp-3 flex-1 text-[13px] leading-relaxed text-co-text-3">
          {truncate(item.summary, 180)}
        </p>

        {/* Deadline */}
        {item.deadline && (
          <div className="mb-3.5">
            <DeadlineChip deadline={item.deadline} />
          </div>
        )}

        {/* Support bar */}
        {item.targetSupport && (
          <div className="mb-4">
            <SupportBar
              currentSupport={item.currentSupport}
              targetSupport={item.targetSupport}
              animated
            />
          </div>
        )}

        {/* Bottom actions */}
        <div
          className="flex items-center justify-between border-t pt-4 border-co-border"
        >
          <QuickActions
            civicItemId={item.id}
            civicItemSlug={item.slug}
            currentSupport={item.currentSupport}
            userActions={item.userActions}
            onEngage={onEngage}
          />

          {item.commentCount !== undefined && item.commentCount > 0 && (
            <Link
              href={`/issues/${item.slug}#comments`}
              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-co-text-3 transition-colors hover:text-co-text"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>{item.commentCount}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Online signature badge */}
      {item.allowsOnlineSignature && (
        <div
          className="absolute right-3 top-4 rounded-full px-2.5 py-1 text-[10px] font-medium"
          style={{
            background: 'var(--co-brand-bg)',
            border: '1px solid var(--co-brand-bg2)',
            color: 'var(--co-brand)',
          }}
        >
          Sign online
        </div>
      )}
    </article>
  )
}

/**
 * Skeleton loader for CivicItemCard
 */
export function CivicItemCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-[var(--radius-lg)] border border-co-border bg-co-bg"
    >
      <div className="p-5">
        {/* Meta */}
        <div className="mb-3.5 flex items-center gap-2">
          <div className="skeleton h-5 w-20 rounded-full" />
          <div className="skeleton h-5 w-16 rounded-full" />
          <div className="skeleton h-5 w-20 rounded-full" />
        </div>
        {/* Title */}
        <div className="mb-2 skeleton h-5 w-4/5 rounded-lg" />
        <div className="mb-4 skeleton h-5 w-2/3 rounded-lg" />
        {/* Summary */}
        <div className="mb-2 skeleton h-3.5 w-full rounded" />
        <div className="mb-2 skeleton h-3.5 w-5/6 rounded" />
        <div className="mb-4 skeleton h-3.5 w-3/4 rounded" />
        {/* Progress */}
        <div className="mb-4 skeleton h-1.5 w-full rounded-full" />
        {/* Actions */}
        <div className="flex gap-2 border-t border-co-border pt-4">
          <div className="skeleton h-7 w-16 rounded-lg" />
          <div className="skeleton h-7 w-16 rounded-lg" />
          <div className="skeleton h-7 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  )
}
