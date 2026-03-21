import { REPRESENTATIVES, type Representative } from '@/constants/representatives'

/**
 * Get representatives for a given set of district IDs.
 * For MVP, uses the static REPRESENTATIVES constant.
 * TODO: integrate with Google Civic Information API or OpenStates API for production
 */
export function getRepresentatives(districtIds: string[]): Representative[] {
  if (!districtIds.length) return REPRESENTATIVES

  const matched = REPRESENTATIVES.filter((rep) =>
    districtIds.includes(rep.districtId)
  )

  // If no specific match, return city-level reps as fallback
  return matched.length > 0 ? matched : REPRESENTATIVES.filter((r) =>
    r.districtId.startsWith('tempe-')
  )
}

export function getAllRepresentatives(): Representative[] {
  return REPRESENTATIVES
}
