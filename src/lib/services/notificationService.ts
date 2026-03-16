import { MOCK_NOTIFICATIONS } from '@/lib/mock/notifications';
import type { Notification } from '@/lib/types';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export async function getNotifications(): Promise<{ notifications: Notification[]; unreadCount: number }> {
  if (USE_API) {
    const res = await fetch('/api/notifications');
    if (!res.ok) return { notifications: [], unreadCount: 0 };
    return res.json();
  }
  const notifications = MOCK_NOTIFICATIONS;
  return { notifications, unreadCount: notifications.filter((n) => !n.read).length };
}

export async function getUnreadCount(): Promise<number> {
  if (USE_API) {
    const res = await fetch('/api/notifications/count');
    if (!res.ok) return 0;
    const data = await res.json();
    return data.unreadCount;
  }
  return MOCK_NOTIFICATIONS.filter((n) => !n.read).length;
}

export async function markAsRead(id: string): Promise<boolean> {
  if (USE_API) {
    const res = await fetch('/api/notifications/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    return res.ok;
  }
  return true; // mock no-op
}

export async function markAllAsRead(): Promise<boolean> {
  if (USE_API) {
    const res = await fetch('/api/notifications/read-all', { method: 'POST' });
    return res.ok;
  }
  return true; // mock no-op
}
