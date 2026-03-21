import Link from 'next/link'

export default function TermsPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mb-10 text-sm text-slate-500">Last updated: January 2025</p>

      <div className="space-y-10 text-slate-700">
        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Acceptance of Terms</h2>
          <p className="leading-relaxed">
            By using RallyPoint, you agree to these terms. If you do not agree, please do not use
            the platform. We may update these terms periodically — continued use constitutes
            acceptance of any changes.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Use of the Platform</h2>
          <p className="leading-relaxed">
            RallyPoint is a civic engagement platform for residents of Tempe, Phoenix, and Maricopa
            County. You agree to use it only for lawful purposes and in a manner that does not
            infringe the rights of others or restrict their use of the platform.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">User Content</h2>
          <p className="leading-relaxed">
            You are responsible for any content you post. By submitting content, you grant
            RallyPoint a non-exclusive license to display it on the platform. We reserve the right
            to remove content that violates our community guidelines.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Disclaimer</h2>
          <p className="leading-relaxed">
            RallyPoint provides civic information for educational purposes. We are not a government
            entity and do not guarantee the accuracy or completeness of any civic data. Always
            verify important information with official government sources.
          </p>
        </section>

        <section>
          <h2 className="mb-3 text-xl font-bold text-slate-900">Contact</h2>
          <p className="leading-relaxed">
            Questions about these terms?{' '}
            <Link href="/contact" className="text-orange-600 hover:underline">
              Contact us
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
