'use client'

import Image from 'next/image'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils/cn'
import {
  Home,
  Compass,
  TrendingUp,
  Bookmark,
  User,
  Shield,
  Menu,
  X,
  MapPin,
} from 'lucide-react'
import { UserRole } from '@prisma/client'
import { NotificationBell } from '@/components/layout/NotificationBell'

interface NavItem {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  label: string
  href: string
  requiresRole?: UserRole[]
}

interface AppShellProps {
  user?: {
    id: string
    displayName: string
    avatarUrl: string | null
    role: UserRole
    primaryAddress?: {
      city: string
      state: string
    } | null
  }
  children: React.ReactNode
}

const WordmarkLogo = ({ size = 'md' }: { size?: 'sm' | 'md' }) => (
  <div className="flex items-center gap-2.5">
    <div
      className={cn(
        'flex items-center justify-center rounded-xl',
        size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
      )}
      style={{ background: 'var(--co-brand)' }}
    >
      <svg
        className={cn('text-white', size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')}
        fill="currentColor"
        viewBox="0 0 16 16"
        aria-hidden="true"
      >
        <path d="M8.5 1 4 9h4.5L7 15l6-8H8.5L10 1z" />
      </svg>
    </div>
    <span
      className={cn('font-bold tracking-tight', size === 'sm' ? 'text-[14px]' : 'text-[15px]')}
      style={{ color: 'var(--co-text)' }}
    >
      RallyPoint
    </span>
  </div>
)

export function AppShell({ user, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  const navItems: NavItem[] = [
    { icon: Home,       label: 'Feed',     href: '/feed' },
    { icon: Compass,    label: 'Discover', href: '/discover' },
    { icon: TrendingUp, label: 'Impact',   href: '/impact' },
    { icon: Bookmark,   label: 'Saved',    href: '/saved' },
    { icon: User,       label: 'Profile',  href: '/profile' },
  ]

  const adminNavItems: NavItem[] = [
    {
      icon: Shield,
      label: 'Moderation',
      href: '/admin/moderation',
      requiresRole: ['MODERATOR', 'ADMIN'],
    },
  ]

  const visibleAdminItems = adminNavItems.filter((item) =>
    item.requiresRole?.includes(user?.role as UserRole)
  )

  const isActive = (href: string) => {
    if (href === '/feed') return pathname === '/feed' || pathname === '/'
    return pathname?.startsWith(href)
  }

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      {/* User mini-card */}
      {user && (
        <div
          className="mx-3 mb-4 mt-2 rounded-[var(--radius)] p-3"
          style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white"
              style={{ background: 'var(--co-brand)' }}
            >
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={user.displayName}
                  fill
                  sizes="32px"
                  className="object-cover"
                />
              ) : (
                user.displayName[0]?.toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-semibold"
                style={{ color: 'var(--co-text)' }}
              >
                {user.displayName}
              </p>
              {user.primaryAddress ? (
                <div className="flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5" style={{ color: 'var(--co-text-3)' }} />
                  <p className="truncate text-xs" style={{ color: 'var(--co-text-3)' }}>
                    {user.primaryAddress.city}
                  </p>
                </div>
              ) : (
                <p className="text-xs" style={{ color: 'var(--co-text-3)' }}>
                  Set your location
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-3">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn('nav-item group relative pl-5', active && 'nav-item-active')}
            >
              {/* Active left bar */}
              {active && (
                <span
                  className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full"
                  style={{ background: 'var(--co-brand)' }}
                />
              )}
              <Icon
                className="h-4 w-4 shrink-0"
                style={{ color: active ? 'var(--co-brand)' : undefined }}
              />
              <span>{item.label}</span>
            </Link>
          )
        })}

        {/* Admin section */}
        {visibleAdminItems.length > 0 && (
          <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--co-border)' }}>
            <p className="label mb-2 px-2">Admin</p>
            {visibleAdminItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn('nav-item relative pl-5', active && 'nav-item-active')}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full"
                      style={{ background: 'var(--co-brand)' }}
                    />
                  )}
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      {/* Bottom area */}
      <div className="p-3">
        <div
          className="rounded-[var(--radius)] p-3"
          style={{
            background: 'var(--co-brand-bg)',
            border: '1px solid var(--co-brand-bg2)',
          }}
        >
          <p className="text-xs font-medium" style={{ color: 'var(--co-brand)' }}>
            🌵 Tempe · Phoenix · Maricopa
          </p>
          <p className="mt-0.5 text-xs" style={{ color: 'var(--co-text-3)' }}>
            Serving Arizona communities
          </p>
        </div>
      </div>
    </>
  )

  return (
    <div className="flex min-h-screen bg-co-bg">

      {/* ── Desktop Sidebar ── */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-60 lg:flex-col">
        <div
          className="flex flex-grow flex-col overflow-y-auto"
          style={{ borderRight: '1px solid var(--co-border)', background: 'var(--co-bg)' }}
        >
          {/* Logo */}
          <div className="flex h-14 items-center px-5">
            <WordmarkLogo />
          </div>

          <SidebarContent />
        </div>
      </aside>

      {/* ── Mobile Overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'color-mix(in oklch, var(--co-bg-inv) 40%, transparent)', backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Mobile Sidebar ── */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 lg:hidden',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        style={{
          background: 'var(--co-bg)',
          borderRight: '1px solid var(--co-border)',
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div className="flex h-full flex-col">
          <div
            className="flex h-14 items-center justify-between px-4"
            style={{ borderBottom: '1px solid var(--co-border)' }}
          >
            <WordmarkLogo size="sm" />
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 transition-colors"
              style={{ color: 'var(--co-text-3)' }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <SidebarContent onNavigate={() => setSidebarOpen(false)} />
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex flex-1 flex-col lg:pl-60">

        {/* Mobile top bar */}
        <header
          className="sticky top-0 z-30 flex h-14 items-center justify-between px-4 lg:hidden"
          style={{
            borderBottom: '1px solid var(--co-border)',
            background: 'color-mix(in oklch, var(--co-bg) 92%, transparent)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 transition-colors"
            style={{ color: 'var(--co-text-3)' }}
          >
            <Menu className="h-5 w-5" />
          </button>

          <WordmarkLogo size="sm" />

          <NotificationBell />
        </header>

        {/* Page content */}
        <main className="flex-1 pb-20 lg:pb-0 page-enter">{children}</main>

        {/* Mobile bottom nav */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-30 lg:hidden"
          style={{
            borderTop: '1px solid var(--co-border)',
            background: 'color-mix(in oklch, var(--co-bg) 95%, transparent)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div className="flex items-center justify-around px-2 py-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center gap-1 rounded-xl px-3 py-2 transition-all duration-200"
                  style={{ color: active ? 'var(--co-brand)' : 'var(--co-text-3)' }}
                >
                  <div
                    className="flex h-6 w-6 items-center justify-center rounded-lg transition-all duration-200"
                    style={{ background: active ? 'var(--co-brand-bg)' : undefined }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[10px] font-medium">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      </div>
    </div>
  )
}
