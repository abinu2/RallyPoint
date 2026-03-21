import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { getCurrentUser } from '@/lib/auth/server'
import { prisma } from '@/lib/db/prisma'
import { AppShell } from '@/components/layout/AppShell'

export const dynamic = 'force-dynamic'

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  let user
  try {
    user = await getCurrentUser()
  } catch (error) {
    console.error('[AuthLayout] getCurrentUser failed:', error)
    return (
      <div className="flex min-h-screen items-center justify-center bg-co-bg px-4">
        <div
          className="max-w-sm rounded-[var(--radius-lg)] p-8 text-center"
          style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}
        >
          <p className="mb-2 text-lg font-semibold" style={{ color: 'var(--co-text)' }}>
            Connection issue
          </p>
          <p className="mb-6 text-sm" style={{ color: 'var(--co-text-3)' }}>
            We&apos;re having trouble reaching the database. Please try again in a moment.
          </p>
          <a href="/feed" className="btn btn-primary text-sm">
            Retry
          </a>
        </div>
      </div>
    )
  }

  if (!user) {
    redirect('/sign-in')
  }

  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''
  const isOnboarding = pathname === '/onboarding'

  if (!user.onboardingCompleted && !isOnboarding) {
    redirect('/onboarding')
  }

  let primaryAddress = null
  try {
    primaryAddress = await prisma.userAddress.findFirst({
      where: {
        userId: user.id,
        isPrimary: true,
      },
      select: {
        city: true,
        state: true,
      },
    })
  } catch (error) {
    console.error('[AuthLayout] primaryAddress lookup failed:', error)
  }

  const userWithAddress = {
    id: user.id,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    role: user.role,
    primaryAddress: primaryAddress
      ? { city: primaryAddress.city ?? '', state: primaryAddress.state ?? '' }
      : null,
  }

  return <AppShell user={userWithAddress}>{children}</AppShell>
}
