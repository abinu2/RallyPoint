import { prisma } from '@/lib/db/prisma'
import { NotificationType } from '@prisma/client'

export async function createNotification(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  linkUrl?: string
) {
  return prisma.notification.create({
    data: { userId, type, title, body, linkUrl },
  })
}

export async function notifyDeadlineApproaching(civicItemId: string) {
  const item = await prisma.civicItem.findUnique({
    where: { id: civicItemId },
    select: { title: true, slug: true, deadline: true },
  })
  if (!item?.deadline) return

  const daysUntil = Math.ceil(
    (item.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  )
  if (daysUntil > 3 || daysUntil < 0) return

  // Find users who saved or supported this item
  const engaged = await prisma.engagementEvent.findMany({
    where: {
      civicItemId,
      action: { in: ['SAVE', 'SUPPORT'] },
    },
    select: { userId: true },
    distinct: ['userId'],
  })

  await Promise.allSettled(
    engaged.map((e) =>
      createNotification(
        e.userId,
        'DEADLINE_APPROACHING',
        `Deadline approaching: ${item.title}`,
        `${daysUntil === 1 ? 'Tomorrow' : `${daysUntil} days`} left to take action on this issue.`,
        `/issues/${item.slug}`
      )
    )
  )
}

export async function notifyMilestoneReached(
  civicItemId: string,
  milestone: 25 | 50 | 75 | 100
) {
  const item = await prisma.civicItem.findUnique({
    where: { id: civicItemId },
    select: { title: true, slug: true },
  })
  if (!item) return

  const supporters = await prisma.engagementEvent.findMany({
    where: { civicItemId, action: 'SUPPORT' },
    select: { userId: true },
    distinct: ['userId'],
  })

  await Promise.allSettled(
    supporters.map((s) =>
      createNotification(
        s.userId,
        'MILESTONE_REACHED',
        `${milestone}% milestone reached!`,
        `"${item.title}" has reached ${milestone}% of its support goal. Your voice made a difference.`,
        `/issues/${item.slug}`
      )
    )
  )
}

export async function notifyCommentReply(commentId: string, replyAuthorName: string) {
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    include: { civicItem: { select: { slug: true, title: true } } },
  })
  if (!comment?.parentId) return

  const parent = await prisma.comment.findUnique({
    where: { id: comment.parentId },
    select: { authorId: true },
  })
  if (!parent) return

  await createNotification(
    parent.authorId,
    'COMMENT_REPLY',
    `${replyAuthorName} replied to your comment`,
    `on "${comment.civicItem.title}"`,
    `/issues/${comment.civicItem.slug}`
  )
}
