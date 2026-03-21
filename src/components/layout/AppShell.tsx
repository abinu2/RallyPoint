'use client'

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
  Zap,
} from 'lucide-react'
import { UserRole } from '@prisma/client'

interface NavItem {
  icon: React.ComponentType<{ className?: string }>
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

const RallyPointLogo = ({ size = 'md' }: { size?: 'sm' | 'md' }) => (
  <div className={cn(
    'flex items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600',
    size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'
  )}>
    <Zap className={cn('text-white', size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4')} fill="currentColor" />
  </div>
)

export function AppShell({ user, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  const navItems: NavItem[] = [
    { icon: Home, label: 'Feed', href: '/feed' },
    { icon: Compass, label: 'Discover', href: '/discover' },
    { icon: TrendingUp, label: 'Impact', href: '/impact' },
    { icon: Bookmark, label: 'Saved', href: '/saved' },
    { icon: User, label: 'Profile', href: '/profile' },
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

  return (
    <div className="flex min-h-screen bg-zinc-950">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-60 lg:flex-col">
        <div className="flex flex-grow flex-col overflow-y-auto border-r border-white/[0.06] bg-zinc-950/95 backdrop-blur-xl">
          {/* Logo */}
          <div className="flex h-14 items-center gap-2.5 px-5">
            <RallyPointLogo />
            <span className="text-[15px] font-bold tracking-tight text-white">RallyPoint</span>
          </div>

          {/* User card */}
          {user && (
            <div className="mx-3 mb-4 mt-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-orange-500 to-orange-700 text-xs font-bold text-white ring-2 ring-orange-500/20">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.displayName} className="h-full w-full object-cover" />
                  ) : (
                    user.displayName[0]?.toUpperCase()
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-100">{user.displayName}</p>
                  {user.primaryAddress ? (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-2.5 w-2.5 text-zinc-600" />
                      <p className="truncate text-xs text-zinc-500">
                        {user.primaryAddress.city}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-600">Set your location</p>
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
                  className={cn(
                    'nav-item group',
                    active && 'nav-item-active'
                  )}
                >
                  <div className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-200',
                    active
                      ? 'bg-orange-500/15 text-orange-400'
                      : 'text-zinc-600 group-hover:text-zinc-300'
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className={active ? 'text-zinc-100' : ''}>{item.label}</span>
                  {active && (
                    <div className="ml-auto h-1 w-1 rounded-full bg-orange-500" />
                  )}
                </Link>
              )
            })}

            {/* Admin */}
            {visibleAdminItems.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/[0.06]">
                <p className="section-label mb-2 px-3">Admin</p>
                {visibleAdminItems.map((item) => {
                  const Icon = item.icon
                  const active = isActive(item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn('nav-item', active && 'nav-item-active')}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            )}
          </nav>

          {/* Bottom */}
          <div className="p-3">
            <div className="rounded-xl border border-orange-500/20 bg-orange-500/[0.06] p-3">
              <p className="text-xs font-medium text-orange-400">🌵 Tempe, Phoenix & Maricopa</p>
              <p className="mt-0.5 text-xs text-zinc-600">Serving Arizona communities</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform bg-zinc-900 transition-transform duration-300 ease-out lg:hidden',
          'border-r border-white/[0.06]',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
            <div className="flex items-center gap-2">
              <RallyPointLogo />
              <span className="text-[15px] font-bold text-white">RallyPoint</span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {user && (
            <div className="border-b border-white/[0.06] p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-orange-500 to-orange-700 text-sm font-bold text-white">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.displayName} className="h-full w-full object-cover" />
                  ) : (
                    user.displayName[0]?.toUpperCase()
                  )}
                </div>
                <div>
                  <p className="font-medium text-zinc-100">{user.displayName}</p>
                  <p className="text-xs text-zinc-500">
                    {user.primaryAddress ? `${user.primaryAddress.city}, ${user.primaryAddress.state}` : 'No location set'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn('nav-item', active && 'nav-item-active')}
                >
                  <div className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-lg',
                    active ? 'bg-orange-500/15 text-orange-400' : 'text-zinc-600'
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col lg:pl-60">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-white/[0.06] bg-zinc-950/90 px-4 backdrop-blur-xl lg:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-300 transition-colors"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2">
            <RallyPointLogo size="sm" />
            <span className="text-[15px] font-bold text-white">RallyPoint</span>
          </div>

          <div className="w-8" />
        </header>

        {/* Page Content */}
        <main className="flex-1 pb-20 lg:pb-0">{children}</main>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/[0.06] bg-zinc-950/95 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-around px-2 py-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-xl px-3 py-2 transition-all duration-200',
                    active
                      ? 'text-orange-400'
                      : 'text-zinc-600 hover:text-zinc-400'
                  )}
                >
                  <div className={cn(
                    'flex h-6 w-6 items-center justify-center rounded-lg transition-all duration-200',
                    active && 'bg-orange-500/15'
                  )}>
                    <Icon className="h-4.5 w-4.5" />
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
