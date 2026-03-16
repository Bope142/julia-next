'use client';

import type { Cr } from '@/lib/types';
import { CrCard } from './CrCard';
import styles from './CrRow.module.css';

interface CrRowProps {
  title: string;
  count: number;
  crs: Cr[];
  isLast?: boolean;
  titleIcon?: React.ReactNode;
}

export function CrRow({ title, count, crs, isLast, titleIcon }: CrRowProps) {
  return (
    <div className={isLast ? styles.rowLast : styles.row}>
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          {titleIcon ? (
            <span className={styles.titleWithIcon}>
              {titleIcon}
              <span className={styles.title}>{title}</span>
            </span>
          ) : (
            <span className={styles.title}>{title}</span>
          )}
          <span className={styles.count}>· {count} compte{count > 1 ? 's' : ''} rendu{count > 1 ? 's' : ''}</span>
        </div>
      </div>
      <div className={styles.scroll}>
        {crs.map((cr) => (
          <CrCard key={cr.id} cr={cr} />
        ))}
      </div>
    </div>
  );
}
