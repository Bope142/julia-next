'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckIcon, PlusIcon, BellIcon, FolderIcon, ChatIcon, MicrophoneIcon, UsersIcon } from '@/icons';
import { cn } from '@/lib/utils';
import type { Notification } from '@/lib/types';
import styles from './NotificationList.module.css';

const TABS = ['Toutes', 'Comptes rendus', 'Actions', 'Mentions'];

const TYPE_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  validation: CheckIcon,
  generation: PlusIcon,
  deadline: BellIcon,
  document: FolderIcon,
  mention: ChatIcon,
  recording: MicrophoneIcon,
  invitation: UsersIcon,
};

// Types that match each tab filter
const TAB_TYPE_MAP: Record<number, string[]> = {
  0: [], // All
  1: ['validation', 'generation', 'recording'], // Comptes rendus
  2: ['deadline'], // Actions
  3: ['mention'], // Mentions
};

interface NotificationListProps {
  notifications: Notification[];
  onMarkRead?: (id: string) => void;
}

export function NotificationList({ notifications, onMarkRead }: NotificationListProps) {
  const [activeTab, setActiveTab] = useState(0);
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Filter by tab
  const filteredNotifications = activeTab === 0
    ? notifications
    : notifications.filter((n) => TAB_TYPE_MAP[activeTab]?.includes(n.type));

  const unread = filteredNotifications.filter((n) => !n.read);
  const read = filteredNotifications.filter((n) => n.read);

  const handleClick = (n: Notification) => {
    if (!n.read && onMarkRead) {
      onMarkRead(n.id);
    }
  };

  const renderItem = (n: Notification, isUnread: boolean) => {
    const IconComp = TYPE_ICONS[n.type] || BellIcon;
    const content = (
      <div
        key={n.id}
        className={cn(styles.item, isUnread ? styles.unread : styles.read)}
        onClick={() => handleClick(n)}
        role={isUnread ? 'button' : undefined}
        tabIndex={isUnread ? 0 : undefined}
      >
        <div className={styles.icon} style={{ background: n.iconBg, color: n.iconColor }}>
          <IconComp size={18} />
        </div>
        <div className={styles.body}>
          <div className={styles.title}>{n.title}</div>
          <div className={styles.desc}>{n.description}</div>
          <div className={styles.meta}>
            <span className={styles.time}>{n.time}</span>
            {n.actionLabel && n.actionHref && (
              <Link
                href={n.actionHref}
                className={styles.action}
                onClick={(e) => e.stopPropagation()}
              >
                {n.actionLabel}
              </Link>
            )}
            {n.actionLabel && !n.actionHref && (
              <button className={styles.action}>{n.actionLabel}</button>
            )}
          </div>
        </div>
      </div>
    );

    return content;
  };

  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        {TABS.map((tab, i) => (
          <button
            key={tab}
            className={cn(styles.tab, activeTab === i && styles.active)}
            onClick={() => setActiveTab(i)}
          >
            {tab}
            {i === 0 && unreadCount > 0 && <span className={styles.count}>{unreadCount}</span>}
          </button>
        ))}
      </div>

      {unread.length > 0 && (
        <>
          <div className={styles.groupLabel}>Aujourd&apos;hui</div>
          {unread.map((n) => renderItem(n, true))}
        </>
      )}

      {read.length > 0 && (
        <>
          <div className={styles.groupLabel}>Plus ancien</div>
          {read.map((n) => renderItem(n, false))}
        </>
      )}

      {filteredNotifications.length === 0 && (
        <div style={{ padding: '40px 0', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Aucune notification.
        </div>
      )}
    </div>
  );
}
