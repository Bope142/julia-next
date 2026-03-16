'use client';

import { useAuth } from '@/lib/context/AuthContext';
import styles from './WelcomeHeader.module.css';

export function WelcomeHeader() {
  const { user } = useAuth();

  return (
    <div className={styles.welcome}>
      <div>
        <div className={styles.greeting}>
          Bonjour, <span className={styles.highlight}>{user?.firstName || ''}</span>
        </div>
        <div className={styles.sub}>
          Voici l&apos;activite recente de votre espace de travail.
        </div>
      </div>
    </div>
  );
}
