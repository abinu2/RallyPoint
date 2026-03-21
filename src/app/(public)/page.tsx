import Link from 'next/link'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import {
  ArrowRight,
  Zap,
  Sparkles,
  TrendingUp,
  MapPin,
  Shield,
  Brain,
  Users,
  ChevronRight,
} from 'lucide-react'

const categoryIconMap: Record<string, React.ReactNode> = {
  HOUSING: '🏠',
  EDUCATION: '🎓',
  TRANSIT: '🚌',
  PUBLIC_SAFETY: '🛡️',
  HEALTHCARE: '❤️',
  JOBS: '💼',
  ENVIRONMENT: '🌿',
  CIVIL_RIGHTS: '⚖️',
  CITY_SERVICES: '🏙️',
  BUDGET: '💰',
  STUDENT: '📚',
  OTHER: '📋',
}

const categoryGradients: Record<string, string> = {
  HOUSING: 'from-blue-500/20 to-blue-600/5 border-blue-500/20',
  EDUCATION: 'from-purple-500/20 to-purple-600/5 border-purple-500/20',
  TRANSIT: 'from-green-500/20 to-green-600/5 border-green-500/20',
  PUBLIC_SAFETY: 'from-red-500/20 to-red-600/5 border-red-500/20',
  HEALTHCARE: 'from-pink-500/20 to-pink-600/5 border-pink-500/20',
  JOBS: 'from-amber-500/20 to-amber-600/5 border-amber-500/20',
  ENVIRONMENT: 'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
  CIVIL_RIGHTS: 'from-indigo-500/20 to-indigo-600/5 border-indigo-500/20',
  CITY_SERVICES: 'from-cyan-500/20 to-cyan-600/5 border-cyan-500/20',
  BUDGET: 'from-yellow-500/20 to-yellow-600/5 border-yellow-500/20',
  STUDENT: 'from-violet-500/20 to-violet-600/5 border-violet-500/20',
  OTHER: 'from-zinc-500/20 to-zinc-600/5 border-zinc-500/20',
}

export default function LandingPage() {
  return (
    <div className="flex flex-col">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden px-4 pb-24 pt-20 md:pb-32 md:pt-28">
        {/* Ambient orbs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="orb h-[600px] w-[600px] animate-pulse-glow bg-orange-500 opacity-[0.12] blur-[120px] top-[-100px] left-[-100px]" />
          <div className="orb h-[400px] w-[400px] animate-pulse-glow bg-blue-600 opacity-[0.08] blur-[100px] bottom-0 right-0" style={{ animationDelay: '1.5s' }} />
          {/* Grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)`,
              backgroundSize: '64px 64px',
            }}
          />
        </div>

        <div className="relative mx-auto max-w-7xl">
          {/* Badge */}
          <div className="mb-8 flex justify-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-400">
              <Zap className="h-3.5 w-3.5" fill="currentColor" />
              Built for Arizona civic engagement
            </div>
          </div>

          {/* Headline */}
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-6 text-5xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">
              Your voice{' '}
              <span className="gradient-text-orange">shapes</span>
              {' '}your city
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-zinc-400 md:text-xl">
              Discover local civic issues, understand their impact with AI, and take meaningful action.
              Designed for first-time voters and engaged students in Tempe, Phoenix & Maricopa County.
            </p>

            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/sign-up"
                className="btn-primary group text-base px-7 py-3"
              >
                Start Making Impact
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/discover"
                className="btn-secondary text-base px-7 py-3"
              >
                Explore Issues
              </Link>
            </div>
          </div>

          {/* Hero card preview */}
          <div className="mx-auto mt-16 max-w-2xl">
            <div className="glass rounded-2xl p-1 shadow-[0_0_60px_rgba(249,115,22,0.1)]">
              <div className="rounded-xl bg-zinc-900 p-5">
                {/* Fake card header */}
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-blue-500/15 px-2.5 py-1 text-xs font-medium text-blue-400">Housing</span>
                    <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-zinc-400">Tempe</span>
                  </div>
                  <span className="flex items-center gap-1 text-xs text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Active
                  </span>
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">Rent Stabilization Ordinance</h3>
                <p className="mb-4 text-sm leading-relaxed text-zinc-400">
                  A proposed ordinance limiting annual rent increases to 3% and strengthening tenant protections across Tempe neighborhoods.
                </p>
                {/* Progress */}
                <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-500">
                  <span>234 supporters</span>
                  <span className="font-medium text-orange-400">47%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '47%' }} />
                </div>
                {/* Actions */}
                <div className="mt-4 flex items-center gap-2">
                  <button className="flex items-center gap-1.5 rounded-xl bg-orange-500/15 px-3 py-1.5 text-xs font-medium text-orange-400">
                    ❤️ Support
                  </button>
                  <button className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-400">
                    🔖 Save
                  </button>
                  <button className="flex items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-400">
                    <Sparkles className="h-3 w-3 text-purple-400" />
                    AI Summary
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Stats bar */}
          <div className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/[0.06]">
            {[
              { num: '2,400+', label: 'Students Engaged' },
              { num: '180+', label: 'Issues Tracked' },
              { num: '15', label: 'Districts Covered' },
            ].map((stat, i) => (
              <div key={i} className="bg-zinc-900/60 px-6 py-4 text-center backdrop-blur-sm">
                <div className="text-2xl font-bold text-white">{stat.num}</div>
                <div className="mt-0.5 text-xs text-zinc-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="relative px-4 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="section-label mb-3">How It Works</p>
            <h2 className="display-sm text-white">
              Civic participation,{' '}
              <span className="gradient-text-orange">redesigned</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-zinc-400">
              From discovering local issues to taking real action — all in one place
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-4">
            {[
              {
                step: '01',
                icon: <MapPin className="h-5 w-5" />,
                title: 'Discover',
                description: 'Find local issues relevant to your neighborhood, interests, and district',
                color: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
              },
              {
                step: '02',
                icon: <Brain className="h-5 w-5" />,
                title: 'Understand',
                description: 'Claude AI breaks down complex policies into plain language you can act on',
                color: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
              },
              {
                step: '03',
                icon: <Zap className="h-5 w-5" />,
                title: 'Engage',
                description: 'Take action through a progressive engagement ladder — from learning to leading',
                color: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
              },
              {
                step: '04',
                icon: <TrendingUp className="h-5 w-5" />,
                title: 'Impact',
                description: 'Track your civic participation and see your community influence grow',
                color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
              },
            ].map((step, i) => (
              <div
                key={i}
                className="card group p-6 hover:border-white/[0.14]"
              >
                <div className={`mb-4 inline-flex rounded-xl border p-2.5 ${step.color}`}>
                  {step.icon}
                </div>
                <div className="mb-2 text-xs font-semibold text-zinc-700">{step.step}</div>
                <h3 className="mb-2 text-base font-bold text-white">{step.title}</h3>
                <p className="text-sm leading-relaxed text-zinc-500">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="px-4 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="section-label mb-3">12 Issue Categories</p>
            <h2 className="display-sm text-white">
              See what&apos;s happening{' '}
              <span className="gradient-text">near you</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {CIVIC_CATEGORIES.map((category) => {
              const gradient = categoryGradients[category.value] || categoryGradients.OTHER
              const icon = categoryIconMap[category.value] || '📋'
              return (
                <Link
                  key={category.value}
                  href={`/discover?category=${category.value}`}
                  className={`group flex flex-col gap-3 rounded-2xl border bg-gradient-to-br p-5 transition-all duration-300 ${gradient} hover:-translate-y-0.5 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)]`}
                >
                  <span className="text-2xl">{icon}</span>
                  <div>
                    <h3 className="font-semibold text-white">{category.label}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">{category.description}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-zinc-600 transition-colors group-hover:text-zinc-400">
                    Explore <ChevronRight className="h-3 w-3" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Feature Highlights ── */}
      <section className="relative overflow-hidden px-4 py-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="orb h-[500px] w-[500px] animate-pulse-glow bg-purple-600 opacity-[0.07] blur-[100px] -top-20 right-0" />
        </div>
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="section-label mb-3">Built Different</p>
            <h2 className="display-sm text-white">
              Real civic participation,{' '}
              <span className="gradient-text-orange">not noise</span>
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                icon: <Shield className="h-5 w-5 text-emerald-400" />,
                bg: 'bg-emerald-500/10 border-emerald-500/20',
                title: 'Verified Actions',
                description: 'Every civic item is verified by organizers or local officials before it appears in the feed.',
              },
              {
                icon: <Brain className="h-5 w-5 text-purple-400" />,
                bg: 'bg-purple-500/10 border-purple-500/20',
                title: 'AI Transparency',
                description: 'Claude AI summaries are clearly labeled, cite original sources, and cover multiple perspectives.',
              },
              {
                icon: <Users className="h-5 w-5 text-blue-400" />,
                bg: 'bg-blue-500/10 border-blue-500/20',
                title: 'Moderated Community',
                description: 'AI-assisted and human moderation keep discussions constructive and productive.',
              },
              {
                icon: <Sparkles className="h-5 w-5 text-orange-400" />,
                bg: 'bg-orange-500/10 border-orange-500/20',
                title: 'Fraud-Free',
                description: 'Real-time fraud detection and rate limiting prevent signature abuse and bad actors.',
              },
            ].map((feature, i) => (
              <div key={i} className="card flex gap-4 p-6 hover:border-white/[0.14]">
                <div className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${feature.bg}`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="mb-1.5 font-semibold text-white">{feature.title}</h3>
                  <p className="text-sm leading-relaxed text-zinc-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative overflow-hidden px-4 py-24">
        <div className="pointer-events-none absolute inset-0">
          <div className="orb h-[600px] w-[600px] animate-pulse-glow bg-orange-500 opacity-[0.12] blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-sm font-medium text-orange-400">
            <Zap className="h-3.5 w-3.5" fill="currentColor" />
            Free for Arizona students & residents
          </div>
          <h2 className="mb-5 text-4xl font-bold tracking-tight text-white md:text-5xl">
            Ready to make your voice heard?
          </h2>
          <p className="mb-8 text-lg text-zinc-400">
            Join thousands of engaged Arizonans taking action on the issues that matter most
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/sign-up" className="btn-primary group text-base px-8 py-3.5">
              Get Started Free
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/sign-in" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
              Already have an account? Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
