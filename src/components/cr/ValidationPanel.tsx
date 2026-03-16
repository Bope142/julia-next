import { formatDate, formatDuration } from '@/lib/utils';
import type { CrDetail } from '@/lib/types';
import styles from './ValidationPanel.module.css';

export function ValidationPanel({ cr }: { cr: CrDetail }) {
  const validatedCount = cr.validators.filter((v) => v.validated).length;
  const total = cr.validators.length;
  const pct = Math.round((validatedCount / total) * 100);

  return (
    <aside className={styles.panel}>
      {/* Validation progress */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Validation</div>
        <div className={styles.progress}>
          <div className={styles.progressBar}>
            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
          </div>
          <div className={styles.progressLabel}>
            <span>{validatedCount}/{total} validations</span>
            <span>{pct}%</span>
          </div>
        </div>
        {cr.validators.map((v) => (
          <div key={v.name} className={styles.validator}>
            <div className={styles.validatorAvatar} style={{ background: v.color }}>
              {v.initials}
            </div>
            <div className={styles.validatorInfo}>
              <div className={styles.validatorName}>{v.name}</div>
              <div className={styles.validatorRole}>{v.role}</div>
            </div>
            <span
              className={styles.validatorStatus}
              style={{
                background: v.validated ? 'var(--green-bg)' : 'var(--bg-elevated)',
                color: v.validated ? 'var(--green)' : 'var(--text-muted)',
              }}
            >
              {v.validated ? 'Validé' : 'En attente'}
            </span>
          </div>
        ))}
      </div>

      {/* Infos */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Informations</div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Créé le</span>
          <span className={styles.statValue}>{formatDate(cr.createdAt)}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Durée</span>
          <span className={styles.statValue}>{formatDuration(cr.duration)}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Mots</span>
          <span className={styles.statValue}>{cr.wordCount.toLocaleString('fr-FR')}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Sections</span>
          <span className={styles.statValue}>{cr.sectionCount}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statLabel}>Confiance IA</span>
          <span className={styles.statValue}>{cr.aiConfidence}%</span>
        </div>
      </div>

      {/* Quick actions */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Actions rapides</div>
        <button className={styles.actionBtn}>Télécharger PDF</button>
        <button className={styles.actionBtn}>Envoyer par email</button>
        <button className={styles.actionBtn}>Dupliquer</button>
      </div>
    </aside>
  );
}
