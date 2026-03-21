'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CivicItemCard, CivicItemCardSkeleton } from '@/components/civic/CivicItemCard'
import { Category, CivicItemType, EngagementAction } from '@prisma/client'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { SlidersHorizontal, Sparkles, TrendingUp, Clock, Star, ArrowUpDown, X } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline',     icon: Clock },
  { value: 'newest',   label: 'Newest',       icon: Sparkles },
  { value: 'trending', label: 'Trending',     icon: TrendingUp },
  { value: 'support',  label: 'Top Supported', icon: Star },
]

const TYPE_OPTIONS = [
  { value: '',                label: 'All Types' },
  { value: 'PETITION',        label: 'Petition' },
  { value: 'BALLOT_INITIATIVE', label: 'Ballot Initiative' },
  { value: 'STATE_BILL',      label: 'State Bill' },
  { value: 'CITY_POLICY',     label: 'City Policy' },
  { value: 'ORDINANCE',       label: 'Ordinance' },
  { value: 'PUBLIC_HEARING',  label: 'Public Hearing' },
  { value: 'SCHOOL_BOARD',    label: 'School Board' },
]

export default function FeedPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  const category = searchParams.get('category') as Category | null
  const type = searchParams.get('type') as CivicItemType | null
  const sort = searchParams.get('sort') || 'deadline'

  const fetchItems = async (pageNum: number = 1) => {
    setIsLoading(true)
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (type) params.set('type', type)
    params.set('sort', sort)
    params.set('page', pageNum.toString())
    params.set('pageSize', '12')

    try {
      const res = await fetch(`/api/civic-items?${params}`)
      const data = await res.json()
      if (data.success) {
        if (pageNum === 1) setItems(data.data)
        else setItems((prev) => [...prev, ...data.data])
        setTotalCount(data.pagination.totalCount)
        setHasMore(data.pagination.hasMore)
      }
    } catch (error) {
      console.error('Failed to fetch items:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setPage(1)
    fetchItems(1)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, type, sort])

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    fetchItems(nextPage)
  }

  const handleEngage = async (itemId: string, action: EngagementAction) => {
    const item = items.find((i) => i.id === itemId)
    if (!item) return
    try {
      const res = await fetch(`/api/civic-items/${item.slug}/engage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const data = await res.json()
      if (data.success) {
        setItems((prev) =>
          prev.map((i) =>
            i.id === itemId
              ? { ...i, currentSupport: data.data.currentSupport || i.currentSupport, userActions: data.data.userEngagement?.actions || [] }
              : i
          )
        )
      }
    } catch (error) {
      console.error('Engagement failed:', error)
      throw error
    }
  }

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/feed?${params.toString()}`)
  }

  const activeFiltersCount = [category, type].filter(Boolean).length

  return (
    <div className="min-h-screen">
      {/* ── Page header ── */}
      <div
        className="border-b border-co-border"
        style={{ background: 'color-mix(in oklch, var(--co-bg) 95%, transparent)', backdropFilter: 'blur(12px)' }}
      >
        <div className="mx-auto max-w-6xl px-4 py-5 md:px-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1
                className="display"
                style={{ fontSize: 'var(--fs-xl)', color: 'var(--co-text)' }}
              >
                Your Feed
              </h1>
              {!isLoading && (
                <p className="mt-0.5 text-sm text-co-text-3">
                  {totalCount} {totalCount === 1 ? 'issue' : 'issues'}
                  {category && ` · ${CIVIC_CATEGORIES.find((c) => c.value === category)?.label}`}
                </p>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'flex items-center gap-2 rounded-[var(--radius)] border px-3.5 py-2 text-sm font-medium transition-all duration-200',
              )}
              style={showFilters || activeFiltersCount > 0
                ? { background: 'var(--co-brand-bg)', borderColor: 'var(--co-brand-bg2)', color: 'var(--co-brand)' }
                : { background: 'var(--co-bg-3)', borderColor: 'var(--co-border)', color: 'var(--co-text-2)' }
              }
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span
                  className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ background: 'var(--co-brand)' }}
                >
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort pills */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-co-text-3" />
            {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => updateFilter('sort', value)}
                className={cn('pill shrink-0', sort === value && 'pill-active')}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Filter panel — progressive disclosure */}
          {showFilters && (
            <div
              className="mt-4 animate-slide-up space-y-4 rounded-[var(--radius-lg)] p-4"
              style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
            >
              {/* Category filter */}
              <div>
                <p className="label mb-2.5">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => updateFilter('category', null)}
                    className={cn('pill', !category && 'pill-active')}
                  >
                    All
                  </button>
                  {CIVIC_CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => updateFilter('category', category === cat.value ? null : cat.value)}
                      className={cn('pill', category === cat.value && 'pill-active')}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type filter */}
              <div>
                <p className="label mb-2.5">Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateFilter('type', type === opt.value ? null : opt.value || null)}
                      className={cn('pill', type === (opt.value || null) && 'pill-active')}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear */}
              {activeFiltersCount > 0 && (
                <button
                  onClick={() => {
                    router.push('/feed')
                    setShowFilters(false)
                  }}
                  className="flex items-center gap-1.5 text-xs text-co-text-3 transition-colors hover:text-co-text"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <CivicItemCard
              key={item.id}
              item={item}
              onEngage={(action) => handleEngage(item.id, action)}
            />
          ))}

          {isLoading && items.length === 0 &&
            Array.from({ length: 6 }).map((_, i) => <CivicItemCardSkeleton key={i} />)
          }
        </div>

        {/* Empty state */}
        {!isLoading && items.length === 0 && (
          <div
            className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-co-border bg-co-bg-2 py-20 text-center"
          >
            <div
              className="mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius)]"
              style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}
            >
              <SlidersHorizontal className="h-5 w-5 text-co-text-3" />
            </div>
            <h3 className="mb-1.5 font-semibold text-co-text">No issues found</h3>
            <p className="text-sm text-co-text-3">Try adjusting your filters or check back for new issues</p>
            {activeFiltersCount > 0 && (
              <button
                onClick={() => router.push('/feed')}
                className="btn btn-secondary mt-5 text-sm"
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* Load more */}
        {!isLoading && hasMore && items.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleLoadMore}
              className="btn btn-secondary px-8"
            >
              Load More Issues
            </button>
          </div>
        )}

        {/* Loading more indicator */}
        {isLoading && items.length > 0 && (
          <div className="mt-8 flex justify-center gap-1.5">
            {[0, 150, 300].map((delay) => (
              <div
                key={delay}
                className="h-1.5 w-1.5 animate-bounce rounded-full"
                style={{ background: 'var(--co-border-2)', animationDelay: `${delay}ms` }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
