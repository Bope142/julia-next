import { Icon } from '@/icons';
import type { CrSummaryCard } from '@/lib/types';
import styles from './CrSummaryCards.module.css';

export function CrSummaryCards({ cards }: { cards: CrSummaryCard[] }) {
  return (
    <div className={styles.grid}>
      {cards.map((card) => (
        <div key={card.label} className={styles.card}>
          <div className={styles.icon} style={{ background: card.iconBg, color: card.iconColor }}>
            <Icon name={card.icon} size={20} />
          </div>
          <div className={styles.value}>{card.value}</div>
          <div className={styles.label}>{card.label}</div>
        </div>
      ))}
    </div>
  );
}
