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
  const existingByClerkId = await prisma.user.findUnique({
    where: { clerkId },
  })

  if (existingByClerkId) {
    return prisma.user.update({
      where: { clerkId },
      data: {
        email,
        displayName,
        avatarUrl,
      },
    })
  }

  const existingByEmail = await prisma.user.findUnique({
    where: { email },
  })

  if (existingByEmail) {
    return prisma.user.update({
      where: { email },
      data: {
        clerkId,
        displayName,
        avatarUrl,
      },
    })
  }

  return prisma.user.create({
    data: {
      clerkId,
      email,
      displayName,
      avatarUrl,
      role: 'USER',
      onboardingCompleted: false,
    },
  })
}
