import Link from 'next/link'

export const metadata = {
  title: 'Terms of Service | RallyPoint',
}

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-2 text-4xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mb-10 text-sm text-slate-500">Last updated: March 2026</p>

      <div className="space-y-8">
        <section>
          <h2 className="text-xl font-bold text-slate-900">1. Acceptance of Terms</h2>
          <p className="mt-3 text-slate-600">
            By accessing or using RallyPoint, you agree to be bound by these Terms of Service.
            If you do not agree, please do not use the platform.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">2. Use of the Platform</h2>
          <p className="mt-3 text-slate-600">
            RallyPoint is a civic engagement platform. You agree to use it only for lawful
            purposes and in ways that do not infringe the rights of others. You must not:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-600">
            <li>Post false, misleading, or defamatory content</li>
            <li>Harass, threaten, or intimidate other users</li>
            <li>Attempt to manipulate civic engagement metrics</li>
            <li>Use automated tools to scrape or abuse the platform</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">3. User Content</h2>
          <p className="mt-3 text-slate-600">
            You retain ownership of content you post. By posting, you grant RallyPoint a
            non-exclusive license to display and distribute that content within the platform.
            Content that violates our community guidelines may be removed by moderators.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">4. Account Termination</h2>
          <p className="mt-3 text-slate-600">
            We reserve the right to suspend or terminate accounts that violate these terms.
            You may delete your account at any time through your profile settings.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">5. Disclaimers</h2>
          <p className="mt-3 text-slate-600">
            RallyPoint provides civic information for educational and engagement purposes. We do
            not guarantee the accuracy or completeness of information about civic issues,
            representatives, or government proceedings. Always verify with official sources.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">6. Limitation of Liability</h2>
          <p className="mt-3 text-slate-600">
            RallyPoint is provided &ldquo;as is&rdquo; without warranties of any kind. We are not liable
            for any damages arising from your use of the platform.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">7. Changes to Terms</h2>
          <p className="mt-3 text-slate-600">
            We may update these terms from time to time. Continued use of the platform after
            changes constitutes acceptance of the new terms.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">8. Contact</h2>
          <p className="mt-3 text-slate-600">
            Questions about these terms?{' '}
            <Link href="/contact" className="text-orange-600 hover:text-orange-700 underline">
              Get in touch with us.
            </Link>
          </p>
        </section>
      </div>
    </div>
  )
}
