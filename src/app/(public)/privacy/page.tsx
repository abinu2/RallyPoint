import Link from 'next/link'

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mb-10 text-sm text-slate-500">Last updated: January 2025</p>

      <div className="space-y-10 text-slate-700">
        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Information We Collect</h2>
          <p className="leading-relaxed">
            We collect information you provide directly — such as your name, email address, and
            location — when you create an account or interact with civic issues on RallyPoint.
            We also collect usage data to improve the platform experience.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">How We Use Your Information</h2>
          <p className="leading-relaxed">
            Your information is used to personalize your civic feed, track your engagement history,
            and surface relevant local issues. We do not sell your personal data to third parties.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Data Sharing</h2>
          <p className="leading-relaxed">
            We may share anonymized, aggregated data with civic organizations and local government
            partners to help them understand community engagement. Individual data is never shared
            without your explicit consent.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Your Rights</h2>
          <p className="leading-relaxed">
            You can request access to, correction of, or deletion of your personal data at any time
            by contacting us. You may also delete your account from your profile settings.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Contact</h2>
          <p className="leading-relaxed">
            Questions about this policy?{' '}
            <Link href="/contact" className="text-orange-600 hover:underline">
              Reach out to us
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
