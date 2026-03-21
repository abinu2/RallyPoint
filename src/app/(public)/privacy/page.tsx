import Link from 'next/link'

export const metadata = {
  title: 'Privacy Policy | RallyPoint',
}

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-2 text-4xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mb-10 text-sm text-slate-500">Last updated: March 2026</p>

      <div className="prose prose-slate max-w-none space-y-8">
        <section>
          <h2 className="text-xl font-bold text-slate-900">1. Information We Collect</h2>
          <p className="mt-3 text-slate-600">
            When you create an account, we collect your name, email address, and profile photo
            through our authentication provider (Clerk). When you use RallyPoint, we also collect
            your address and district information to surface relevant civic issues in your area.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">2. How We Use Your Information</h2>
          <p className="mt-3 text-slate-600">
            We use your information solely to provide and improve the RallyPoint service:
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-slate-600">
            <li>Personalizing your civic issue feed based on your location and interests</li>
            <li>Tracking your engagement history and impact score</li>
            <li>Sending relevant civic updates for issues you follow</li>
            <li>Improving content moderation and platform safety</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">3. Data Sharing</h2>
          <p className="mt-3 text-slate-600">
            We do not sell your personal data. We share data only with service providers necessary
            to operate the platform (database hosting, authentication, analytics) and only to the
            extent required to provide those services.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">4. Data Retention</h2>
          <p className="mt-3 text-slate-600">
            Your account data is retained as long as your account is active. You may request
            deletion of your account and associated data at any time by contacting us.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">5. Security</h2>
          <p className="mt-3 text-slate-600">
            We use industry-standard security practices including encrypted connections (HTTPS),
            hashed identifiers for rate limiting, and role-based access controls. Authentication
            is handled by Clerk, a SOC 2 compliant provider.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">6. Contact</h2>
          <p className="mt-3 text-slate-600">
            For privacy-related questions or data requests, please{' '}
            <Link href="/contact" className="text-orange-600 hover:text-orange-700 underline">
              contact us
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
