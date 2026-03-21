'use client'

import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useNotifications } from '@/hooks/useNotifications'
import { cn } from '@/lib/utils/cn'
import Link from 'next/link'

export function NotificationBell() {
  const [open, setOpen] = useState(false)
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications()

  const handleOpen = () => {
    setOpen((v) => !v)
    // Mark visible unread as read when opening
    if (!open) {
      const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id)
      if (unreadIds.length) markRead(unreadIds)
    }
  }

  return (
    <div className="relative">
      <button
        onClick={handleOpen}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg transition-colors"
        style={{ color: 'var(--co-text-3)' }}
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span
            className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white"
            style={{ background: 'var(--co-brand)' }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div
            className="absolute right-0 top-10 z-50 w-80 rounded-xl shadow-card-hover overflow-hidden"
            style={{ background: 'var(--co-bg)', border: '1px solid var(--co-border)' }}
          >
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: '1px solid var(--co-border)' }}
            >
              <span className="text-sm font-semibold" style={{ color: 'var(--co-text)' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs font-medium"
                  style={{ color: 'var(--co-brand)' }}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <Bell className="mx-auto mb-2 h-8 w-8" style={{ color: 'var(--co-text-3)' }} />
                  <p className="text-sm" style={{ color: 'var(--co-text-3)' }}>
                    No notifications yet
                  </p>
                </div>
              ) : (
                notifications.map((n) => (
                  <NotificationItem
                    key={n.id}
                    notification={n}
                    onClose={() => setOpen(false)}
                  />
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function NotificationItem({
  notification,
  onClose,
}: {
  notification: { id: string; title: string; body: string; linkUrl: string | null; read: boolean; createdAt: string }
  onClose: () => void
}) {
  const content = (
    <div
      className={cn(
        'flex gap-3 px-4 py-3 transition-colors hover:bg-opacity-50',
        !notification.read && 'bg-opacity-100'
      )}
      style={{
        background: notification.read ? undefined : 'var(--co-brand-bg)',
        borderBottom: '1px solid var(--co-border)',
      }}
    >
      {!notification.read && (
        <div
          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: 'var(--co-brand)' }}
        />
      )}
      {notification.read && <div className="mt-1.5 h-1.5 w-1.5 shrink-0" />}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-tight" style={{ color: 'var(--co-text)' }}>
          {notification.title}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--co-text-3)' }}>
          {notification.body}
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--co-text-3)' }}>
          {new Date(notification.createdAt).toLocaleDateString()}
        </p>
      </div>
    </div>
  )

  if (notification.linkUrl) {
    return (
      <Link href={notification.linkUrl} onClick={onClose}>
        {content}
      </Link>
    )
  }
  return content
}
