import Link from 'next/link'
import { Footer } from '@/components/layout/Footer'
import { UserButton } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { Zap } from 'lucide-react'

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
    // Clerk may not be available yet during environment setup
  }

  return (
    <div className="flex min-h-screen flex-col bg-zinc-950">
      {/* Top bar */}
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-2xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 md:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 transition-all duration-200 group-hover:shadow-[0_0_16px_rgba(249,115,22,0.4)]">
              <Zap className="h-4 w-4 text-white" fill="currentColor" />
            </div>
            <span className="text-[15px] font-bold tracking-tight text-white">RallyPoint</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {[
              { href: '/discover', label: 'Explore' },
              { href: '/about', label: 'How It Works' },
              { href: '/community', label: 'Community' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-400 transition-all duration-200 hover:bg-white/[0.06] hover:text-zinc-200"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Auth actions */}
          <div className="flex items-center gap-2">
            {userId ? (
              <>
                <Link
                  href="/feed"
                  className="btn-primary text-sm"
                >
                  Go to Feed
                </Link>
                <UserButton afterSignOutUrl="/" />
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-400 transition-all hover:text-zinc-200 md:block"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="btn-primary text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  )
}
