import Link from 'next/link'
import { Home, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-co-bg px-4">
      <div className="w-full max-w-sm text-center">
        <div
          className="display mb-2"
          style={{ fontSize: 'var(--fs-5xl)', color: 'var(--co-border-2)', lineHeight: 1 }}
        >
          404
        </div>
        <h1
          className="display mb-3"
          style={{ fontSize: 'var(--fs-xl)', color: 'var(--co-text)' }}
        >
          Page not found
        </h1>
        <p className="mb-8 text-sm leading-relaxed text-co-text-3">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col gap-2.5">
          <Link href="/feed" className="btn btn-primary justify-center">
            <Home className="h-4 w-4" />
            Go to Feed
          </Link>
          <Link href="/discover" className="btn btn-secondary justify-center">
            <Compass className="h-4 w-4" />
            Discover Issues
          </Link>
        </div>
      </div>
    </div>
  )
}
