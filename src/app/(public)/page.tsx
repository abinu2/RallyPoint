import Link from 'next/link'
import { CIVIC_CATEGORIES } from '@/constants/categories'
import { AnimateIn } from '@/components/ui/AnimateIn'
import { ArrowRight } from 'lucide-react'

export default function LandingPage() {
  return (
    <div>

      {/* ── Hero ── */}
      <section className="section-gap site-wrap">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_400px] lg:gap-20">

          {/* Left — editorial text */}
          <div>
            <AnimateIn>
              <p className="label">Built for Arizona · Tempe · Phoenix · Maricopa</p>
            </AnimateIn>

            <AnimateIn delay={1}>
              <h1
                className="display mt-4"
                style={{
                  fontSize: 'var(--fs-4xl)',
                  lineHeight: 1.05,
                  letterSpacing: '-0.02em',
                  color: 'var(--co-text)',
                }}
              >
                Your voice<br />
                <em>shapes</em><br />
                your city.
              </h1>
            </AnimateIn>

            <AnimateIn delay={2}>
              <p
                className="mt-6 max-w-md leading-relaxed text-co-text-2"
                style={{ fontSize: 'var(--fs-md)' }}
              >
                Discover local civic issues, understand their impact with AI,
                and take meaningful action — designed for first-time voters and
                engaged students.
              </p>
            </AnimateIn>

            <AnimateIn delay={3}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/sign-up" className="btn btn-primary">
                  Start Making Impact
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/discover" className="btn btn-secondary">
                  Explore Issues
                </Link>
              </div>
            </AnimateIn>

            <AnimateIn delay={4}>
              <dl
                className="mt-10 flex gap-10 border-t pt-8 border-co-border"
              >
                {[
                  { num: '2,400+', label: 'Students engaged' },
                  { num: '180+',   label: 'Issues tracked' },
                  { num: '15',     label: 'Districts covered' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt
                      className="display"
                      style={{ fontSize: 'var(--fs-2xl)', color: 'var(--co-text)' }}
                    >
                      {stat.num}
                    </dt>
                    <dd style={{ fontSize: 'var(--fs-xs)', color: 'var(--co-text-3)', marginTop: '0.125rem' }}>
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </AnimateIn>
          </div>

          {/* Right — preview card */}
          <AnimateIn variant="scale" delay={2}>
            <div
              className="rounded-[var(--radius-xl)] p-1 shadow-card"
              style={{
                background: 'var(--co-bg-2)',
                border: '1px solid var(--co-border)',
              }}
            >
              <div
                className="rounded-[var(--radius-lg)] p-5"
                style={{ background: 'var(--co-bg)' }}
              >
                {/* Card meta */}
                <div className="mb-4 flex items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-medium"
                    style={{ background: 'var(--co-brand-bg)', color: 'var(--co-brand)' }}
                  >
                    Housing
                  </span>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-medium"
                    style={{ background: 'var(--co-bg-3)', color: 'var(--co-text-3)' }}
                  >
                    Tempe
                  </span>
                  <span
                    className="ml-auto flex items-center gap-1.5 text-xs font-medium"
                    style={{ color: 'var(--co-success)' }}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ background: 'var(--co-success)' }}
                    />
                    Active
                  </span>
                </div>

                <h3
                  className="display mb-2"
                  style={{ fontSize: 'var(--fs-lg)', color: 'var(--co-text)' }}
                >
                  Rent Stabilization Ordinance
                </h3>
                <p
                  className="mb-4 leading-relaxed"
                  style={{ fontSize: 'var(--fs-sm)', color: 'var(--co-text-3)' }}
                >
                  A proposed ordinance limiting annual rent increases to 3% and
                  strengthening tenant protections across Tempe neighborhoods.
                </p>

                <div
                  className="mb-1.5 flex justify-between font-medium"
                  style={{ fontSize: 'var(--fs-xs)', color: 'var(--co-text-3)' }}
                >
                  <span>234 supporters</span>
                  <span style={{ color: 'var(--co-brand)' }}>47%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: '47%' }} />
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                    style={{ background: 'var(--co-brand-bg)', color: 'var(--co-brand)' }}
                  >
                    ❤️ Support
                  </button>
                  <button
                    className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                    style={{ background: 'var(--co-bg-3)', color: 'var(--co-text-3)' }}
                  >
                    🔖 Save
                  </button>
                </div>
              </div>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="section-gap bg-co-bg-2">
        <div className="site-wrap">
          <AnimateIn>
            <p className="label">How it works</p>
            <h2
              className="display mt-3"
              style={{ fontSize: 'var(--fs-3xl)', color: 'var(--co-text)' }}
            >
              Civic participation,<br />
              <em>simplified.</em>
            </h2>
          </AnimateIn>

          <div className="relative mt-16 grid gap-10 md:grid-cols-4">
            {/* Connector rule */}
            <div
              className="absolute hidden md:block"
              style={{
                top: '1.1rem',
                left: '6%',
                right: '6%',
                height: '1px',
                background: 'var(--co-border)',
              }}
            />

            {[
              {
                num: '01',
                title: 'Discover',
                desc: 'Find local issues relevant to your neighborhood, interests, and district',
              },
              {
                num: '02',
                title: 'Understand',
                desc: 'Claude AI breaks down complex policies into plain language you can act on',
              },
              {
                num: '03',
                title: 'Engage',
                desc: 'Take action through a progressive ladder — from learning to leading',
              },
              {
                num: '04',
                title: 'Impact',
                desc: 'Track your participation and see your community influence grow over time',
              },
            ].map((step, i) => (
              <AnimateIn key={step.num} delay={i + 1}>
                <div className="relative">
                  <div
                    className="display mb-4"
                    style={{
                      fontSize: 'var(--fs-2xl)',
                      color: 'var(--co-brand)',
                      lineHeight: 1,
                    }}
                  >
                    {step.num}
                  </div>
                  <h3
                    className="mb-2 font-semibold"
                    style={{ color: 'var(--co-text)', fontSize: 'var(--fs-base)' }}
                  >
                    {step.title}
                  </h3>
                  <p style={{ color: 'var(--co-text-3)', fontSize: 'var(--fs-sm)', lineHeight: 1.6 }}>
                    {step.desc}
                  </p>
                </div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Browse by Topic ── */}
      <section className="section-gap-sm site-wrap">
        <AnimateIn>
          <p className="label mb-5">Browse by topic</p>
          <div className="flex flex-wrap gap-2">
            {CIVIC_CATEGORIES.filter((c) => c.value !== 'OTHER').map((cat) => (
              <Link
                key={cat.value}
                href={`/discover?category=${cat.value}`}
                className="pill"
              >
                {cat.label}
              </Link>
            ))}
          </div>
        </AnimateIn>
      </section>

      {/* ── Why RallyPoint ── */}
      <section className="section-gap bg-co-bg-2">
        <div className="site-wrap grid items-start gap-16 lg:grid-cols-[2fr_3fr]">
          {/* Left — editorial heading */}
          <AnimateIn variant="left">
            <p className="label">Built different</p>
            <h2
              className="display mt-3"
              style={{ fontSize: 'var(--fs-3xl)', color: 'var(--co-text)' }}
            >
              Real civic action,<br />
              <em>not noise.</em>
            </h2>
            <p
              className="mt-5 leading-relaxed text-co-text-2"
              style={{ fontSize: 'var(--fs-base)' }}
            >
              We built RallyPoint to cut through the noise and connect Arizona
              residents with the civic moments that actually shape their lives.
            </p>
          </AnimateIn>

          {/* Right — feature list */}
          <div className="space-y-8">
            {[
              {
                title: 'Verified Actions',
                desc: 'Every civic item is verified by organizers or local officials before it appears in the feed.',
              },
              {
                title: 'AI Transparency',
                desc: 'Claude AI summaries are clearly labeled, cite original sources, and cover multiple perspectives.',
              },
              {
                title: 'Moderated Community',
                desc: 'AI-assisted and human moderation keep discussions constructive and productive.',
              },
              {
                title: 'Fraud-Free Signatures',
                desc: 'Real-time fraud detection and rate limiting prevent signature abuse and bad actors.',
              },
            ].map((feat, i) => (
              <AnimateIn key={feat.title} delay={i + 1}>
                <div className="flex gap-4">
                  <div
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                    style={{ background: 'var(--co-brand)' }}
                  />
                  <div>
                    <h3
                      className="mb-1 font-semibold"
                      style={{ color: 'var(--co-text)', fontSize: 'var(--fs-base)' }}
                    >
                      {feat.title}
                    </h3>
                    <p style={{ color: 'var(--co-text-3)', fontSize: 'var(--fs-sm)', lineHeight: 1.6 }}>
                      {feat.desc}
                    </p>
                  </div>
                </div>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section-gap site-wrap">
        <div className="max-w-2xl">
          <AnimateIn>
            <p className="label">Free for Arizona students & residents</p>
            <h2
              className="display mt-4"
              style={{ fontSize: 'var(--fs-3xl)', color: 'var(--co-text)' }}
            >
              Ready to make your<br />
              <em>voice heard?</em>
            </h2>
          </AnimateIn>

          <AnimateIn delay={1}>
            <p
              className="mt-5 max-w-md leading-relaxed text-co-text-2"
              style={{ fontSize: 'var(--fs-md)' }}
            >
              Join thousands of engaged Arizonans taking action on the issues
              that matter most to their communities.
            </p>
          </AnimateIn>

          <AnimateIn delay={2}>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/sign-up" className="btn btn-primary">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sign-in"
                className="text-sm font-medium text-co-text-3 transition-colors hover:text-co-text"
              >
                Already have an account? Sign in
              </Link>
            </div>
          </AnimateIn>
        </div>
      </section>

    </div>
  )
}
