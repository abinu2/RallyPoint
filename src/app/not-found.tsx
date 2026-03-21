import Link from 'next/link'
import { Home, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="orb h-[400px] w-[400px] animate-pulse-glow bg-orange-500 opacity-[0.08] blur-[100px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>

      <div className="relative w-full max-w-sm text-center">
        <div className="mb-2 text-8xl font-bold tracking-tighter text-white/10">404</div>
        <h1 className="mb-2 text-xl font-bold text-white">Page not found</h1>
        <p className="mb-8 text-sm text-zinc-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col gap-2.5">
          <Link href="/feed" className="btn-primary justify-center">
            <Home className="h-4 w-4" />
            Go to Feed
          </Link>
          <Link href="/discover" className="btn-secondary justify-center">
            <Compass className="h-4 w-4" />
            Discover Issues
          </Link>
        </div>
      </div>
    </div>
  )
}
