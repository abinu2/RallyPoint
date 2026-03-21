import { formatDeadline, getDeadlineUrgency } from '@/lib/utils/format'
import { cn } from '@/lib/utils/cn'
import { Clock, XCircle, AlertTriangle } from 'lucide-react'

interface DeadlineChipProps {
  deadline: Date | null
  className?: string
  showIcon?: boolean
}

export function DeadlineChip({ deadline, className, showIcon = true }: DeadlineChipProps) {
  if (!deadline) return null

  const urgency = getDeadlineUrgency(deadline)
  const formatted = formatDeadline(deadline)

  const styles = {
    critical: 'bg-red-500/10 border-red-500/25 text-red-400',
    high: 'bg-orange-500/10 border-orange-500/25 text-orange-400',
    medium: 'bg-yellow-500/10 border-yellow-500/25 text-yellow-400',
    low: 'bg-zinc-800/60 border-white/[0.06] text-zinc-400',
    ended: 'bg-zinc-800/40 border-white/[0.04] text-zinc-600',
  }

  const icons = {
    critical: AlertTriangle,
    high: Clock,
    medium: Clock,
    low: Clock,
    ended: XCircle,
  }

  const Icon = icons[urgency]

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
        styles[urgency],
        className
      )}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      <span>{formatted}</span>
    </div>
  )
}
