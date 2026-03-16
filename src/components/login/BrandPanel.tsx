import { MicrophoneIcon, DocumentIcon } from '@/icons';
import styles from './BrandPanel.module.css';

export function BrandPanel() {
  return (
    <div className={styles.panel}>
      <div className={styles.content}>
        <div className={styles.logoRow}>
          <div className={styles.logoMark}>J</div>
          <div className={styles.logoText}>JULIA</div>
        </div>

        <h1 className={styles.headline}>
          De la parole<br />a l&apos;action.
        </h1>
        <p className={styles.sub}>
          L&apos;assistant intelligent qui transforme vos reunions en intelligence actionnable.
        </p>

        <div className={styles.features}>
          <div className={styles.feature}>
            <div className={`${styles.featureIcon} ${styles.blue}`}>
              <MicrophoneIcon size={18} />
            </div>
            <span className={styles.featureText}>
              Enregistrement et transcription intelligente
            </span>
          </div>
          <div className={styles.feature}>
            <div className={`${styles.featureIcon} ${styles.purple}`}>
              <DocumentIcon size={18} />
            </div>
            <span className={styles.featureText}>
              Comptes rendus structures automatiquement
            </span>
          </div>
          <div className={styles.feature}>
            <div className={`${styles.featureIcon} ${styles.green}`}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 6.1H3" /><path d="M21 12.1H3" /><path d="M15.1 18H3" />
              </svg>
            </div>
            <span className={styles.featureText}>
              Decisions et taches suivies en temps reel
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
