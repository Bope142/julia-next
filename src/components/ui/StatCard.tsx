import { cn } from '@/lib/utils';
import { Icon, UpArrowIcon, DownArrowIcon } from '@/icons';
import type { StatItem } from '@/lib/types';
import styles from './StatCard.module.css';

interface StatCardProps {
  stat: StatItem;
  className?: string;
}

export function StatCard({ stat, className }: StatCardProps) {
  return (
    <div className={cn(styles.card, className)}>
      <div className={styles.top}>
        <div className={styles.icon} style={{ background: stat.iconBg, color: stat.iconColor }}>
          <Icon name={stat.icon} size={20} />
        </div>
        {stat.change && (
          <div className={cn(styles.change, styles[stat.change.direction])}>
            {stat.change.direction === 'up' ? <UpArrowIcon size={12} /> : <DownArrowIcon size={12} />}
            {stat.change.value}
          </div>
        )}
      </div>
      <div className={styles.value}>{stat.value}</div>
      <div className={styles.label}>{stat.label}</div>
    </div>
  );
}
