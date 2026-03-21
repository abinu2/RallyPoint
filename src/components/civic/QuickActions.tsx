'use client'

import { useState } from 'react'
import { Bookmark, Share2, Heart } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { EngagementAction } from '@prisma/client'

interface QuickActionsProps {
  civicItemId: string
  civicItemSlug: string
  currentSupport: number
  userActions?: EngagementAction[]
  onEngage?: (action: EngagementAction) => Promise<void>
  className?: string
}

export function QuickActions({
  civicItemId,
  civicItemSlug,
  currentSupport,
  userActions = [],
  onEngage,
  className,
}: QuickActionsProps) {
  const [optimisticActions, setOptimisticActions] = useState<Set<EngagementAction>>(
    new Set(userActions)
  )
  const [optimisticSupport, setOptimisticSupport] = useState(currentSupport)
  const [isLoading, setIsLoading] = useState<EngagementAction | null>(null)

  const hasSupported = optimisticActions.has('SUPPORT')
  const hasSaved = optimisticActions.has('SAVE')

  const handleAction = async (action: EngagementAction) => {
    if (!onEngage || isLoading) return
    setIsLoading(action)

    const newActions = new Set(optimisticActions)
    if (action === 'SUPPORT') {
      if (hasSupported) {
        newActions.delete('SUPPORT')
        setOptimisticSupport((p) => p - 1)
      } else {
        newActions.add('SUPPORT')
        setOptimisticSupport((p) => p + 1)
      }
    } else if (action === 'SAVE') {
      hasSaved ? newActions.delete('SAVE') : newActions.add('SAVE')
    }
    setOptimisticActions(newActions)

    try {
      await onEngage(action)
    } catch {
      setOptimisticActions(new Set(userActions))
      setOptimisticSupport(currentSupport)
    } finally {
      setIsLoading(null)
    }
  }

  const handleShare = async () => {
    const url = `${window.location.origin}/issues/${civicItemSlug}`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Check out this civic issue', url })
      } catch { /* cancelled */ }
    } else {
      try {
        await navigator.clipboard.writeText(url)
      } catch { /* failed */ }
    }
  }

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {/* Save */}
      <button
        onClick={() => handleAction('SAVE')}
        disabled={!!isLoading}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95',
          hasSaved
            ? 'bg-orange-500/15 text-orange-400 hover:bg-orange-500/20'
            : 'bg-white/[0.04] text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-300',
          isLoading === 'SAVE' && 'opacity-50'
        )}
      >
        <Bookmark className={cn('h-3.5 w-3.5', hasSaved && 'fill-current')} />
        <span className="hidden sm:inline">{hasSaved ? 'Saved' : 'Save'}</span>
      </button>

      {/* Share */}
      <button
        onClick={handleShare}
        className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-zinc-500 transition-all duration-200 hover:bg-white/[0.08] hover:text-zinc-300 active:scale-95"
      >
        <Share2 className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Share</span>
      </button>

      {/* Support */}
      <button
        onClick={() => handleAction(hasSupported ? 'UNSUPPORT' : 'SUPPORT')}
        disabled={!!isLoading}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95',
          hasSupported
            ? 'bg-orange-500 text-white hover:bg-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.3)]'
            : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20',
          isLoading === 'SUPPORT' && 'opacity-50'
        )}
      >
        <Heart className={cn('h-3.5 w-3.5', hasSupported && 'fill-current')} />
        <span className="font-semibold">{optimisticSupport.toLocaleString()}</span>
        <span className="hidden sm:inline">{hasSupported ? 'Supported' : 'Support'}</span>
      </button>
    </div>
  )
}
