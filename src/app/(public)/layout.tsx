import Link from 'next/link'
import { Footer } from '@/components/layout/Footer'
import { UserButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { PublicMobileMenu } from '@/components/layout/PublicMobileMenu'

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let userId: string | null = null
  try {
    const authResult = await auth()
    userId = authResult.userId
  } catch {
    // Clerk may not be available during environment setup
  }

  return (
    <div className="flex min-h-screen flex-col bg-co-bg">
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-50 border-b border-co-border"
        style={{ background: 'color-mix(in oklch, var(--co-bg) 88%, transparent)', backdropFilter: 'blur(16px)' }}
      >
        <div className="site-wrap flex h-14 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-[1.06]"
              style={{ background: 'var(--co-brand)' }}
            >
              <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8.5 1 4 9h4.5L7 15l6-8H8.5L10 1z" />
              </svg>
            </div>
            <span className="text-[15px] font-bold tracking-tight" style={{ color: 'var(--co-text)' }}>
              RallyPoint
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {[
              { href: '/about',     label: 'How It Works' },
              { href: '/community', label: 'Community' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 hover:bg-co-bg-3 text-co-text-2 hover:text-co-text"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Auth + mobile menu */}
          <div className="flex items-center gap-2">
            {userId ? (
              <>
                <Link href="/feed" className="btn btn-primary text-sm">
                  Go to Feed
                </Link>
                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-co-text-3 transition-colors hover:text-co-text md:block"
                >
                  Sign In
                </Link>
                <Link href="/sign-up" className="btn btn-primary text-sm">
                  Get Started
                </Link>
                {/* Mobile hamburger — only shown when not signed in on small screens */}
                <PublicMobileMenu />
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <Footer />
    </div>
  )
}
