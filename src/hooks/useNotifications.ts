'use client'

import { useState, useEffect, useCallback } from 'react'

interface Notification {
  id: string
  type: string
  title: string
  body: string
  linkUrl: string | null
  read: boolean
  createdAt: string
}

interface NotificationsState {
  notifications: Notification[]
  unreadCount: number
  isLoading: boolean
  markRead: (ids: string[]) => Promise<void>
  markAllRead: () => Promise<void>
  refresh: () => void
}

export function useNotifications(): NotificationsState {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  const fetch_notifications = useCallback(async () => {
    try {
      setIsLoading(true)
      const res = await fetch('/api/notifications')
      if (!res.ok) return
      const data = await res.json()
      if (data.success) {
        setNotifications(data.data.notifications)
        setUnreadCount(data.data.unreadCount)
      }
    } catch {
      // Silently fail — user may not be logged in
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetch_notifications()
    // Poll every 60 seconds
    const interval = setInterval(fetch_notifications, 60_000)
    return () => clearInterval(interval)
  }, [fetch_notifications])

  const markRead = useCallback(async (ids: string[]) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids }),
    })
    setNotifications((prev) =>
      prev.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - ids.length))
  }, [])

  const markAllRead = useCallback(async () => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }, [])

  return { notifications, unreadCount, isLoading, markRead, markAllRead, refresh: fetch_notifications }
}
