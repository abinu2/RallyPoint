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
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="orb h-[400px] w-[400px] animate-pulse-glow bg-red-600 opacity-[0.08] blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>

      <div className="relative w-full max-w-sm text-center">
        {/* Icon */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10">
            <AlertTriangle className="h-8 w-8 text-red-400" />
          </div>
        </div>

        <h1 className="mb-2 text-xl font-bold text-white">Something went wrong</h1>
        <p className="mb-6 text-sm leading-relaxed text-zinc-500">
          We hit an unexpected error. It&apos;s been logged and we&apos;ll look into it.
        </p>

        {error.digest && (
          <p className="mb-6 rounded-xl border border-white/[0.06] bg-white/[0.03] px-4 py-2 font-mono text-xs text-zinc-600">
            {error.digest}
          </p>
        )}

        <div className="flex flex-col gap-2.5">
          <button onClick={reset} className="btn-primary justify-center">
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <a href="/feed" className="btn-secondary justify-center">
            <Home className="h-4 w-4" />
            Return to Feed
          </a>
        </div>
      </div>
    </div>
  )
}
