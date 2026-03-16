'use client';

import Link from 'next/link';
import type { Cr } from '@/lib/types';
import { CR_TYPE_LABELS, CR_TYPE_COLORS } from '@/lib/types';
import { formatDateLong, formatDuration } from '@/lib/utils';
import styles from './Billboard.module.css';

interface BillboardProps {
  cr: Cr;
}

export function Billboard({ cr }: BillboardProps) {
  const typeColor = CR_TYPE_COLORS[cr.type];

  return (
    <div className={styles.billboard}>
      <div className={styles.label}>
        <span className={styles.labelDot} />
        Dernier compte rendu
      </div>
      <span
        className={styles.typeBadge}
        style={{ background: typeColor.bg, color: typeColor.text }}
      >
        {CR_TYPE_LABELS[cr.type]}
      </span>
      <h2 className={styles.title}>{cr.title}</h2>
      <div className={styles.meta}>
        <div className={styles.metaItem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
            <line x1="16" y1="2" x2="16" y2="6"/>
            <line x1="8" y1="2" x2="8" y2="6"/>
            <line x1="3" y1="10" x2="21" y2="10"/>
          </svg>
          {formatDateLong(cr.date)}
        </div>
        <div className={styles.metaItem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
          </svg>
          {cr.participants.length} participants
        </div>
        <div className={styles.metaItem}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          {formatDuration(cr.duration)}
        </div>
        {cr.hasAudio && (
          <div className={styles.metaItem}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            </svg>
            Audio disponible
          </div>
        )}
      </div>
      <div className={styles.actions}>
        <Link href={`/cr/${cr.id}`} className={styles.btnPrimary}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
          Consulter
        </Link>
        <button className={styles.btnSecondary}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          Favoris
        </button>
      </div>
    </div>
  );
}
