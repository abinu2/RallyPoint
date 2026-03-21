'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { LayoutDashboard, Shield, Users, FileText, AlertTriangle, TrendingUp } from 'lucide-react'

interface DashboardStats {
  pendingFlags: number
  totalUsers: number
  totalIssues: number
  totalComments: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchStats() {
      try {
        const [moderationRes, civicRes] = await Promise.all([
          fetch('/api/admin/moderation?status=PENDING&pageSize=1'),
          fetch('/api/civic-items?pageSize=1'),
        ])

        const [modData, civicData] = await Promise.all([
          moderationRes.json(),
          civicRes.json(),
        ])

        setStats({
          pendingFlags: modData.success ? modData.pagination?.totalCount ?? 0 : 0,
          totalUsers: 0,
          totalIssues: civicData.success ? civicData.pagination?.totalCount ?? 0 : 0,
          totalComments: 0,
        })
      } catch {
        // stats unavailable
      } finally {
        setIsLoading(false)
      }
    }

    fetchStats()
  }, [])

  const statCards = [
    {
      label: 'Pending Flags',
      value: stats?.pendingFlags ?? '—',
      icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      href: '/admin/moderation',
    },
    {
      label: 'Civic Issues',
      value: stats?.totalIssues ?? '—',
      icon: FileText,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      href: '/discover',
    },
    {
      label: 'Users',
      value: '—',
      icon: Users,
      color: 'text-green-600',
      bg: 'bg-green-50',
      href: null,
    },
    {
      label: 'Engagement',
      value: '—',
      icon: TrendingUp,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      href: null,
    },
  ]

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <LayoutDashboard className="h-7 w-7 text-slate-700" />
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        </div>
        <p className="mt-1 text-slate-600">Platform overview and quick actions</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon
          const inner = (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {isLoading ? (
                      <span className="inline-block h-8 w-12 animate-pulse rounded bg-slate-100" />
                    ) : (
                      card.value
                    )}
                  </p>
                </div>
                <div className={`rounded-lg p-2 ${card.bg}`}>
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
              </div>
            </div>
          )

          return card.href ? (
            <Link key={card.label} href={card.href} className="block hover:opacity-90">
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/moderation"
          className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 hover:border-orange-300 hover:bg-orange-50 transition-colors"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-100">
            <Shield className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Content Moderation</h3>
            <p className="text-sm text-slate-600">Review flagged comments and content</p>
          </div>
        </Link>

        <Link
          href="/discover"
          className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 hover:border-orange-300 hover:bg-orange-50 transition-colors"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-100">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Browse Issues</h3>
            <p className="text-sm text-slate-600">View all civic issues on the platform</p>
          </div>
        </Link>
      </div>
    </div>
  )
}
