import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import Link from 'next/link'

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: {
    label: string
    onClick?: () => void
    href?: string
  }
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-zinc-900/50 p-16 text-center',
        className
      )}
    >
      {Icon && (
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.04]">
          <Icon className="h-7 w-7 text-zinc-600" />
        </div>
      )}

      <h3 className="mb-2 text-base font-semibold text-zinc-200">{title}</h3>

      {description && (
        <p className="mb-7 max-w-sm text-sm leading-relaxed text-zinc-500">{description}</p>
      )}

      {action && (
        action.href ? (
          <Link href={action.href} className="btn-primary">
            {action.label}
          </Link>
        ) : (
          <button onClick={action.onClick} className="btn-primary">
            {action.label}
          </button>
        )
      )}
    </div>
  )
}
