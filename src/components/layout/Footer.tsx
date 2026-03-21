import Link from 'next/link'
import { Zap } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600">
                <Zap className="h-4 w-4 text-white" fill="currentColor" />
              </div>
              <span className="text-[15px] font-bold text-white">RallyPoint</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Civic engagement for Tempe, Phoenix &amp; Maricopa County.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-500/5 px-3 py-1 text-xs font-medium text-orange-500/70">
              🌵 Arizona First
            </div>
          </div>

          {/* Product */}
          <div>
            <h3 className="section-label mb-4">Product</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/discover', label: 'Discover Issues' },
                { href: '/community', label: 'Community' },
                { href: '/about', label: 'How It Works' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-zinc-600 transition-colors hover:text-zinc-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="section-label mb-4">Resources</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/about', label: 'About' },
                { href: '/privacy', label: 'Privacy Policy' },
                { href: '/terms', label: 'Terms of Service' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-zinc-600 transition-colors hover:text-zinc-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h3 className="section-label mb-4">Connect</h3>
            <ul className="space-y-3 text-sm">
              {[
                { href: '/contact', label: 'Contact' },
                { href: 'https://github.com', label: 'GitHub', external: true },
                { href: 'https://twitter.com', label: 'Twitter', external: true },
              ].map((link) => (
                <li key={link.href}>
                  {'external' in link && link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-600 transition-colors hover:text-zinc-300"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link href={link.href} className="text-zinc-600 transition-colors hover:text-zinc-300">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 border-t border-white/[0.06] pt-8 flex flex-col items-center gap-2 text-center sm:flex-row sm:justify-between">
          <p className="text-xs text-zinc-700">
            &copy; {new Date().getFullYear()} RallyPoint. Built for civic participation.
          </p>
          <p className="text-xs text-zinc-700">
            Powered by Claude AI · Serving Arizona
          </p>
        </div>
      </div>
    </footer>
  )
}
