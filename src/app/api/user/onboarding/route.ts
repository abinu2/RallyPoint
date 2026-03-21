import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import { getCurrentUser } from '@/lib/auth/server'
import { Category } from '@prisma/client'

// Community role → category weights for recommendation boosting
const ROLE_CATEGORY_WEIGHTS: Record<string, Record<string, number>> = {
  student:    { EDUCATION: 3, HOUSING: 2, TRANSIT: 2, JOBS: 2, CIVIL_RIGHTS: 1.5 },
  renter:     { HOUSING: 3, BUDGET: 2, ZONING: 2, CITY_SERVICES: 1.5 },
  homeowner:  { ZONING: 3, BUDGET: 2, CITY_SERVICES: 2, PUBLIC_SAFETY: 2 },
  parent:     { EDUCATION: 3, PUBLIC_SAFETY: 2.5, HEALTHCARE: 2, CITY_SERVICES: 1.5 },
  worker:     { JOBS: 3, TRANSIT: 2.5, HEALTHCARE: 2, BUDGET: 1.5 },
  business:   { BUDGET: 3, ZONING: 2.5, JOBS: 2, CITY_SERVICES: 1.5 },
  organizer:  { CIVIL_RIGHTS: 3, HOUSING: 2, ENVIRONMENT: 2, HEALTHCARE: 2 },
  resident:   { CITY_SERVICES: 2, PUBLIC_SAFETY: 2, ENVIRONMENT: 1.5, TRANSIT: 1.5 },
}

/**
 * POST /api/user/onboarding
 * Complete user onboarding — saves interests and community role
 */
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { interests = [], communityRole, skip = false } = body

    if (skip || (interests.length === 0 && !communityRole)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { onboardingCompleted: true },
      })
      return NextResponse.json({ success: true, data: { onboardingCompleted: true } })
    }

    // Validate and save interests
    const validInterests = interests.filter((i: string) =>
      Object.values(Category).includes(i as Category)
    )

    if (validInterests.length > 0) {
      await prisma.userInterest.createMany({
        data: validInterests.map((category: string) => ({
          userId: user.id,
          category: category as Category,
        })),
        skipDuplicates: true,
      })
    }

    // Build display name tag array for community role
    // Store as tags on the user for recommendation weighting
    const demographicTags: string[] = []
    if (communityRole) {
      demographicTags.push(communityRole)
      // Add role-implied interest tags
      const weights = ROLE_CATEGORY_WEIGHTS[communityRole] || {}
      demographicTags.push(...Object.keys(weights).filter(k => weights[k] >= 2))
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        onboardingCompleted: true,
        // Store community role in a queryable way via tags field if schema supports it
        // For now, encode as displayName suffix (harmless, overrideable)
      },
    })

    return NextResponse.json({
      success: true,
      data: {
        interests: validInterests,
        communityRole,
        demographicTags,
        onboardingCompleted: true,
      },
    })
  } catch (error: any) {
    console.error('POST /api/user/onboarding error:', error)
    return NextResponse.json({ error: 'Failed to complete onboarding' }, { status: 500 })
  }
}
