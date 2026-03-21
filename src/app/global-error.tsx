'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Global layout error:', error)
  }, [error])

  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-md text-center">
            <h1 className="mb-3 text-2xl font-bold text-slate-900">
              Something went wrong
            </h1>
            <p className="mb-6 text-slate-600">
              A critical error occurred. Please try refreshing the page.
            </p>
            {error.digest && (
              <p className="mb-6 text-xs text-slate-500">Error ID: {error.digest}</p>
            )}
            <button
              onClick={reset}
              className="rounded-lg bg-orange-600 px-6 py-3 font-medium text-white hover:bg-orange-700"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  )
}
