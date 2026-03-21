'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CategoryBadge } from '@/components/civic/CategoryBadge'
import {
  TrendingUp,
  Eye,
  Bookmark,
  Heart,
  MessageCircle,
  Flame,
  Calendar,
} from 'lucide-react'

export default function ImpactPage() {
  const [impact, setImpact] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchImpact = async () => {
      try {
        const res = await fetch('/api/user/impact')
        const data = await res.json()
        if (data.success) setImpact(data.data)
      } catch (error) {
        console.error('Failed to fetch impact:', error)
      } finally {
        setIsLoading(false)
      }
    }
    fetchImpact()
  }, [])

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <div className="animate-pulse space-y-6">
          <div className="skeleton h-8 w-48" />
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-[var(--radius-lg)]" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="display mb-1" style={{ fontSize: 'var(--fs-2xl)', color: 'var(--co-text)' }}>
          Your Impact
        </h1>
        <p style={{ color: 'var(--co-text-3)' }}>
          Track your civic engagement and see how you&apos;re making a difference
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Eye}           label="Issues Viewed"    value={impact?.totals?.issuesViewed    || 0} />
        <StatCard icon={Bookmark}      label="Issues Saved"     value={impact?.totals?.issuesSaved     || 0} />
        <StatCard icon={Heart}         label="Issues Supported" value={impact?.totals?.issuesSupported || 0} />
        <StatCard icon={MessageCircle} label="Comments Posted"  value={impact?.totals?.commentsPosted  || 0} />
      </div>

      {/* Streak */}
      {impact?.streak > 0 && (
        <div
          className="mb-8 rounded-[var(--radius-lg)] p-6"
          style={{ background: 'var(--co-brand-bg)', border: '1px solid var(--co-brand-bg2)' }}
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ background: 'var(--co-brand)' }}
            >
              <Flame className="h-7 w-7 text-white" />
            </div>
            <div>
              <h3 className="display text-2xl font-bold" style={{ color: 'var(--co-brand)' }}>
                {impact.streak} Day Streak
              </h3>
              <p style={{ color: 'var(--co-text-2)' }}>
                You&apos;ve been engaged {impact.streak} {impact.streak === 1 ? 'day' : 'days'} in a row
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Category Distribution */}
        <div
          className="rounded-[var(--radius-lg)] p-6"
          style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
        >
          <h2 className="display mb-4" style={{ fontSize: 'var(--fs-lg)', color: 'var(--co-text)' }}>
            Categories You&apos;re Engaged With
          </h2>
          <div className="space-y-3">
            {impact?.categoryDistribution?.map((cat: any) => (
              <div key={cat.category} className="flex items-center gap-3">
                <CategoryBadge category={cat.category} size="sm" />
                <div className="flex-1">
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${(cat.count / impact.totals.actionsCompleted) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="text-sm font-medium" style={{ color: 'var(--co-text-2)' }}>
                  {cat.count}
                </span>
              </div>
            ))}
            {impact?.categoryDistribution?.length === 0 && (
              <p className="text-center" style={{ color: 'var(--co-text-3)' }}>
                Start engaging with issues to see your distribution
              </p>
            )}
          </div>
        </div>

        {/* Action Breakdown */}
        <div
          className="rounded-[var(--radius-lg)] p-6"
          style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
        >
          <h2 className="display mb-4" style={{ fontSize: 'var(--fs-lg)', color: 'var(--co-text)' }}>
            Action Breakdown
          </h2>
          <div className="space-y-3">
            {Object.entries(impact?.actionBreakdown || {}).map(([action, count]: any) => (
              <div key={action} className="flex items-center justify-between">
                <span className="text-sm font-medium" style={{ color: 'var(--co-text-2)' }}>
                  {action.replace('_', ' ')}
                </span>
                <span className="text-lg font-bold" style={{ color: 'var(--co-text)' }}>
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div
        className="mt-6 rounded-[var(--radius-lg)] p-6"
        style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
      >
        <h2 className="display mb-6" style={{ fontSize: 'var(--fs-lg)', color: 'var(--co-text)' }}>
          Recent Activity
        </h2>
        <div className="space-y-4">
          {impact?.recentActivity?.map((activity: any, i: number) => (
            <div
              key={i}
              className="flex items-start gap-4 pb-4 last:pb-0"
              style={{ borderBottom: '1px solid var(--co-border)' }}
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius)]"
                style={{ background: 'var(--co-brand-bg)', color: 'var(--co-brand)' }}
              >
                {getActionIcon(activity.action)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium" style={{ color: 'var(--co-text)' }}>
                  {getActionLabel(activity.action)}
                </p>
                <Link
                  href={`/issues/${activity.civicItem.slug}`}
                  className="truncate text-sm transition-colors hover:underline"
                  style={{ color: 'var(--co-brand)' }}
                >
                  {activity.civicItem.title}
                </Link>
                <p className="mt-0.5 text-xs" style={{ color: 'var(--co-text-3)' }}>
                  {formatDistanceToNow(new Date(activity.timestamp))}
                </p>
              </div>
            </div>
          ))}

          {impact?.recentActivity?.length === 0 && (
            <div
              className="rounded-[var(--radius)] p-12 text-center"
              style={{ background: 'var(--co-bg-3)' }}
            >
              <Calendar className="mx-auto mb-3 h-10 w-10" style={{ color: 'var(--co-text-3)' }} />
              <p className="text-lg font-medium" style={{ color: 'var(--co-text-2)' }}>
                No activity yet
              </p>
              <p className="mt-1 text-sm" style={{ color: 'var(--co-text-3)' }}>
                Start engaging with issues to track your impact
              </p>
              <Link href="/feed" className="btn btn-primary mt-5 text-sm">
                Explore Issues
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div
      className="rounded-[var(--radius-lg)] p-5"
      style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
    >
      <div
        className="mb-3 inline-flex rounded-[var(--radius)] p-2.5"
        style={{ background: 'var(--co-brand-bg)' }}
      >
        <Icon className="h-5 w-5" style={{ color: 'var(--co-brand)' }} />
      </div>
      <div className="display text-3xl" style={{ color: 'var(--co-text)' }}>{value}</div>
      <div className="text-sm" style={{ color: 'var(--co-text-3)' }}>{label}</div>
    </div>
  )
}

function getActionIcon(action: string) {
  const icons: Record<string, any> = {
    VIEW: Eye,
    SAVE: Bookmark,
    SUPPORT: Heart,
    COMMENT: MessageCircle,
  }
  const Icon = icons[action]
  return Icon ? <Icon className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />
}

function getActionLabel(action: string) {
  const labels: Record<string, string> = {
    VIEW: 'Viewed',
    SAVE: 'Saved',
    SUPPORT: 'Supported',
    COMMENT: 'Commented on',
    SHARE: 'Shared',
    CONTACT_REP: 'Contacted representative about',
    RSVP: 'RSVPed to',
    VOLUNTEER: 'Volunteered for',
    SIGN: 'Signed',
  }
  return labels[action] || action
}

function formatDistanceToNow(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  const intervals: [string, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, secs] of intervals) {
    const n = Math.floor(seconds / secs)
    if (n >= 1) return `${n} ${unit}${n > 1 ? 's' : ''} ago`
  }
  return 'Just now'
}
