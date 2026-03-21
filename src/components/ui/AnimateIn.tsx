'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils/cn'

interface AnimateInProps {
  children: ReactNode
  className?: string
  variant?: 'up' | 'left' | 'scale'
  delay?: number
  threshold?: number
  once?: boolean
}

export function AnimateIn({
  children,
  className,
  variant = 'up',
  delay = 0,
  threshold = 0.12,
  once = true,
}: AnimateInProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in-view')
          if (once) observer.disconnect()
        } else if (!once) {
          el.classList.remove('in-view')
        }
      },
      { threshold }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, once])

  const variantClass = {
    up:    'reveal',
    left:  'reveal-left',
    scale: 'reveal-scale',
  }[variant]

  const delayClass = delay >= 1 && delay <= 6 ? `delay-${delay}` : ''

  return (
    <div ref={ref} className={cn(variantClass, delayClass, className)}>
      {children}
    </div>
  )
}
