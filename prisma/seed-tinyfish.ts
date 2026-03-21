/**
 * RallyPoint Database Seed — Tinyfish + Fallback + AI Summaries
 *
 * Scrapes 5 Arizona civic sources via Tinyfish, categorizes results,
 * falls back to 30+ curated items, and generates Claude AI summaries.
 *
 * Run: npx tsx prisma/seed-tinyfish.ts
 */

import { PrismaClient } from '@prisma/client'
import Anthropic from '@anthropic-ai/sdk'

const prisma = new PrismaClient()
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const TINYFISH_API_KEY = process.env.TINYFISH_API_KEY ?? ''
const TINYFISH_URL    = process.env.TINYFISH_URL ?? 'https://agent.tinyfish.ai/v1/automation/run-sse'
const TIMEOUT         = 120_000 // 2 min per scrape

// ============================================================================
// Types
// ============================================================================

interface CivicSeed {
  title: string
  summary: string
  sourceUrl?: string | null
  deadline?: string | null
  category: string
  type: string
  jurisdiction: string
  jurisdictionLevel: string
  jurisdictionTags: string[]
  districtIds: string[]
  lat: number
  lng: number
  tags: string[]
  targetSupport?: number
  fromScrape?: boolean
}

// ============================================================================
// Category detection
// ============================================================================

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  HOUSING:       ['housing', 'rent', 'renter', 'landlord', 'eviction', 'affordable', 'zoning', 'tenants', 'homelessness', 'shelter', 'mortgage', 'apartment'],
  EDUCATION:     ['school', 'education', 'student', 'teacher', 'university', 'college', 'tuition', 'curriculum', 'abor', 'campus', 'learning'],
  TRANSIT:       ['transit', 'bus', 'light rail', 'streetcar', 'transportation', 'bike', 'pedestrian', 'freeway', 'highway', 'commute', 'valley metro', 'road'],
  PUBLIC_SAFETY: ['safety', 'police', 'crime', 'fire', 'emergency', 'lighting', 'surveillance', 'heat', 'danger', 'threat', 'violence'],
  HEALTHCARE:    ['health', 'medical', 'hospital', 'insurance', 'mental health', 'dental', 'vision', 'medicaid', 'clinic', 'prescription'],
  JOBS:          ['job', 'employment', 'worker', 'wage', 'labor', 'unemployment', 'workforce', 'economic', 'business', 'trade', 'minimum wage'],
  ENVIRONMENT:   ['environment', 'water', 'groundwater', 'solar', 'renewable', 'climate', 'pollution', 'carbon', 'energy', 'drought', 'conservation'],
  CIVIL_RIGHTS:  ['voting', 'election', 'civil rights', 'discrimination', 'ballot', 'equality', 'access', 'justice', 'liberty', 'freedom'],
  CITY_SERVICES: ['city services', 'parks', 'library', 'utilities', 'trash', 'infrastructure', 'road repair', 'sidewalk', 'permit'],
  BUDGET:        ['budget', 'tax', 'bond', 'levy', 'funding', 'finance', 'fiscal', 'appropriation', 'spending', 'revenue'],
  ZONING:        ['zoning', 'land use', 'general plan', 'development', 'rezoning', 'variance', 'overlay', 'mixed-use', 'density'],
}

function categorize(title: string, summary: string): string {
  const text = `${title} ${summary}`.toLowerCase()
  let best = 'OTHER'
  let bestScore = 0
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const score = keywords.filter(kw => text.includes(kw)).length
    if (score > bestScore) { bestScore = score; best = cat }
  }
  return best
}

// ============================================================================
// Demographic tagging
// ============================================================================

const DEMO_TAGS: Record<string, string[]> = {
  HOUSING:       ['renters', 'families', 'low-income'],
  EDUCATION:     ['students', 'families', 'teachers'],
  TRANSIT:       ['commuters', 'workers', 'students'],
  PUBLIC_SAFETY: ['families', 'workers', 'seniors'],
  HEALTHCARE:    ['seniors', 'families', 'low-income'],
  JOBS:          ['workers', 'job-seekers', 'small-business'],
  ENVIRONMENT:   ['families', 'outdoor-workers', 'future-generations'],
  CIVIL_RIGHTS:  ['voters', 'communities-of-color', 'youth'],
  CITY_SERVICES: ['families', 'seniors', 'homeowners'],
  BUDGET:        ['taxpayers', 'families', 'businesses'],
  ZONING:        ['homeowners', 'renters', 'developers'],
  OTHER:         ['residents'],
}

function demographicTags(category: string, keywords: string[]): string[] {
  const base: string[] = DEMO_TAGS[category] ?? ['residents']
  const extra: string[] = []
  const text = keywords.join(' ').toLowerCase()
  if (text.includes('student') || text.includes('asu') || text.includes('university')) extra.push('students')
  if (text.includes('worker') || text.includes('labor') || text.includes('wage'))    extra.push('workers')
  if (text.includes('rent') || text.includes('tenant'))                              extra.push('renters')
  if (text.includes('senior') || text.includes('elder') || text.includes('age'))    extra.push('seniors')
  return [...new Set([...base, ...extra])]
}

// ============================================================================
// Target support estimates by type
// ============================================================================

function targetSupportFor(type: string): number {
  const map: Record<string, number> = {
    PETITION:          500,
    BALLOT_INITIATIVE: 1000,
    ORDINANCE:         300,
    PUBLIC_HEARING:    150,
    COUNCIL_VOTE:      200,
    SCHOOL_BOARD:      200,
    STATE_BILL:        1000,
    CITY_POLICY:       250,
    OTHER:             100,
  }
  return map[type] ?? 100
}

// ============================================================================
// District helpers
// ============================================================================

function districtIdsFor(jurisdictionLevel: string, jurisdiction: string): string[] {
  if (jurisdictionLevel === 'CITY') {
    const slug = jurisdiction.toLowerCase().replace(/\s+/g, '-')
    return ['1','2','3','4','5','6'].map(n => `${slug}-council-${n}`)
  }
  if (jurisdictionLevel === 'COUNTY') return ['maricopa-county']
  if (jurisdictionLevel === 'STATE')  return ['az-ld-26']
  if (jurisdictionLevel === 'CAMPUS') return ['tempe-council-5', 'az-ld-26']
  return [jurisdiction.toLowerCase().replace(/\s+/g, '-')]
}

// ============================================================================
// Tinyfish SSE scraper
// ============================================================================

async function scrape(url: string, goal: string, label: string): Promise<any[]> {
  console.log(`\n[TINYFISH] Scraping: ${label}`)
  console.log(`           ${url.slice(0, 80)}`)
  const ac = new AbortController()
  const t  = setTimeout(() => ac.abort(), TIMEOUT)

  try {
    const res = await fetch(TINYFISH_URL, {
      method: 'POST',
      headers: { 'X-API-Key': TINYFISH_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, goal }),
      signal: ac.signal,
    })

    if (!res.ok) {
      clearTimeout(t)
      console.log(`   [ERROR] HTTP ${res.status} from Tinyfish`)
      return []
    }

    const reader = res.body?.getReader()
    if (!reader) { clearTimeout(t); return [] }

    const dec = new TextDecoder()
    let buf = '', result: any = null
    process.stdout.write('   [PROGRESS] ')

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += dec.decode(value, { stream: true })
      const lines = buf.split('\n'); buf = lines.pop() ?? ''
      for (const l of lines) {
        if (l.startsWith('data: ')) {
          try {
            const e = JSON.parse(l.slice(6))
            if (e.type === 'PROGRESS') process.stdout.write('.')
            if (e.type === 'COMPLETE') result = e
          } catch {}
        }
      }
    }

    clearTimeout(t)
    process.stdout.write('\n')

    if (!result) { console.log('   [WARN] No COMPLETE event received'); return [] }
    console.log(`   [OK] Scrape complete for ${label}`)

    const raw = result.output || result.result || result.data || result
    if (Array.isArray(raw)) return raw
    if (typeof raw === 'string') {
      const m = raw.match(/\[[\s\S]*\]/)
      if (m) { try { return JSON.parse(m[0]) } catch {} }
    }
    if (typeof raw === 'object' && raw !== null) {
      for (const v of Object.values(raw)) { if (Array.isArray(v)) return v as any[] }
    }
    return []
  } catch (e: any) {
    clearTimeout(t)
    if (e.name === 'AbortError') {
      console.log(`   [TIMEOUT] Tinyfish did not respond within 2 minutes`)
    } else {
      console.log(`   [ERROR] ${e.message}`)
    }
    return []
  }
}

// ============================================================================
// AI Summary generation (Claude claude-3-5-haiku-20241022)
// ============================================================================

async function generateSummary(item: { id: string; title: string; summary: string; category: string; type: string; jurisdiction: string }): Promise<void> {
  if (!process.env.ANTHROPIC_API_KEY) return

  try {
    const prompt = `You are a civic engagement assistant helping Arizona residents understand local issues.

Generate a structured JSON summary for this civic item:

Title: ${item.title}
Category: ${item.category}
Type: ${item.type}
Jurisdiction: ${item.jurisdiction}
Description: ${item.summary}

Return ONLY valid JSON with these exact keys:
{
  "plainSummary": "2-3 sentence plain English summary",
  "whoAffected": "who this issue affects",
  "whatChanges": "what would change if enacted or resolved",
  "whyItMatters": "why this matters to local residents",
  "argumentsFor": ["argument 1", "argument 2", "argument 3"],
  "argumentsAgainst": ["argument 1", "argument 2", "argument 3"],
  "importantDates": [{"date": "YYYY-MM-DD or description", "description": "what happens"}],
  "nextActions": ["action 1", "action 2", "action 3"]
}`

    const msg = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) { console.log(`   [WARN] AI summary parse failed for: ${item.title.slice(0, 50)}`); return }

    const parsed = JSON.parse(jsonMatch[0])

    await prisma.aISummary.create({
      data: {
        civicItemId:     item.id,
        modelVersion:    'claude-3-5-haiku-20241022',
        plainSummary:    String(parsed.plainSummary   || ''),
        whoAffected:     String(parsed.whoAffected    || ''),
        whatChanges:     String(parsed.whatChanges    || ''),
        whyItMatters:    String(parsed.whyItMatters   || ''),
        argumentsFor:    Array.isArray(parsed.argumentsFor)    ? parsed.argumentsFor    : [],
        argumentsAgainst:Array.isArray(parsed.argumentsAgainst)? parsed.argumentsAgainst: [],
        importantDates:  Array.isArray(parsed.importantDates)  ? parsed.importantDates  : [],
        nextActions:     Array.isArray(parsed.nextActions)     ? parsed.nextActions     : [],
        categories:      [item.category as any],
        affectedJurisdictions: [item.jurisdiction],
      },
    })

    console.log(`   [AI] Summary generated for: ${item.title.slice(0, 60)}`)
  } catch (e: any) {
    console.log(`   [WARN] AI summary skipped (${e.message?.slice(0, 60)})`)
  }
}

// ============================================================================
// Fallback: 30+ curated Arizona civic items covering all categories
// ============================================================================

const FALLBACK_DATA: CivicSeed[] = [
  // --- HOUSING ---
  {
    title: 'Tempe Affordable Housing Trust Fund — $5.2M Allocation Vote',
    summary: 'City Council to vote on allocating $5.2 million from the Affordable Housing Trust Fund for rental assistance, down payment assistance, and affordable unit construction near transit corridors.',
    sourceUrl: 'https://www.tempe.gov/government/community-development/housing-services',
    deadline: '2026-04-10',
    category: 'HOUSING', type: 'COUNCIL_VOTE',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1','tempe-council-2','tempe-council-3','tempe-council-4','tempe-council-5','tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'housing', 'affordable-housing', 'renters'],
  },
  {
    title: 'HB 2156: Rent Increase Transparency Act',
    summary: 'Requires landlords of properties with 10+ units to provide 90-day written notice of rent increases exceeding 5%. Mandates disclosure of reason for increase and tenant rights resources.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'HOUSING', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'housing', 'rent', 'tenants', 'renters'],
  },
  {
    title: 'Phoenix Missing Middle Housing Ordinance',
    summary: 'Proposed ordinance to allow duplexes, triplexes, and small apartment buildings in currently single-family-only zones throughout Phoenix, aimed at increasing housing supply and affordability.',
    sourceUrl: 'https://www.phoenix.gov/pdd/planning-zoning',
    deadline: '2026-05-20',
    category: 'HOUSING', type: 'ORDINANCE',
    jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
    districtIds: ['phoenix-council-1','phoenix-council-2','phoenix-council-3','phoenix-council-4','phoenix-council-5','phoenix-council-6','phoenix-council-7','phoenix-council-8'],
    lat: 33.4484, lng: -112.0740, tags: ['phoenix', 'housing', 'zoning', 'affordability', 'renters', 'families'],
  },
  {
    title: 'SB 1301: Tenant Relocation Assistance Requirement',
    summary: 'Requires landlords to provide one month of free rent as relocation assistance when displacing tenants for renovation or conversion of rental units into condominiums. Applies statewide.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'HOUSING', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'housing', 'tenants', 'renters', 'low-income'],
  },

  // --- EDUCATION ---
  {
    title: 'HB 2001: Arizona School Safety and Mental Health Act',
    summary: 'Requires all Arizona public schools to employ at least one licensed counselor per 250 students. Allocates $45M for school-based mental health services and crisis intervention training for teachers.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'EDUCATION', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'education', 'mental-health', 'schools', 'students', 'families'],
  },
  {
    title: 'HB 2340: University Tuition Predictability Act',
    summary: 'Caps annual tuition increases at Arizona public universities (ASU, UArizona, NAU) at 3% or CPI, whichever is lower. Requires ABOR to publish 4-year tuition projections for incoming students.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'EDUCATION', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'education', 'tuition', 'asu', 'universities', 'students'],
  },
  {
    title: 'Tempe Elementary School District Bond Measure 2026',
    summary: 'Proposed $150M bond to fund new classroom construction, HVAC upgrades, and technology infrastructure for the Tempe Elementary School District serving over 14,000 students.',
    sourceUrl: 'https://www.tempeschools.org',
    deadline: '2026-11-03',
    category: 'EDUCATION', type: 'BALLOT_INITIATIVE',
    jurisdiction: 'Tempe Elementary School District', jurisdictionLevel: 'DISTRICT',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-elementary-sd'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'education', 'schools', 'bond', 'families'],
  },
  {
    title: 'ASU Changemaker Central: Civic Engagement Week 2026',
    summary: 'Week-long series of voter registration drives, candidate forums, and civic action workshops organized by ASU Changemaker Central. Open to all ASU students across all campuses.',
    sourceUrl: 'https://changemaker.asu.edu',
    deadline: '2026-04-18',
    category: 'EDUCATION', type: 'OTHER',
    jurisdiction: 'ASU Tempe Campus', jurisdictionLevel: 'CAMPUS',
    jurisdictionTags: ['ASU Tempe Campus', 'Tempe', 'Arizona'],
    districtIds: ['tempe-council-5', 'az-ld-26'],
    lat: 33.4167, lng: -111.9298, tags: ['asu', 'students', 'civic-engagement', 'voter-registration', 'youth'],
  },

  // --- TRANSIT ---
  {
    title: 'Tempe Streetcar Extension Feasibility Study — Public Comment',
    summary: 'Tempe is studying a streetcar extension connecting downtown to the Novus Innovation Corridor and ASU Research Park. Residents are invited to submit feedback during the public comment period.',
    sourceUrl: 'https://www.tempe.gov/government/engineering-and-transportation',
    deadline: '2026-05-15',
    category: 'TRANSIT', type: 'CITY_POLICY',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1', 'tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'transit', 'streetcar', 'students', 'commuters'],
  },
  {
    title: 'SB 1198: Arizona Public Transit Funding Expansion',
    summary: 'Increases state matching funds for regional transit authorities from 30% to 50%. Prioritizes light rail extensions, bus rapid transit, and first/last mile connections in Maricopa and Pima counties.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'TRANSIT', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'transit', 'light-rail', 'commuters', 'workers'],
  },
  {
    title: 'Maricopa County Regional Transportation Plan 2050',
    summary: 'The Maricopa Association of Governments is updating the regional transportation plan through 2050. Public comment covers freeway expansions, transit improvements, bike infrastructure, and autonomous vehicle policy.',
    sourceUrl: 'https://www.azmag.gov',
    deadline: '2026-06-30',
    category: 'TRANSIT', type: 'PUBLIC_HEARING',
    jurisdiction: 'Maricopa County', jurisdictionLevel: 'COUNTY',
    jurisdictionTags: ['Maricopa County', 'Arizona'],
    districtIds: ['maricopa-county'],
    lat: 33.4484, lng: -112.0740, tags: ['maricopa', 'transit', 'transportation', 'regional-plan', 'commuters'],
  },
  {
    title: 'Phoenix Light Rail South Extension — Environmental Review',
    summary: 'Valley Metro conducting environmental impact review for proposed 3-mile extension of the light rail south along Central Avenue into South Phoenix. Public hearings scheduled for April and May 2026.',
    sourceUrl: 'https://www.valleymetro.org',
    deadline: '2026-05-31',
    category: 'TRANSIT', type: 'PUBLIC_HEARING',
    jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
    districtIds: ['phoenix-council-7', 'phoenix-council-8'],
    lat: 33.4200, lng: -112.0700, tags: ['phoenix', 'transit', 'light-rail', 'south-phoenix', 'commuters'],
  },

  // --- PUBLIC SAFETY ---
  {
    title: 'SB 1305: Extreme Heat Worker Protection Act',
    summary: 'Establishes mandatory heat safety standards for outdoor workers when temperatures exceed 105°F. Requires shade, water, and rest breaks. Creates a state heat emergency response fund for municipalities.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'PUBLIC_SAFETY', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'public-safety', 'heat', 'workers', 'outdoor-workers'],
  },
  {
    title: 'ASU Student Government: Campus Safety Lighting Petition',
    summary: 'Undergraduate Student Government petition to install additional LED lighting along pedestrian paths between campus buildings and off-campus housing areas. Over 2,000 signatures collected.',
    sourceUrl: 'https://eoss.asu.edu/civic-engagement',
    category: 'PUBLIC_SAFETY', type: 'PETITION',
    jurisdiction: 'ASU Tempe Campus', jurisdictionLevel: 'CAMPUS',
    jurisdictionTags: ['ASU Tempe Campus', 'Tempe', 'Arizona'],
    districtIds: ['tempe-council-5', 'az-ld-26'],
    lat: 33.4167, lng: -111.9298, tags: ['asu', 'students', 'safety', 'petition', 'campus'],
  },
  {
    title: 'Phoenix Community Violence Intervention Program Funding',
    summary: 'City Council proposal to allocate $8M over two years to expand community-based violence intervention programs in high-crime neighborhoods, including outreach workers and trauma support services.',
    sourceUrl: 'https://www.phoenix.gov',
    deadline: '2026-04-22',
    category: 'PUBLIC_SAFETY', type: 'COUNCIL_VOTE',
    jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
    districtIds: ['phoenix-council-5', 'phoenix-council-7', 'phoenix-council-8'],
    lat: 33.4484, lng: -112.0740, tags: ['phoenix', 'public-safety', 'communities-of-color', 'families'],
  },

  // --- HEALTHCARE ---
  {
    title: 'ASU Graduate Student Petition: Health Insurance Expansion',
    summary: 'Graduate and Professional Student Association petition requesting expanded dental and vision coverage in the ASU student health insurance plan. Currently collecting signatures for ABOR presentation.',
    sourceUrl: 'https://eoss.asu.edu',
    category: 'HEALTHCARE', type: 'PETITION',
    jurisdiction: 'ASU Tempe Campus', jurisdictionLevel: 'CAMPUS',
    jurisdictionTags: ['ASU Tempe Campus', 'Tempe', 'Arizona'],
    districtIds: ['tempe-council-5', 'az-ld-26'],
    lat: 33.4167, lng: -111.9298, tags: ['asu', 'students', 'healthcare', 'insurance', 'petition'],
  },
  {
    title: 'HB 2210: Arizona Medicaid Dental Coverage Expansion',
    summary: 'Extends AHCCCS (Arizona Medicaid) dental coverage to include routine cleanings, fillings, and partial dentures for adults earning up to 200% of the federal poverty level, affecting over 400,000 Arizonans.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'HEALTHCARE', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'healthcare', 'medicaid', 'dental', 'low-income', 'seniors'],
  },
  {
    title: 'Maricopa County Behavioral Health Crisis Center Proposal',
    summary: 'Proposal to fund two new 24/7 behavioral health walk-in crisis centers in Phoenix and Mesa. Would serve as alternatives to emergency rooms for mental health and substance use crises.',
    sourceUrl: 'https://www.maricopa.gov/behavioralhealth',
    deadline: '2026-07-01',
    category: 'HEALTHCARE', type: 'BALLOT_INITIATIVE',
    jurisdiction: 'Maricopa County', jurisdictionLevel: 'COUNTY',
    jurisdictionTags: ['Maricopa County', 'Arizona'],
    districtIds: ['maricopa-county'],
    lat: 33.4484, lng: -112.0740, tags: ['maricopa', 'healthcare', 'mental-health', 'families', 'low-income'],
  },

  // --- JOBS ---
  {
    title: 'HB 2088: Arizona Minimum Wage Indexing Act',
    summary: 'Automatically adjusts the state minimum wage annually based on the Consumer Price Index (CPI). Under current law, the minimum wage is $14.70/hr; this bill would index future increases to inflation.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'JOBS', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'jobs', 'minimum-wage', 'workers', 'low-income'],
  },
  {
    title: 'Tempe Small Business Grant Program — Round 2 Applications',
    summary: 'City of Tempe is accepting applications for Round 2 of the Small Business Recovery and Innovation Grant, offering up to $25,000 per business. Priority given to minority-owned and women-owned enterprises.',
    sourceUrl: 'https://www.tempe.gov/government/economic-development',
    deadline: '2026-04-30',
    category: 'JOBS', type: 'CITY_POLICY',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1','tempe-council-2','tempe-council-3','tempe-council-4','tempe-council-5','tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'jobs', 'small-business', 'workers', 'communities-of-color'],
  },
  {
    title: 'SB 1412: Arizona Gig Worker Protections Act',
    summary: 'Establishes minimum earnings floor and basic benefits for rideshare, delivery, and other gig platform workers in Arizona. Requires platforms to pay minimum $17/hr equivalent after expenses.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'JOBS', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'jobs', 'gig-workers', 'workers', 'low-income'],
  },

  // --- ENVIRONMENT ---
  {
    title: 'SB 1042: Arizona Groundwater Protection and Reporting Act',
    summary: 'Strengthens groundwater monitoring in Active Management Areas. Requires large agricultural and industrial users to report monthly pumping data. Establishes penalties for exceeding allocated water rights.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'ENVIRONMENT', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'water', 'environment', 'groundwater', 'future-generations'],
  },
  {
    title: 'HB 2089: Arizona Renewable Energy Standard — 50% by 2035',
    summary: 'Updates the state renewable energy standard to require 50% renewable electricity by 2035 and 80% by 2040. Includes incentives for rooftop solar, battery storage, and community solar programs.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'ENVIRONMENT', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'environment', 'renewable-energy', 'solar', 'future-generations'],
  },
  {
    title: 'Phoenix Urban Tree Canopy Expansion Initiative',
    summary: 'Phoenix Parks Department proposal to plant 10,000 trees in under-canopied neighborhoods over five years, prioritizing areas where heat island effect is most severe and residents are most vulnerable.',
    sourceUrl: 'https://www.phoenix.gov/parks',
    deadline: '2026-09-30',
    category: 'ENVIRONMENT', type: 'CITY_POLICY',
    jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
    districtIds: ['phoenix-council-5','phoenix-council-7','phoenix-council-8'],
    lat: 33.4484, lng: -112.0740, tags: ['phoenix', 'environment', 'heat', 'families', 'outdoor-workers'],
  },

  // --- CIVIL RIGHTS ---
  {
    title: 'Maricopa County 2026 Primary Election — Ballot Measures',
    summary: 'Maricopa County primary election includes measures on transportation funding, parks bond renewal, and community college district budget override. Early voting begins July 2026.',
    sourceUrl: 'https://recorder.maricopa.gov',
    deadline: '2026-08-04',
    category: 'CIVIL_RIGHTS', type: 'BALLOT_INITIATIVE',
    jurisdiction: 'Maricopa County', jurisdictionLevel: 'COUNTY',
    jurisdictionTags: ['Maricopa County', 'Arizona'],
    districtIds: ['maricopa-county'],
    lat: 33.4484, lng: -112.0740, tags: ['maricopa', 'election', 'ballot-measure', 'voters', 'youth'],
  },
  {
    title: 'HB 2330: Arizona Voting Rights Modernization Act',
    summary: 'Modernizes Arizona election law to allow same-day voter registration at any in-person polling location, automatic registration via DMV, and expanded language assistance for non-English-speaking voters.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    category: 'CIVIL_RIGHTS', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'voting', 'civil-rights', 'voters', 'communities-of-color', 'youth'],
  },
  {
    title: 'ASU Student Disability Services: Accessibility Improvement Petition',
    summary: 'Student-led petition calling on ASU administration to improve accessibility across all Tempe Campus buildings, including elevator upgrades, accessible study spaces, and assistive technology in classrooms.',
    sourceUrl: 'https://eoss.asu.edu/civic-engagement',
    category: 'CIVIL_RIGHTS', type: 'PETITION',
    jurisdiction: 'ASU Tempe Campus', jurisdictionLevel: 'CAMPUS',
    jurisdictionTags: ['ASU Tempe Campus', 'Tempe', 'Arizona'],
    districtIds: ['tempe-council-5', 'az-ld-26'],
    lat: 33.4167, lng: -111.9298, tags: ['asu', 'students', 'civil-rights', 'accessibility', 'disability'],
  },

  // --- CITY SERVICES ---
  {
    title: 'Tempe City Council Regular Meeting — March 26, 2026',
    summary: 'Regular session of the Tempe City Council covering zoning amendments, budget allocations for infrastructure, and public comment period on proposed development near Town Lake.',
    sourceUrl: 'https://www.tempe.gov/government/agendas-and-minutes',
    deadline: '2026-03-26',
    category: 'CITY_SERVICES', type: 'COUNCIL_VOTE',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1','tempe-council-2','tempe-council-3','tempe-council-4','tempe-council-5','tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'city-council', 'families', 'homeowners'],
  },
  {
    title: 'Tempe Town Lake Dam Maintenance and Safety Upgrades',
    summary: 'Emergency infrastructure project to repair and upgrade the inflatable dams at Tempe Town Lake. Council approved $12M in funding. Construction impacts lakeside trails through summer 2026.',
    sourceUrl: 'https://www.tempe.gov/government/engineering-and-transportation',
    category: 'CITY_SERVICES', type: 'CITY_POLICY',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1', 'tempe-council-6'],
    lat: 33.4309, lng: -111.9374, tags: ['tempe', 'infrastructure', 'town-lake', 'families'],
  },
  {
    title: 'Proposition 401: Maricopa County Parks and Recreation Bond',
    summary: 'Proposed $300M bond to fund regional park improvements, new trail systems, and water recreation facilities across Maricopa County. Includes $40M for shade structures and heat resilience in parks.',
    sourceUrl: 'https://recorder.maricopa.gov',
    deadline: '2026-11-03',
    category: 'CITY_SERVICES', type: 'BALLOT_INITIATIVE',
    jurisdiction: 'Maricopa County', jurisdictionLevel: 'COUNTY',
    jurisdictionTags: ['Maricopa County', 'Arizona'],
    districtIds: ['maricopa-county'],
    lat: 33.4484, lng: -112.0740, tags: ['maricopa', 'parks', 'bond', 'recreation', 'families', 'seniors'],
  },

  // --- BUDGET ---
  {
    title: 'Tempe FY2027 Budget Public Hearing',
    summary: 'Tempe City Council invites residents to comment on the proposed FY2027 city budget, which includes increases in public safety funding, parks maintenance, and affordable housing programs, offset by modest fee increases.',
    sourceUrl: 'https://www.tempe.gov/government/agendas-and-minutes',
    deadline: '2026-05-01',
    category: 'BUDGET', type: 'PUBLIC_HEARING',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1','tempe-council-2','tempe-council-3','tempe-council-4','tempe-council-5','tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'budget', 'taxpayers', 'families'],
  },
  {
    title: 'Arizona State Budget 2027: K-12 Education Funding Formula',
    summary: 'Arizona Legislature is debating revisions to the K-12 funding formula, which critics say significantly underfunds urban school districts. Proposed changes would add $400M over two years for base-level per-pupil funding.',
    sourceUrl: 'https://apps.azleg.gov/BillStatus/BillOverview',
    deadline: '2026-06-30',
    category: 'BUDGET', type: 'STATE_BILL',
    jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
    jurisdictionTags: ['Arizona'],
    districtIds: ['az-ld-26'],
    lat: 33.4484, lng: -112.0740, tags: ['arizona', 'budget', 'education', 'taxpayers', 'families'],
  },

  // --- ZONING ---
  {
    title: 'Tempe General Plan 2040 Update — Public Review',
    summary: 'The City of Tempe is updating its General Plan for 2040, covering land use, transportation, housing, sustainability, and economic development. Public input sessions are open through April.',
    sourceUrl: 'https://www.tempe.gov/government/community-development/general-plan',
    deadline: '2026-04-30',
    category: 'ZONING', type: 'PUBLIC_HEARING',
    jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
    districtIds: ['tempe-council-1','tempe-council-2','tempe-council-3','tempe-council-4','tempe-council-5','tempe-council-6'],
    lat: 33.4255, lng: -111.9400, tags: ['tempe', 'general-plan', 'zoning', 'public-input', 'homeowners', 'renters'],
  },
  {
    title: 'Phoenix Downtown Core Rezoning — Infill Development',
    summary: 'Phoenix Planning Commission reviewing proposed rezoning of 12 parcels in the downtown core from commercial to mixed-use residential, enabling high-density infill development adjacent to light rail stations.',
    sourceUrl: 'https://www.phoenix.gov/pdd/planning-zoning',
    deadline: '2026-04-15',
    category: 'ZONING', type: 'PUBLIC_HEARING',
    jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
    districtIds: ['phoenix-council-7', 'phoenix-council-8'],
    lat: 33.4484, lng: -112.0740, tags: ['phoenix', 'zoning', 'housing', 'development', 'homeowners', 'renters'],
  },
  {
    title: 'Scottsdale Rural Desert Conservation Overlay District',
    summary: 'Scottsdale Planning Commission proposing a new conservation overlay district for the McDowell Sonoran Preserve buffer zone, restricting development density and requiring wildlife corridor easements on new projects.',
    sourceUrl: 'https://www.scottsdaleaz.gov/planning',
    deadline: '2026-06-01',
    category: 'ZONING', type: 'ORDINANCE',
    jurisdiction: 'Scottsdale', jurisdictionLevel: 'CITY',
    jurisdictionTags: ['Scottsdale', 'Maricopa County', 'Arizona'],
    districtIds: ['scottsdale-council-1', 'scottsdale-council-2'],
    lat: 33.4942, lng: -111.9261, tags: ['scottsdale', 'zoning', 'environment', 'conservation', 'homeowners'],
  },
]

// ============================================================================
// Slug utility
// ============================================================================

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function uniqueSlug(base: string, used: Set<string>): string {
  let slug = slugify(base)
  if (!used.has(slug)) { used.add(slug); return slug }
  let n = 2
  while (used.has(`${slug}-${n}`)) n++
  const final = `${slug}-${n}`
  used.add(final)
  return final
}

// ============================================================================
// Normalize a raw Tinyfish item into CivicSeed
// ============================================================================

function normalizeScraped(
  raw: any,
  defaults: Pick<CivicSeed, 'type' | 'jurisdiction' | 'jurisdictionLevel' | 'jurisdictionTags' | 'lat' | 'lng'>,
): CivicSeed | null {
  const title   = String(raw.title || raw.name || '').trim()
  const summary = String(raw.summary || raw.description || raw.body || '').trim()
  if (!title || title.length < 5) return null

  const cat = categorize(title, summary)
  const tags = demographicTags(cat, [title, summary])

  return {
    title,
    summary:           summary || `${defaults.jurisdiction} civic item: ${title}`,
    sourceUrl:         raw.url || raw.sourceUrl || raw.link || null,
    deadline:          raw.date || raw.deadline || null,
    category:          cat,
    type:              defaults.type,
    jurisdiction:      defaults.jurisdiction,
    jurisdictionLevel: defaults.jurisdictionLevel,
    jurisdictionTags:  defaults.jurisdictionTags,
    districtIds:       districtIdsFor(defaults.jurisdictionLevel, defaults.jurisdiction),
    lat:               defaults.lat,
    lng:               defaults.lng,
    tags,
    targetSupport:     targetSupportFor(defaults.type),
    fromScrape:        true,
  }
}

// ============================================================================
// Main
// ============================================================================

async function main() {
  console.log('\n========================================')
  console.log('  RallyPoint Seed — Tinyfish + AI')
  console.log('========================================\n')

  // --- Step 1: Clean ---
  console.log('[STEP 1/6] Cleaning database...')
  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.fraudSignal.deleteMany(),
    prisma.organizerUpdate.deleteMany(),
    prisma.moderationFlag.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.engagementEvent.deleteMany(),
    prisma.aISummary.deleteMany(),
    prisma.sourceDocument.deleteMany(),
    prisma.civicItem.deleteMany(),
    prisma.userInterest.deleteMany(),
    prisma.userAddress.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.user.deleteMany(),
  ])
  console.log('[OK] Database clean\n')

  // --- Step 2: System user ---
  console.log('[STEP 2/6] Creating system admin user...')
  const sys = await prisma.user.create({
    data: {
      clerkId:             'system_scraper_001',
      email:               'system@rallypoint.app',
      displayName:         'RallyPoint System',
      role:                'ADMIN',
      onboardingCompleted: true,
    },
  })
  console.log(`[OK] Created admin user: ${sys.id}\n`)

  // --- Step 3: Tinyfish scraping ---
  console.log('[STEP 3/6] Running Tinyfish scraping from 5 sources...')

  const scrapeSources: Array<{
    url: string
    goal: string
    label: string
    defaults: Pick<CivicSeed, 'type' | 'jurisdiction' | 'jurisdictionLevel' | 'jurisdictionTags' | 'lat' | 'lng'>
  }> = [
    {
      url:   'https://www.tempe.gov/government/agendas-and-minutes',
      goal:  'Find recent Tempe City Council agenda items, actions, and decisions. Return a JSON array with keys: title, summary, date, url. Include 5-8 recent items covering any topic (housing, transit, budget, zoning, etc.).',
      label: 'Tempe City Council Agendas',
      defaults: {
        type: 'COUNCIL_VOTE', jurisdiction: 'Tempe', jurisdictionLevel: 'CITY',
        jurisdictionTags: ['Tempe', 'Maricopa County', 'Arizona'],
        lat: 33.4255, lng: -111.9400,
      },
    },
    {
      url:   'https://apps.azleg.gov/BillStatus/BillOverview',
      goal:  'Find recent Arizona state bills related to education, housing, water, environment, or health. Return a JSON array with keys: title (include bill number like HB 2001 or SB 1042), summary, url. Get 5-7 bills.',
      label: 'Arizona Legislature Bills',
      defaults: {
        type: 'STATE_BILL', jurisdiction: 'Arizona', jurisdictionLevel: 'STATE',
        jurisdictionTags: ['Arizona'],
        lat: 33.4484, lng: -112.0740,
      },
    },
    {
      url:   'https://www.phoenix.gov/pdd/planning-zoning',
      goal:  'Find recent Phoenix planning and zoning cases, hearings, or decisions. Return a JSON array with keys: title, summary, date, url. Include 4-6 recent items covering rezonings, variances, or development proposals.',
      label: 'Phoenix Planning & Zoning',
      defaults: {
        type: 'PUBLIC_HEARING', jurisdiction: 'Phoenix', jurisdictionLevel: 'CITY',
        jurisdictionTags: ['Phoenix', 'Maricopa County', 'Arizona'],
        lat: 33.4484, lng: -112.0740,
      },
    },
    {
      url:   'https://recorder.maricopa.gov',
      goal:  'Find information about upcoming Maricopa County elections, ballot measures, or voting opportunities. Return a JSON array with keys: title, summary, date, url. Include 3-5 items.',
      label: 'Maricopa County Recorder',
      defaults: {
        type: 'BALLOT_INITIATIVE', jurisdiction: 'Maricopa County', jurisdictionLevel: 'COUNTY',
        jurisdictionTags: ['Maricopa County', 'Arizona'],
        lat: 33.4484, lng: -112.0740,
      },
    },
    {
      url:   'https://eoss.asu.edu/civic-engagement',
      goal:  'Find ASU student civic engagement opportunities, petitions, or campus issues. Return a JSON array with keys: title, summary, date, url. Include 3-5 items relevant to ASU students.',
      label: 'ASU Student Civic Engagement',
      defaults: {
        type: 'PETITION', jurisdiction: 'ASU Tempe Campus', jurisdictionLevel: 'CAMPUS',
        jurisdictionTags: ['ASU Tempe Campus', 'Tempe', 'Arizona'],
        lat: 33.4167, lng: -111.9298,
      },
    },
  ]

  const scrapedItems: CivicSeed[] = []

  for (const source of scrapeSources) {
    const raw = await scrape(source.url, source.goal, source.label)
    let added = 0
    for (const item of raw) {
      const normalized = normalizeScraped(item, source.defaults)
      if (normalized) { scrapedItems.push(normalized); added++ }
    }
    if (added > 0) console.log(`   [+] ${added} items from ${source.label}`)
  }

  console.log(`\n[OK] Tinyfish returned ${scrapedItems.length} usable items total\n`)

  // --- Step 4: Merge scraped + fallback ---
  console.log('[STEP 4/6] Merging scraped items with fallback data...')

  const scrapedTitleKeys = new Set(scrapedItems.map(i => i.title.toLowerCase().slice(0, 40)))
  const dedupedFallback  = FALLBACK_DATA.filter(fb => !scrapedTitleKeys.has(fb.title.toLowerCase().slice(0, 40)))

  const allItems: CivicSeed[] = [
    ...scrapedItems,
    ...dedupedFallback.map(fb => ({
      ...fb,
      targetSupport: targetSupportFor(fb.type),
      tags: [...new Set([...fb.tags, ...demographicTags(fb.category, fb.tags)])],
      fromScrape: false,
    })),
  ]

  console.log(`[OK] ${allItems.length} total items (${scrapedItems.length} scraped + ${dedupedFallback.length} fallback)\n`)

  // --- Step 5: Insert civic items ---
  console.log(`[STEP 5/6] Inserting ${allItems.length} civic items...`)

  const usedSlugs     = new Set<string>()
  const insertedItems: Array<{ id: string; title: string; summary: string; category: string; type: string; jurisdiction: string; fromScrape: boolean }> = []
  let   insertedCount = 0
  let   skippedCount  = 0

  for (const item of allItems) {
    try {
      const slug   = uniqueSlug(item.title, usedSlugs)
      const created = await prisma.civicItem.create({
        data: {
          title:                item.title.slice(0, 200),
          slug,
          category:             item.category as any,
          categories:           [item.category as any],
          type:                 item.type as any,
          status:               'ACTIVE',
          jurisdiction:         item.jurisdiction,
          jurisdictionTags:     item.jurisdictionTags,
          jurisdictionLevel:    item.jurisdictionLevel as any,
          districtIds:          item.districtIds,
          summary:              item.summary.slice(0, 2000),
          sourceUrl:            item.sourceUrl ?? null,
          deadline:             item.deadline ? new Date(item.deadline) : null,
          targetSupport:        item.targetSupport ?? null,
          currentSupport:       0,
          allowsOnlineSignature: item.type === 'PETITION',
          organizerId:          sys.id,
          isVerified:           true,
          latitude:             item.lat,
          longitude:            item.lng,
          tags:                 item.tags,
        },
      })
      insertedItems.push({
        id:           created.id,
        title:        created.title,
        summary:      item.summary.slice(0, 500),
        category:     item.category,
        type:         item.type,
        jurisdiction: item.jurisdiction,
        fromScrape:   item.fromScrape ?? false,
      })
      insertedCount++
      const src = item.fromScrape ? '[SCRAPED]' : '[FALLBACK]'
      console.log(`   ${src} ${item.title.slice(0, 65)}`)
    } catch (e: any) {
      skippedCount++
      console.log(`   [SKIP] ${e.message?.slice(0, 80)}`)
    }
  }

  console.log(`\n[OK] Inserted ${insertedCount} items (${skippedCount} skipped)\n`)

  // --- Step 6: AI summaries ---
  const scrapedInserted = insertedItems.filter(i => i.fromScrape)

  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('[STEP 6/6] Skipping AI summaries — ANTHROPIC_API_KEY not set')
    console.log('           Set it in your .env to enable AI summaries on scraped items.\n')
  } else if (scrapedInserted.length === 0) {
    console.log('[STEP 6/6] Skipping AI summaries — no scraped items were inserted\n')
  } else {
    console.log(`[STEP 6/6] Generating AI summaries for ${scrapedInserted.length} scraped items...`)
    let summaryCount = 0
    for (const item of scrapedInserted) {
      await generateSummary(item)
      summaryCount++
    }
    console.log(`\n[OK] Generated ${summaryCount} AI summaries\n`)
  }

  // --- Final report ---
  const totalInDb = await prisma.civicItem.count()
  const summaries = await prisma.aISummary.count()

  console.log('========================================')
  console.log('  Seed Complete')
  console.log('========================================')
  console.log(`  Civic items in DB : ${totalInDb}`)
  console.log(`    - Scraped       : ${scrapedItems.length}`)
  console.log(`    - Fallback      : ${dedupedFallback.length}`)
  console.log(`    - Skipped       : ${skippedCount}`)
  console.log(`  AI summaries      : ${summaries}`)
  console.log(`  Admin user        : ${sys.email}`)
  console.log('========================================\n')
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error('\n[FATAL]', e)
    await prisma.$disconnect()
    process.exit(1)
  })
