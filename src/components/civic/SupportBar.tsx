'use client'

import { formatSupport } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'
import { CheckCircle2 } from 'lucide-react'

interface SupportBarProps {
  currentSupport: number
  targetSupport: number | null
  className?: string
  showText?: boolean
  animated?: boolean
}

export function SupportBar({
  currentSupport,
  targetSupport,
  className,
  showText = true,
  animated = true,
}: SupportBarProps) {
  if (!targetSupport) {
    return (
      <div className={cn('text-xs text-zinc-500', className)}>
        <span className="font-semibold text-zinc-300">{currentSupport.toLocaleString()}</span>{' '}
        supporters
      </div>
    )
  }

  const percentage = Math.min(100, (currentSupport / targetSupport) * 100)
  const isComplete = currentSupport >= targetSupport

  return (
    <div className={cn('space-y-2', className)}>
      {/* Track */}
      <div className="progress-track">
        <div
          className={cn(
            'progress-fill',
            isComplete && 'from-emerald-500 to-emerald-400',
            animated && 'animate-in slide-in-from-left duration-700'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Text */}
      {showText && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {isComplete ? (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Goal reached!
              </span>
            ) : (
              <span className="text-xs text-zinc-500">
                {formatSupport(currentSupport, targetSupport)}
              </span>
            )}
          </div>
          <span className={cn(
            'text-xs font-semibold',
            isComplete ? 'text-emerald-400' : 'text-orange-400'
          )}>
            {percentage.toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  )
}
