import { prisma } from '@/lib/db/prisma'
import { getClerkUserProfile } from '@/lib/auth/clerk-user'
import { syncUserRecord } from '@/lib/auth/user-sync'

/**
 * Minimal shape of a Clerk user (works with both User and webhook UserJSON)
 */
interface ClerkUserData {
  id: string
  emailAddresses?: { emailAddress: string }[]
  email_addresses?: { email_address: string }[]
  firstName?: string | null
  first_name?: string | null
  lastName?: string | null
  last_name?: string | null
  username?: string | null
  imageUrl?: string
  image_url?: string
}

/**
 * Sync Clerk user data to our database
 * Called on user creation and updates
 */
export async function syncClerkUser(clerkUser: ClerkUserData) {
  return syncUserRecord(getClerkUserProfile(clerkUser))
}

/**
 * Delete user from our database (called on Clerk user.deleted event)
 */
export async function deleteUser(clerkId: string) {
  await prisma.user.delete({
    where: { clerkId },
  })
}
