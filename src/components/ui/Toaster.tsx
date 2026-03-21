'use client'

import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:bg-zinc-900 group-[.toaster]:text-zinc-100 group-[.toaster]:border-white/[0.08] group-[.toaster]:shadow-[0_8px_32px_rgba(0,0,0,0.5)]',
          description: 'group-[.toast]:text-zinc-400',
          actionButton: 'group-[.toast]:bg-orange-500 group-[.toast]:text-white',
          cancelButton: 'group-[.toast]:bg-white/[0.06] group-[.toast]:text-zinc-400',
          error: 'group-[.toaster]:border-red-500/25 group-[.toaster]:bg-red-500/10',
          success: 'group-[.toaster]:border-emerald-500/25 group-[.toaster]:bg-emerald-500/10',
          warning: 'group-[.toaster]:border-yellow-500/25 group-[.toaster]:bg-yellow-500/10',
          info: 'group-[.toaster]:border-blue-500/25 group-[.toaster]:bg-blue-500/10',
        },
      }}
    />
  )
}
