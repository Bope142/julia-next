'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getRecentReports } from '@/lib/services';
import { CR_TYPE_LABELS, CR_TYPE_COLORS } from '@/lib/types';
import { formatDate, formatDuration } from '@/lib/utils';
import { ChevronRightIcon } from '@/icons';
import type { Cr } from '@/lib/types';
import styles from './CrList.module.css';

export function CrList() {
  const [recentCrs, setRecentCrs] = useState<Cr[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecentReports(5).then((crs) => {
      setRecentCrs(crs);
      setLoading(false);
    });
  }, []);

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div className={styles.title}>Comptes rendus recents</div>
        <Link href="/library" className={styles.link}>
          Voir tout →
        </Link>
      </div>

      <div className={styles.list}>
        {loading ? (
          <div style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
            Chargement...
          </div>
        ) : (
          recentCrs.map((cr) => {
            const typeColor = CR_TYPE_COLORS[cr.type];
            return (
              <Link
                key={cr.id}
                href={`/cr/${cr.id}`}
                className={styles.item}
              >
                {cr.isUnread && <div className={styles.unreadDot} />}
                <span
                  className={styles.typeBadge}
                  style={{ background: typeColor.bg, color: typeColor.text }}
                >
                  {CR_TYPE_LABELS[cr.type]}
                </span>
                <div className={styles.info}>
                  <div className={styles.crTitle}>{cr.title}</div>
                  <div className={styles.meta}>
                    <span>{formatDate(cr.date)}</span>
                    <span className={styles.sep}>·</span>
                    <span>{formatDuration(cr.duration)}</span>
                    <span className={styles.sep}>·</span>
                    <span>{cr.participants.length} participants</span>
                  </div>
                </div>
                <div className={styles.arrow}>
                  <ChevronRightIcon size={16} />
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
