interface ClerkEmailAddress {
  emailAddress?: string
  email_address?: string
}

interface ClerkUserLike {
  id: string
  emailAddresses?: ClerkEmailAddress[]
  email_addresses?: ClerkEmailAddress[]
  firstName?: string | null
  first_name?: string | null
  lastName?: string | null
  last_name?: string | null
  username?: string | null
  imageUrl?: string | null
  image_url?: string | null
}

export function getClerkUserProfile(clerkUser: ClerkUserLike) {
  const email =
    clerkUser.emailAddresses?.[0]?.emailAddress ||
    clerkUser.email_addresses?.[0]?.email_address

  if (!email) {
    throw new Error('User must have an email address')
  }

  const firstName = clerkUser.firstName ?? clerkUser.first_name
  const lastName = clerkUser.lastName ?? clerkUser.last_name
  const displayName =
    firstName && lastName
      ? `${firstName} ${lastName}`
      : clerkUser.username || firstName || 'User'

  const avatarUrl = clerkUser.imageUrl ?? clerkUser.image_url ?? null

  return {
    clerkId: clerkUser.id,
    email,
    displayName,
    avatarUrl,
  }
}
