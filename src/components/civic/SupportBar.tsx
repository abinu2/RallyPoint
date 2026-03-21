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
      <div className={cn('text-xs text-co-text-3', className)}>
        <span className="font-semibold text-co-text">{currentSupport.toLocaleString()}</span>{' '}
        supporters
      </div>
    )
  }

  const percentage = Math.min(100, (currentSupport / targetSupport) * 100)
  const isComplete = currentSupport >= targetSupport

  return (
    <div className={cn('space-y-2', className)}>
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

      {showText && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {isComplete ? (
              <span className="flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--co-success)' }}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Goal reached!
              </span>
            ) : (
              <span className="text-xs text-co-text-3">
                {formatSupport(currentSupport, targetSupport)}
              </span>
            )}
          </div>
          <span
            className="text-xs font-semibold"
            style={{ color: isComplete ? 'var(--co-success)' : 'var(--co-brand)' }}
          >
            {percentage.toFixed(0)}%
          </span>
        </div>
      )}
    </div>
  )
}
