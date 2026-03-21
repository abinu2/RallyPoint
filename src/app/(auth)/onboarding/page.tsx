'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { cn } from '@/lib/utils/cn'
import { Check, MapPin, ChevronRight, Sparkles } from 'lucide-react'

// Demographic roles with their associated suggested categories
const COMMUNITY_ROLES = [
  {
    id: 'student',
    label: 'Student',
    description: 'College or university',
    emoji: '🎓',
    suggestedCategories: ['EDUCATION', 'HOUSING', 'TRANSIT', 'JOBS'],
  },
  {
    id: 'renter',
    label: 'Renter',
    description: 'Apartment or house tenant',
    emoji: '🏠',
    suggestedCategories: ['HOUSING', 'BUDGET', 'ZONING', 'CITY_SERVICES'],
  },
  {
    id: 'homeowner',
    label: 'Homeowner',
    description: 'Property owner',
    emoji: '🏡',
    suggestedCategories: ['ZONING', 'BUDGET', 'CITY_SERVICES', 'PUBLIC_SAFETY'],
  },
  {
    id: 'parent',
    label: 'Parent / Family',
    description: 'Raising kids in the area',
    emoji: '👨‍👩‍👧',
    suggestedCategories: ['EDUCATION', 'PUBLIC_SAFETY', 'HEALTHCARE', 'CITY_SERVICES'],
  },
  {
    id: 'worker',
    label: 'Worker',
    description: 'Employed in the area',
    emoji: '💼',
    suggestedCategories: ['JOBS', 'TRANSIT', 'HEALTHCARE', 'BUDGET'],
  },
  {
    id: 'business',
    label: 'Business Owner',
    description: 'Own or operate a business',
    emoji: '🏪',
    suggestedCategories: ['BUDGET', 'ZONING', 'JOBS', 'CITY_SERVICES'],
  },
  {
    id: 'organizer',
    label: 'Community Organizer',
    description: 'Engaged in civic work',
    emoji: '✊',
    suggestedCategories: ['CIVIL_RIGHTS', 'HOUSING', 'ENVIRONMENT', 'HEALTHCARE'],
  },
  {
    id: 'resident',
    label: 'Resident',
    description: 'Generally engaged citizen',
    emoji: '🌵',
    suggestedCategories: ['CITY_SERVICES', 'PUBLIC_SAFETY', 'ENVIRONMENT', 'TRANSIT'],
  },
]

type Step = 'role' | 'interests' | 'location' | 'done'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('role')
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [address, setAddress] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const role = COMMUNITY_ROLES.find((r) => r.id === selectedRole)

  const toggleCategory = (value: string) => {
    setSelectedCategories((prev) =>
      prev.includes(value) ? prev.filter((c) => c !== value) : [...prev, value]
    )
  }

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId)
    const r = COMMUNITY_ROLES.find((r) => r.id === roleId)
    if (r) {
      // Pre-select suggested categories for this role
      setSelectedCategories(r.suggestedCategories)
    }
  }

  const handleComplete = async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const onboardingResponse = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          interests: selectedCategories,
          communityRole: selectedRole,
        }),
      })

      if (!onboardingResponse.ok) {
        const data = await onboardingResponse.json().catch(() => null)
        throw new Error(data?.error || 'Failed to complete onboarding')
      }

      // Save address if provided
      if (address.trim()) {
        const addressResponse = await fetch('/api/user/address', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address: address.trim() }),
        }).catch(() => null)

        if (addressResponse && !addressResponse.ok) {
          const data = await addressResponse.json().catch(() => null)
          throw new Error(data?.error || 'Failed to save your address')
        }
      }

      router.replace('/feed')
    } catch (error: any) {
      console.error('Onboarding error:', error)
      setSubmitError(error.message || 'Failed to complete onboarding')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSkip = async () => {
    setSubmitError(null)
    try {
      const response = await fetch('/api/user/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interests: [], skip: true }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'Failed to skip onboarding')
      }

      router.replace('/feed')
    } catch (error: any) {
      console.error('Skip onboarding error:', error)
      setSubmitError(error.message || 'Failed to skip onboarding')
    }
  }

  // Progress
  const steps: Step[] = ['role', 'interests', 'location']
  const stepIndex = steps.indexOf(step)
  const progress = ((stepIndex + 1) / steps.length) * 100

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'var(--co-bg)' }}>
      {/* Header */}
      <div className="flex h-14 items-center justify-between px-6" style={{ borderBottom: '1px solid var(--co-border)' }}>
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: 'var(--co-brand)' }}>
            <svg className="h-3.5 w-3.5 text-white" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8.5 1 4 9h4.5L7 15l6-8H8.5L10 1z" />
            </svg>
          </div>
          <span className="text-sm font-bold" style={{ color: 'var(--co-text)' }}>RallyPoint</span>
        </div>
        <button onClick={handleSkip} className="text-sm" style={{ color: 'var(--co-text-3)' }}>
          Skip setup
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-1" style={{ background: 'var(--co-bg-3)' }}>
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${progress}%`, background: 'var(--co-brand)' }}
        />
      </div>

      <div className="flex flex-1 items-start justify-center p-6 pt-12">
        <div className="w-full max-w-xl">

          {/* ── Step 1: Community Role ── */}
          {step === 'role' && (
            <div>
              <p className="label mb-1" style={{ color: 'var(--co-brand)' }}>Step 1 of 3</p>
              <h1 className="display mb-2">How do you connect with this community?</h1>
              <p className="mb-8 text-sm" style={{ color: 'var(--co-text-3)' }}>
                This helps us surface the issues most relevant to your life.
              </p>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {COMMUNITY_ROLES.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleRoleSelect(r.id)}
                    className={cn(
                      'relative flex flex-col items-center gap-2 rounded-xl p-4 text-center transition-all',
                      selectedRole === r.id
                        ? 'border-2 text-white'
                        : 'border-2'
                    )}
                    style={
                      selectedRole === r.id
                        ? { background: 'var(--co-brand)', borderColor: 'var(--co-brand)' }
                        : { background: 'var(--co-bg-2)', borderColor: 'var(--co-border)', color: 'var(--co-text)' }
                    }
                  >
                    {selectedRole === r.id && (
                      <div className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-white/30">
                        <Check className="h-2.5 w-2.5 text-white" />
                      </div>
                    )}
                    <span className="text-2xl">{r.emoji}</span>
                    <div>
                      <p className="text-xs font-semibold">{r.label}</p>
                      <p className="mt-0.5 text-[10px] opacity-70">{r.description}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  onClick={() => selectedRole && setStep('interests')}
                  disabled={!selectedRole}
                  className="btn btn-primary flex items-center gap-2"
                  style={!selectedRole ? { opacity: 0.4 } : {}}
                >
                  Next: Pick Interests
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              {submitError ? (
                <p className="mt-4 text-sm" style={{ color: '#b42318' }}>
                  {submitError}
                </p>
              ) : null}
            </div>
          )}

          {/* ── Step 2: Interests ── */}
          {step === 'interests' && (
            <div>
              <p className="label mb-1" style={{ color: 'var(--co-brand)' }}>Step 2 of 3</p>
              <h1 className="display mb-1">What issues matter to you?</h1>
              {role && (
                <div className="mb-2 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--co-brand)' }} />
                  <p className="text-xs" style={{ color: 'var(--co-brand)' }}>
                    Pre-selected based on your {role.label} profile — adjust any time
                  </p>
                </div>
              )}
              <p className="mb-6 text-sm" style={{ color: 'var(--co-text-3)' }}>
                Select all that apply. You can change these later in your profile.
              </p>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CIVIC_CATEGORIES.map((cat) => {
                  const isSelected = selectedCategories.includes(cat.value)
                  const isSuggested = role?.suggestedCategories.includes(cat.value)
                  return (
                    <button
                      key={cat.value}
                      onClick={() => toggleCategory(cat.value)}
                      className={cn(
                        'relative flex items-center gap-3 rounded-xl p-3 text-left transition-all',
                        isSelected ? 'border-2' : 'border-2'
                      )}
                      style={
                        isSelected
                          ? { background: 'var(--co-brand-bg)', borderColor: 'var(--co-brand)' }
                          : { background: 'var(--co-bg-2)', borderColor: 'var(--co-border)' }
                      }
                    >
                      {isSelected && (
                        <div
                          className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full"
                          style={{ background: 'var(--co-brand)' }}
                        >
                          <Check className="h-2.5 w-2.5 text-white" />
                        </div>
                      )}
                      <span className="text-lg">{cat.icon}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold" style={{ color: isSelected ? 'var(--co-brand)' : 'var(--co-text)' }}>
                          {cat.label}
                        </p>
                        {isSuggested && !isSelected && (
                          <p className="text-[10px]" style={{ color: 'var(--co-text-3)' }}>Suggested</p>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>

              <p className="mt-3 text-xs" style={{ color: 'var(--co-text-3)' }}>
                {selectedCategories.length} {selectedCategories.length === 1 ? 'topic' : 'topics'} selected
              </p>

              <div className="mt-6 flex items-center justify-between">
                <button onClick={() => setStep('role')} className="btn btn-secondary text-sm">
                  ← Back
                </button>
                <button
                  onClick={() => setStep('location')}
                  className="btn btn-primary flex items-center gap-2"
                >
                  Next: Your Location
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* ── Step 3: Location ── */}
          {step === 'location' && (
            <div>
              <p className="label mb-1" style={{ color: 'var(--co-brand)' }}>Step 3 of 3</p>
              <h1 className="display mb-2">Where are you located?</h1>
              <p className="mb-6 text-sm" style={{ color: 'var(--co-text-3)' }}>
                Your address helps us show issues affecting your specific districts — city council,
                school board, state legislature. We only ever show your city and state publicly.
              </p>

              <div className="mb-4">
                <label className="label mb-2 block">Home or campus address</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--co-text-3)' }} />
                  <input
                    type="text"
                    placeholder="e.g. 1151 S Forest Ave, Tempe, AZ 85281"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="field w-full py-3 pl-9 pr-4"
                    autoFocus
                  />
                </div>
                <p className="mt-1.5 text-xs" style={{ color: 'var(--co-text-3)' }}>
                  Used only to match your voting districts. Never shared or sold.
                </p>
              </div>

              {/* Privacy assurance */}
              <div className="mb-6 rounded-xl p-4" style={{ background: 'var(--co-bg-2)', border: '1px solid var(--co-border)' }}>
                <p className="text-xs font-semibold mb-1.5" style={{ color: 'var(--co-text)' }}>
                  How we use your location
                </p>
                <ul className="space-y-1">
                  {[
                    'Match you to your city council, school board, and legislative districts',
                    'Surface issues that directly affect your neighborhood',
                    'Never show your full address — only city and state are visible to others',
                  ].map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs" style={{ color: 'var(--co-text-3)' }}>
                      <Check className="mt-0.5 h-3 w-3 shrink-0" style={{ color: 'var(--co-brand)' }} />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex items-center justify-between">
                <button onClick={() => setStep('interests')} className="btn btn-secondary text-sm">
                  ← Back
                </button>
                <div className="flex gap-2">
                  <button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="btn btn-secondary text-sm"
                    style={isSubmitting ? { opacity: 0.5 } : {}}
                  >
                    Skip location
                  </button>
                  <button
                    onClick={handleComplete}
                    disabled={isSubmitting}
                    className="btn btn-primary flex items-center gap-2 text-sm"
                    style={isSubmitting ? { opacity: 0.5 } : {}}
                  >
                    {isSubmitting ? 'Setting up…' : "Let's go!"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
