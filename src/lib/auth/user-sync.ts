import { prisma } from '@/lib/db/prisma'

interface SyncUserInput {
  clerkId: string
  email: string
  displayName: string
  avatarUrl?: string | null
}

export async function syncUserRecord({
  clerkId,
  email,
  displayName,
  avatarUrl,
}: SyncUserInput) {
  // Atomic upsert prevents race conditions on concurrent first-login requests
  return prisma.user.upsert({
    where: { clerkId },
    update: {
      email,
      displayName,
      avatarUrl,
    },
    create: {
      clerkId,
      email,
      displayName,
      avatarUrl,
      role: 'USER',
      onboardingCompleted: false,
    },
  })
}
