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
        'flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-co-border bg-co-bg-2 p-16 text-center',
        className
      )}
    >
      {Icon && (
        <div
          className="mb-5 flex h-12 w-12 items-center justify-center rounded-[var(--radius)]"
          style={{ background: 'var(--co-bg-3)', border: '1px solid var(--co-border)' }}
        >
          <Icon className="h-6 w-6 text-co-text-3" />
        </div>
      )}

      <h3
        className="mb-2 text-base font-semibold text-co-text"
      >
        {title}
      </h3>

      {description && (
        <p className="mb-7 max-w-sm text-sm leading-relaxed text-co-text-3">{description}</p>
      )}

      {action && (
        action.href ? (
          <Link href={action.href} className="btn btn-primary">
            {action.label}
          </Link>
        ) : (
          <button onClick={action.onClick} className="btn btn-primary">
            {action.label}
          </button>
        )
      )}
    </div>
  )
}
