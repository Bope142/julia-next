'use client';

import Link from 'next/link';
import type { Cr, CrStatus } from '@/lib/types';
import { CR_TYPE_LABELS, CR_TYPE_COLORS } from '@/lib/types';
import { formatDateShort, formatDuration } from '@/lib/utils';
import { COVER_GRADIENTS, TYPE_EMOJIS } from '@/lib/constants/cr';
import styles from './CrCard.module.css';

const STATUS_STYLES: Record<CrStatus, string> = {
  draft: styles.statusDraft,
  generated: styles.statusPublished,
  validated: styles.statusValidated,
  archived: styles.statusValidated,
};

const STATUS_LABELS: Record<CrStatus, string> = {
  draft: 'Brouillon',
  generated: 'Publié',
  validated: 'Validé',
  archived: 'Archivé',
};

const MAX_VISIBLE_PARTICIPANTS = 3;

interface CrCardProps {
  cr: Cr;
}

export function CrCard({ cr }: CrCardProps) {
  const typeColor = CR_TYPE_COLORS[cr.type];
  const visibleParticipants = cr.participants.slice(0, MAX_VISIBLE_PARTICIPANTS);
  const overflowCount = cr.participants.length - MAX_VISIBLE_PARTICIPANTS;

  return (
    <Link href={`/cr/${cr.id}`} className={styles.card}>
      <div className={styles.cover} style={{ background: COVER_GRADIENTS[cr.type] }}>
        <div className={styles.coverIcon}>{TYPE_EMOJIS[cr.type]}</div>
        <span
          className={styles.badge}
          style={{ background: typeColor.bg, color: typeColor.text }}
        >
          {CR_TYPE_LABELS[cr.type]}
        </span>
        {cr.isUnread && <div className={styles.unread} />}
        <span className={STATUS_STYLES[cr.status]}>
          {STATUS_LABELS[cr.status]}
        </span>
      </div>
      <div className={styles.body}>
        <div className={styles.title}>{cr.title}</div>
        <div className={styles.meta}>
          <span>{formatDateShort(cr.date)}</span>
          <span className={styles.metaSep}>·</span>
          <span>{cr.participants.length} participants</span>
          <span className={styles.metaSep}>·</span>
          <span>{formatDuration(cr.duration)}</span>
        </div>
        <div className={styles.participants}>
          {visibleParticipants.map((p) => (
            <div
              key={p.id}
              className={styles.participant}
              style={{ background: p.color }}
            >
              {p.initials}
            </div>
          ))}
          {overflowCount > 0 && (
            <div className={styles.participantMore}>+{overflowCount}</div>
          )}
        </div>
      </div>
    </Link>
  );
}
