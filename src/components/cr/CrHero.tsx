import Link from 'next/link';
import { CheckIcon, StarIcon } from '@/icons';
import { CR_TYPE_LABELS, CR_TYPE_COLORS } from '@/lib/types';
import { formatDate, formatDuration } from '@/lib/utils';
import type { CrDetail } from '@/lib/types';
import styles from './CrHero.module.css';

export function CrHero({ cr }: { cr: CrDetail }) {
  const typeColor = CR_TYPE_COLORS[cr.type];

  return (
    <div className={styles.hero}>
      <div className={styles.breadcrumb}>
        <Link href="/library">Comptes rendus</Link>
        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 2l5 5-5 5" /></svg>
        <span style={{ color: 'var(--text-secondary)' }}>Comité de Direction</span>
      </div>

      <div className={styles.typeBadge} style={{ background: typeColor.bg, color: typeColor.text, borderColor: typeColor.border }}>
        <StarIcon size={12} />
        {CR_TYPE_LABELS[cr.type]}
      </div>

      <h1 className={styles.title}>{cr.title}</h1>

      <div className={styles.metaRow}>
        <div className={styles.metaItem}>
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="3" width="11" height="10" rx="1.5" /><path d="M2 6h11M5 1v3m5-3v3" /></svg>
          {formatDate(cr.date)}
        </div>
        <div className={styles.metaItem}>
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="7.5" cy="7.5" r="5.5" /><path d="M7.5 4.5v3l2 2" /></svg>
          {formatDuration(cr.duration)}
        </div>
        <div className={styles.metaItem}>
          <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="5" cy="5" r="3" /><circle cx="10" cy="10" r="3" /></svg>
          {cr.participants.length} participants
        </div>
        <div className={styles.metaItem}>
          {cr.hasAudio ? (
            <>
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 2a3 3 0 0 1 3 3v3a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" /><path d="M4.5 8a4.5 4.5 0 0 0 9 0" /></svg>
              Audio disponible
            </>
          ) : (
            <>
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3h9v11H3z" /><path d="M6 6h3M6 8.5h3M6 11h2" /></svg>
              Source document
            </>
          )}
        </div>
        {cr.status === 'validated' && cr.validatedDate && (
          <span className={styles.statusBadge}>
            <CheckIcon size={12} />
            Validé le {cr.validatedDate}
          </span>
        )}
      </div>

      <div className={styles.participants}>
        {cr.participants.map((p) => (
          <div key={p.id} className={styles.avatar} style={{ background: p.color }} title={p.name}>
            {p.initials}
          </div>
        ))}
        <span className={styles.participantCount}>{cr.participants.length} participants</span>
      </div>
    </div>
  );
}
