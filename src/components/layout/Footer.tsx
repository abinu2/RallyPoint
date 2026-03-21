import Link from 'next/link'

export function Footer() {
  return (
    <footer
      className="border-t border-co-border bg-co-bg-2"
    >
      <div className="site-wrap py-12">
        <div className="grid gap-10 md:grid-cols-4">

          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl"
                style={{ background: 'var(--co-brand)' }}
              >
                <svg className="h-4 w-4 text-white" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M8.5 1 4 9h4.5L7 15l6-8H8.5L10 1z" />
                </svg>
              </div>
              <span className="text-[15px] font-bold tracking-tight text-co-text">RallyPoint</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-co-text-3">
              Civic engagement for Tempe, Phoenix &amp; Maricopa County.
            </p>
            <div
              className="mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
              style={{
                border: '1px solid var(--co-brand-bg2)',
                background: 'var(--co-brand-bg)',
                color: 'var(--co-brand)',
              }}
            >
              🌵 Arizona First
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="label mb-4">Product</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/discover', label: 'Discover Issues' },
                { href: '/community', label: 'Community' },
                { href: '/about',    label: 'How It Works' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-co-text-3 transition-colors hover:text-co-text">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="label mb-4">Resources</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/about',   label: 'About' },
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms',   label: 'Terms of Service' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-co-text-3 transition-colors hover:text-co-text">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="label mb-4">Connect</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/contact',           label: 'Contact',  external: false },
                { href: 'https://github.com', label: 'GitHub',   external: true },
                { href: 'https://twitter.com',label: 'Twitter',  external: true },
              ].map((link) =>
                link.external ? (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-co-text-3 transition-colors hover:text-co-text"
                    >
                      {link.label}
                    </a>
                  </li>
                ) : (
                  <li key={link.href}>
                    <Link href={link.href} className="text-co-text-3 transition-colors hover:text-co-text">
                      {link.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div
          className="mt-10 flex flex-col items-center gap-2 border-t pt-8 text-center sm:flex-row sm:justify-between border-co-border"
        >
          <p className="text-xs text-co-text-3">
            &copy; {new Date().getFullYear()} RallyPoint. Built for civic participation.
          </p>
          <p className="text-xs text-co-text-3">
            Powered by Claude AI · Serving Arizona
          </p>
        </div>
      </div>
    </footer>
  )
}
