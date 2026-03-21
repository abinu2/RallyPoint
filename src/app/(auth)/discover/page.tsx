'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { CivicItemCard, CivicItemCardSkeleton } from '@/components/civic/CivicItemCard'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { Search, Filter, Map, LayoutGrid } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import dynamic from 'next/dynamic'
import type { Category } from '@prisma/client'

// Dynamically import map to avoid SSR issues with Leaflet
const IssueMap = dynamic(
  () => import('@/components/maps/IssueMap').then((m) => m.IssueMap),
  { ssr: false, loading: () => <div className="flex h-[500px] items-center justify-center rounded-xl" style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}><p style={{ color: 'var(--co-text-3)' }}>Loading map…</p></div> }
)
const MapLegend = dynamic(
  () => import('@/components/maps/IssueMap').then((m) => m.MapLegend),
  { ssr: false }
)

type ViewMode = 'list' | 'map'

export default function DiscoverPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [items, setItems] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [totalCount, setTotalCount] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('list')
  const [search, setSearch] = useState(searchParams.get('q') || '')

  const category = searchParams.get('category') as Category | null

  const fetchItems = async () => {
    setIsLoading(true)
    const params = new URLSearchParams()
    if (category) params.set('category', category)
    if (search) params.set('search', search)
    params.set('pageSize', '40')

    try {
      const res = await fetch(`/api/civic-items?${params}`)
      const data = await res.json()
      if (data.success) {
        setItems(data.data)
        setTotalCount(data.pagination?.totalCount || 0)
      }
    } catch (error) {
      console.error('Failed to fetch:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchItems()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, searchParams.get('q')])

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (value) params.set(key, value)
    else params.delete(key)
    router.push(`/discover?${params.toString()}`)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateFilter('q', search || null)
  }

  return (
    <div className="min-h-screen">
      {/* Page header */}
      <div className="mb-6 px-4 pt-8 md:px-6">
        <h1 className="display mb-1" style={{ fontSize: 'var(--fs-xl)', color: 'var(--co-text)' }}>
          Discover Issues
        </h1>
        <p style={{ color: 'var(--co-text-3)' }}>
          Explore civic issues across Tempe, Phoenix, and Maricopa County
        </p>
      </div>

      <div className="px-4 md:px-6">
        {/* Search + view toggle */}
        <div className="mb-5 flex items-center gap-3">
        <form onSubmit={handleSearch} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--co-text-3)' }} />
          <input
            type="text"
            placeholder="Search issues, topics, bills…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="field w-full py-2 pl-9 pr-4"
          />
        </form>

        {/* View toggle */}
        <div
          className="flex items-center rounded-lg p-0.5"
          style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}
        >
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
              viewMode === 'list'
                ? 'text-white'
                : ''
            )}
            style={viewMode === 'list' ? { background: 'var(--co-brand)' } : { color: 'var(--co-text-3)' }}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            List
          </button>
          <button
            onClick={() => setViewMode('map')}
            className={cn(
              'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all',
              viewMode === 'map'
                ? 'text-white'
                : ''
            )}
            style={viewMode === 'map' ? { background: 'var(--co-brand)' } : { color: 'var(--co-text-3)' }}
          >
            <Map className="h-3.5 w-3.5" />
            Map
          </button>
        </div>
      </div>

      {/* Category pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => updateFilter('category', null)}
          className={cn('pill', !category && 'pill-active')}
        >
          All
        </button>
        {CIVIC_CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => updateFilter('category', cat.value)}
            className={cn('pill', category === cat.value && 'pill-active')}
          >
            {cat.icon} {cat.label}
          </button>
        ))}
      </div>

      {/* Count */}
      {!isLoading && (
        <p className="mb-4 text-sm" style={{ color: 'var(--co-text-3)' }}>
          {totalCount} {totalCount === 1 ? 'issue' : 'issues'} found
          {category && ` in ${CIVIC_CATEGORIES.find(c => c.value === category)?.label}`}
        </p>
      )}

      {/* Map view */}
      {viewMode === 'map' && (
        <div className="mb-6">
          <IssueMap
            items={items}
            height="500px"
            className="mb-3"
            onItemClick={(slug) => router.push(`/issues/${slug}`)}
          />
          <MapLegend />
        </div>
      )}

      {/* List view */}
      {viewMode === 'list' && (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {isLoading && items.length === 0 &&
              Array.from({ length: 6 }).map((_, i) => <CivicItemCardSkeleton key={i} />)}
            {items.map((item) => (
              <CivicItemCard key={item.id} item={item} />
            ))}
          </div>

          {!isLoading && items.length === 0 && (
            <div
              className="rounded-xl p-12 text-center"
              style={{ border: '2px dashed var(--co-border)', background: 'var(--co-bg-2)' }}
            >
              <Filter className="mx-auto mb-4 h-10 w-10" style={{ color: 'var(--co-text-3)' }} />
              <h3 className="mb-2 text-lg font-semibold" style={{ color: 'var(--co-text)' }}>
                No issues found
              </h3>
              <p style={{ color: 'var(--co-text-3)' }}>
                Try a different category or check back soon
              </p>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  )
}
