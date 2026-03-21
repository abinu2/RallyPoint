'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { href: '/about',     label: 'How It Works' },
  { href: '/community', label: 'Community' },
  { href: '/sign-in',   label: 'Sign In' },
  { href: '/sign-up',   label: 'Get Started' },
]

export function PublicMobileMenu() {
  const [open, setOpen] = useState(false)

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
        className="rounded-lg p-1.5 transition-colors"
        style={{ color: 'var(--co-text-3)' }}
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
            style={{ background: 'color-mix(in oklch, var(--co-bg-inv) 30%, transparent)', backdropFilter: 'blur(4px)' }}
          />

          {/* Dropdown */}
          <div
            className="animate-slide-up absolute right-4 top-[calc(100%+0.5rem)] z-50 w-52 rounded-[var(--radius-lg)] p-1.5 shadow-card"
            style={{ background: 'var(--co-bg)', border: '1px solid var(--co-border)' }}
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-[var(--radius)] px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-co-bg-3"
                style={{ color: 'var(--co-text-2)' }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
