'use client'

import { useEffect } from 'react'
import { AlertTriangle, RotateCcw, Home } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global error boundary caught:', error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center justify-center bg-co-bg px-4">
      <div className="w-full max-w-sm text-center">
        {/* Icon */}
        <div className="mb-6 flex justify-center">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-[var(--radius-lg)]"
            style={{ background: 'oklch(0.96 0.02 25)', border: '1px solid oklch(0.88 0.05 25)' }}
          >
            <AlertTriangle className="h-7 w-7" style={{ color: 'var(--co-error)' }} />
          </div>
        </div>

        <h1
          className="display mb-2"
          style={{ fontSize: 'var(--fs-xl)', color: 'var(--co-text)' }}
        >
          Something went wrong
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-co-text-3">
          We hit an unexpected error. It&apos;s been logged and we&apos;ll look into it.
        </p>

        {error.digest && (
          <p
            className="mb-6 rounded-[var(--radius)] px-4 py-2 font-mono text-xs text-co-text-3"
            style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}
          >
            {error.digest}
          </p>
        )}

        <div className="flex flex-col gap-2.5">
          <button onClick={reset} className="btn btn-primary justify-center">
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <a href="/feed" className="btn btn-secondary justify-center">
            <Home className="h-4 w-4" />
            Return to Feed
          </a>
        </div>
      </div>
    </div>
  )
}
