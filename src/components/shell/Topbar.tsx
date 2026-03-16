'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useShell } from '@/lib/context/ShellContext';
import { getUnreadCount } from '@/lib/services';
import { SearchIcon, BellIcon, MenuIcon, AgentIcon } from '@/icons';
import styles from './Topbar.module.css';

interface TopbarProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  hideDefaultActions?: boolean;
}

export function Topbar({ title, subtitle, actions, hideDefaultActions }: TopbarProps) {
  const { sidebarOpen, toggleSidebar, toggleAgentPanel } = useShell();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    getUnreadCount().then(setUnreadCount);
  }, []);

  return (
    <header className={cn(styles.topbar, !sidebarOpen && styles.sidebarClosed)}>
      {/* Mobile toggle */}
      <button className={styles.mobileToggle} onClick={toggleSidebar}>
        <MenuIcon size={18} />
      </button>

      <div className={styles.titleGroup}>
        <div className={styles.title}>{title}</div>
        {subtitle && <div className={styles.subtitle}>{subtitle}</div>}
      </div>
      <div className={styles.spacer} />

      {actions || hideDefaultActions ? (
        /* Custom actions provided by the page */
        <div className={styles.actions}>{actions}</div>
      ) : (
        /* Default: search + notifications + agent */
        <>
          {/* Search */}
          <div className={styles.search}>
            <SearchIcon size={16} />
            <span className={styles.searchText}>Rechercher...</span>
            <span className={styles.searchKbd}>⌘K</span>
          </div>

          {/* Notifications */}
          <Link href="/notifications">
            <button className={styles.iconBtn}>
              <BellIcon size={18} />
              {unreadCount > 0 && (
                <span className={styles.notifBadge}>{unreadCount}</span>
              )}
            </button>
          </Link>

          {/* Agent trigger */}
          <button className={styles.agentTrigger} onClick={toggleAgentPanel}>
            <div className={styles.agentDot} />
            <AgentIcon size={14} />
            Julia
          </button>
        </>
      )}
    </header>
  );
}
