export const metadata = {
  title: 'Contact Us | RallyPoint',
}

export default function ContactPage() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <h1 className="mb-4 text-4xl font-bold text-slate-900">Contact Us</h1>
      <p className="mb-10 text-lg text-slate-600">
        Have a question, feedback, or want to report an issue? We&apos;d love to hear from you.
      </p>

      <div className="space-y-8">
        {/* Contact options */}
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-xl">
              🐛
            </div>
            <h2 className="mb-1 font-semibold text-slate-900">Report a Bug</h2>
            <p className="mb-4 text-sm text-slate-600">
              Found something broken? Let us know so we can fix it.
            </p>
            <a
              href="https://github.com/abinu2/RallyPoint/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Open a GitHub Issue
            </a>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-xl">
              💡
            </div>
            <h2 className="mb-1 font-semibold text-slate-900">Feature Request</h2>
            <p className="mb-4 text-sm text-slate-600">
              Have an idea to improve civic engagement? Share it.
            </p>
            <a
              href="https://github.com/abinu2/RallyPoint/discussions"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Start a Discussion
            </a>
          </div>
        </div>

        {/* General contact */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-8">
          <h2 className="mb-2 text-xl font-bold text-slate-900">General Inquiries</h2>
          <p className="mb-4 text-slate-600">
            For partnership inquiries, press, or anything else, reach out directly.
          </p>
          <a
            href="mailto:hello@rallypoint.app"
            className="inline-block rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700"
          >
            Email Us
          </a>
        </div>
      </div>
    </div>
  )
}
