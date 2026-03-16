'use client';

import Link from 'next/link';
import { useShell } from '@/lib/context/ShellContext';
import { AgentIcon, CheckIcon } from '@/icons';
import { cn } from '@/lib/utils';
import type { CrDetail } from '@/lib/types';
import styles from './CrTopbar.module.css';

export function CrTopbar({ cr }: { cr: CrDetail }) {
  const { toggleAgentPanel, sidebarOpen } = useShell();

  return (
    <header className={cn(styles.topbar, !sidebarOpen && styles.sidebarClosed)}>
      <Link href="/library" className={styles.back}>
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 3L5 8l5 5" /></svg>
        Bibliothèque
      </Link>
      <span style={{ color: 'var(--border-light)' }}>|</span>
      <div className={styles.title}>{cr.title}</div>
      <div className={styles.spacer} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <button className={styles.ghostBtn}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h0a2 2 0 0 0 2-1.61L14 1" /></svg>
          Exporter
        </button>
        <button className={styles.ghostBtn}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v1a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1M2 1h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z" /></svg>
          Partager
        </button>
        {cr.status === 'validated' && (
          <div className={styles.validatedBtn}>
            <CheckIcon size={14} />
            Validé
          </div>
        )}
        <button className={styles.agentTrigger} onClick={toggleAgentPanel}>
          <AgentIcon size={18} />
          <span className={styles.agentDot} />
        </button>
      </div>
    </header>
  );
}
