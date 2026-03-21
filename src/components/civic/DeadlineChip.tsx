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
    critical: 'bg-red-50 border-red-200 text-red-700',
    high:     'bg-orange-50 border-orange-200 text-orange-700',
    medium:   'bg-yellow-50 border-yellow-200 text-yellow-700',
    low:      'bg-stone-50 border-stone-200 text-stone-500',
    ended:    'bg-stone-50 border-stone-200 text-stone-400',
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
