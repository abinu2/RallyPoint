'use client'

import { useEffect, useRef } from 'react'
import { MapPin } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

// Import Leaflet CSS — works in client components with Next.js App Router
import 'leaflet/dist/leaflet.css'

interface MapItem {
  id: string
  title: string
  slug: string
  summary: string
  latitude: number | null
  longitude: number | null
  categories: string[]
  type: string
  deadline?: string | null
  currentSupport?: number
}

interface IssueMapProps {
  items: MapItem[]
  center?: [number, number]
  zoom?: number
  className?: string
  height?: string
  onItemClick?: (slug: string) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  HOUSING: '#f97316',
  EDUCATION: '#3b82f6',
  TRANSIT: '#8b5cf6',
  PUBLIC_SAFETY: '#ef4444',
  HEALTHCARE: '#ec4899',
  JOBS: '#f59e0b',
  ENVIRONMENT: '#22c55e',
  CIVIL_RIGHTS: '#14b8a6',
  CITY_SERVICES: '#6366f1',
  BUDGET: '#a855f7',
  ZONING: '#84cc16',
  OTHER: '#94a3b8',
}

// Default center: Tempe, AZ
const DEFAULT_CENTER: [number, number] = [33.4255, -111.9400]
const DEFAULT_ZOOM = 12

export function IssueMap({
  items,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  className,
  height = '400px',
  onItemClick,
}: IssueMapProps) {
  const mapRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !containerRef.current) return
    if (mapRef.current) return

    import('leaflet').then((L) => {
      if (!containerRef.current || mapRef.current) return

      // Fix default icon paths broken by webpack
      // @ts-ignore
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      const map = L.map(containerRef.current, {
        center,
        zoom,
        zoomControl: true,
        scrollWheelZoom: false, // better UX on desktop — require ctrl+scroll
      })

      mapRef.current = map

      // OpenStreetMap tiles (free, no token required)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      const mappableItems = items.filter((i) => i.latitude != null && i.longitude != null)

      mappableItems.forEach((item) => {
        const category = item.categories[0] || 'OTHER'
        const color = CATEGORY_COLORS[category] || CATEGORY_COLORS.OTHER

        const icon = L.divIcon({
          className: '',
          html: `<div style="width:26px;height:26px;background:${color};border:2.5px solid white;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);cursor:pointer">
            <svg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='white'><path d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/></svg>
          </div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 26],
          popupAnchor: [0, -28],
        })

        const marker = L.marker([item.latitude!, item.longitude!], { icon })

        const deadlineHtml = item.deadline
          ? `<p style="font-size:11px;color:#64748b;margin:3px 0 0">Deadline: ${new Date(item.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>`
          : ''

        const supportHtml = item.currentSupport
          ? `<p style="font-size:11px;color:#64748b;margin:2px 0 0">♥ ${item.currentSupport.toLocaleString()} supporters</p>`
          : ''

        marker.bindPopup(`
          <div style="min-width:190px;max-width:250px;font-family:system-ui,sans-serif;padding:2px">
            <div style="display:flex;align-items:center;gap:5px;margin-bottom:5px">
              <div style="width:7px;height:7px;border-radius:50%;background:${color};flex-shrink:0"></div>
              <span style="font-size:10px;text-transform:uppercase;color:#64748b;letter-spacing:0.06em;font-weight:600">${category.replace('_', ' ')}</span>
            </div>
            <p style="font-weight:700;font-size:13px;margin:0 0 5px;color:#0f172a;line-height:1.35">${item.title.length > 75 ? item.title.slice(0, 75) + '…' : item.title}</p>
            <p style="font-size:11px;color:#475569;margin:0 0 4px;line-height:1.45">${item.summary.slice(0, 110)}…</p>
            ${deadlineHtml}${supportHtml}
            ${item.slug ? `<a href="/issues/${item.slug}" style="display:inline-block;margin-top:8px;padding:5px 12px;background:${color};color:white;border-radius:8px;font-size:11px;font-weight:700;text-decoration:none">View Issue →</a>` : ''}
          </div>
        `, { maxWidth: 270 })

        if (onItemClick && item.slug) {
          marker.on('click', () => onItemClick(item.slug))
        }

        marker.addTo(map)
      })

      // Fit to bounds if multiple markers
      if (mappableItems.length > 1) {
        try {
          const bounds = L.latLngBounds(
            mappableItems.map((i) => [i.latitude!, i.longitude!] as [number, number])
          )
          map.fitBounds(bounds, { padding: [48, 48], maxZoom: 14 })
        } catch {}
      } else if (mappableItems.length === 1) {
        map.setView([mappableItems[0].latitude!, mappableItems[0].longitude!], 15)
      }
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={cn('overflow-hidden rounded-xl', className)} style={{ height }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

// Legend component
export function MapLegend() {
  const visibleCategories = [
    { key: 'HOUSING', label: 'Housing' },
    { key: 'EDUCATION', label: 'Education' },
    { key: 'TRANSIT', label: 'Transit' },
    { key: 'PUBLIC_SAFETY', label: 'Public Safety' },
    { key: 'ENVIRONMENT', label: 'Environment' },
    { key: 'OTHER', label: 'Other' },
  ]
  return (
    <div
      className="flex flex-wrap gap-x-3 gap-y-1.5 rounded-lg px-3 py-2"
      style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
    >
      {visibleCategories.map(({ key, label }) => (
        <div key={key} className="flex items-center gap-1.5">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: CATEGORY_COLORS[key] }}
          />
          <span className="text-xs" style={{ color: 'var(--co-text-3)' }}>{label}</span>
        </div>
      ))}
    </div>
  )
}

// Compact preview for issue detail page
export function IssueMapPreview({
  latitude,
  longitude,
  title,
  category,
  className,
}: {
  latitude: number
  longitude: number
  title: string
  category?: string
  className?: string
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center gap-1.5">
        <MapPin className="h-3.5 w-3.5" style={{ color: 'var(--co-brand)' }} />
        <span className="label">Location</span>
      </div>
      <IssueMap
        items={[{
          id: 'preview',
          title,
          slug: '',
          summary: '',
          latitude,
          longitude,
          categories: category ? [category] : [],
          type: 'OTHER',
        }]}
        center={[latitude, longitude]}
        zoom={14}
        height="200px"
        className="shadow-card"
      />
    </div>
  )
}
