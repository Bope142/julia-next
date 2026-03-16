'use client';

import { useState, useEffect, useCallback } from 'react';
import { Topbar } from '@/components/shell/Topbar';
import { NotificationList } from '@/components/notifications/NotificationList';
import { getNotifications, markAllAsRead, markAsRead } from '@/lib/services';
import type { Notification } from '@/lib/types';
import styles from './notifications.module.css';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    const data = await getNotifications();
    setNotifications(data.notifications);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkAllAsRead = useCallback(async () => {
    await markAllAsRead();
    // Update local state immediately
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const handleMarkRead = useCallback(async (id: string) => {
    await markAsRead(id);
    // Update local state immediately
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <>
      <Topbar
        title="Notifications"
        actions={
          unreadCount > 0 ? (
            <button className={styles.markAll} onClick={handleMarkAllAsRead}>
              Tout marquer comme lu
            </button>
          ) : undefined
        }
      />
      {loading ? (
        <div style={{ padding: '40px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Chargement...
        </div>
      ) : (
        <NotificationList
          notifications={notifications}
          onMarkRead={handleMarkRead}
        />
      )}
    </>
  );
}
