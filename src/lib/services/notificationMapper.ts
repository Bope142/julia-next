import type { Notification, NotificationType } from '@/lib/types';

/**
 * Map a Prisma Notification to the frontend Notification type.
 */
export function mapNotification(n: {
  id: string;
  type: string;
  title: string;
  description: string;
  read: boolean;
  iconBg: string;
  iconColor: string;
  actionLabel: string | null;
  actionHref: string | null;
  createdAt: Date;
}): Notification {
  return {
    id: n.id,
    type: n.type as NotificationType,
    title: n.title,
    description: n.description,
    read: n.read,
    iconBg: n.iconBg,
    iconColor: n.iconColor,
    actionLabel: n.actionLabel ?? undefined,
    actionHref: n.actionHref ?? undefined,
    time: formatRelativeTime(n.createdAt),
  };
}

/**
 * Format a date as a relative time string in French.
 */
function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;

  // Check if yesterday
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()
  ) {
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    return `Hier, ${h}:${m}`;
  }

  if (diffDays < 7) return `Il y a ${diffDays}j`;

  // Fallback: DD/MM/YYYY
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  return `${day}/${month}/${date.getFullYear()}`;
}
