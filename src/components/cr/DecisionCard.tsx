import { CheckIcon } from '@/icons';
import type { CrDecision } from '@/lib/types';
import styles from './DecisionCard.module.css';

function DecisionCard({ decision }: { decision: CrDecision }) {
  return (
    <div className={styles.card}>
      <div className={styles.icon}>
        <CheckIcon size={18} />
      </div>
      <div className={styles.content}>
        <div className={styles.label}>{decision.label}</div>
        <div className={styles.text}>{decision.text}</div>
        <div className={styles.meta}>
          <span className={styles.owner}>{decision.owner}</span>
          {decision.vote && <span>{decision.vote}</span>}
        </div>
      </div>
    </div>
  );
}

export function DecisionGrid({ decisions }: { decisions: CrDecision[] }) {
  return (
    <div className={styles.grid}>
      {decisions.map((d) => (
        <DecisionCard key={d.id} decision={d} />
      ))}
    </div>
  );
}
