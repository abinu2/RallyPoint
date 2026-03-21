'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CivicItemCard, CivicItemCardSkeleton } from '@/components/civic/CivicItemCard'
import { Category, CivicItemType, EngagementAction } from '@prisma/client'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { SlidersHorizontal, Sparkles, TrendingUp, Clock, Star, ArrowUpDown } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const SORT_OPTIONS = [
  { value: 'deadline', label: 'Deadline', icon: Clock },
  { value: 'newest', label: 'Newest', icon: Sparkles },
  { value: 'trending', label: 'Trending', icon: TrendingUp },
  { value: 'support', label: 'Top Supported', icon: Star },
]

const TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: 'PETITION', label: 'Petition' },
  { value: 'BALLOT_INITIATIVE', label: 'Ballot Initiative' },
  { value: 'STATE_BILL', label: 'State Bill' },
  { value: 'CITY_POLICY', label: 'City Policy' },
  { value: 'ORDINANCE', label: 'Ordinance' },
  { value: 'PUBLIC_HEARING', label: 'Public Hearing' },
  { value: 'SCHOOL_BOARD', label: 'School Board' },
]

export default function FeedPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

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
      {/* Page header */}
      <div className="border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Your Feed</h1>
              {!isLoading && (
                <p className="mt-0.5 text-sm text-zinc-500">
                  {totalCount} {totalCount === 1 ? 'issue' : 'issues'}
                  {category && ` · ${CIVIC_CATEGORIES.find((c) => c.value === category)?.label}`}
                </p>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                'flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200',
                showFilters || activeFiltersCount > 0
                  ? 'border-orange-500/40 bg-orange-500/10 text-orange-400'
                  : 'border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:border-white/[0.14] hover:text-zinc-200'
              )}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {activeFiltersCount > 0 && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {/* Sort pills - always visible */}
          <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <ArrowUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
            {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => updateFilter('sort', value)}
                className={cn(
                  'chip shrink-0',
                  sort === value && 'chip-active'
                )}
              >
                <Icon className="h-3 w-3" />
                {label}
              </button>
            ))}
          </div>

          {/* Filter panel */}
          {showFilters && (
            <div className="mt-4 animate-slide-up space-y-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              {/* Category filter */}
              <div>
                <p className="section-label mb-2">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => updateFilter('category', null)}
                    className={cn('chip', !category && 'chip-active')}
                  >
                    All
                  </button>
                  {CIVIC_CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => updateFilter('category', category === cat.value ? null : cat.value)}
                      className={cn('chip', category === cat.value && 'chip-active')}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type filter */}
              <div>
                <p className="section-label mb-2">Type</p>
                <div className="flex flex-wrap gap-1.5">
                  {TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => updateFilter('type', type === opt.value ? null : opt.value || null)}
                      className={cn('chip', type === (opt.value || null) && 'chip-active')}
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
                  className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-6">
        {/* Grid */}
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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-zinc-900/50 py-20 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.04]">
              <SlidersHorizontal className="h-6 w-6 text-zinc-600" />
            </div>
            <h3 className="mb-1.5 font-semibold text-zinc-200">No issues found</h3>
            <p className="text-sm text-zinc-500">Try adjusting your filters or check back for new issues</p>
            {activeFiltersCount > 0 && (
              <button
                onClick={() => router.push('/feed')}
                className="mt-5 btn-secondary text-sm"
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
              className="btn-secondary px-8 py-2.5"
            >
              Load More Issues
            </button>
          </div>
        )}

        {/* Loading more */}
        {isLoading && items.length > 0 && (
          <div className="mt-8 flex justify-center gap-2">
            <div className="h-1 w-1 animate-bounce rounded-full bg-zinc-600" style={{ animationDelay: '0ms' }} />
            <div className="h-1 w-1 animate-bounce rounded-full bg-zinc-600" style={{ animationDelay: '150ms' }} />
            <div className="h-1 w-1 animate-bounce rounded-full bg-zinc-600" style={{ animationDelay: '300ms' }} />
          </div>
        )}
      </div>
    </div>
  )
}
