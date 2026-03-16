import { cn } from '@/lib/utils';
import type { CrKpi } from '@/lib/types';
import styles from './KpiGrid.module.css';

export function KpiGrid({ kpis }: { kpis: CrKpi[] }) {
  return (
    <div className={styles.grid}>
      {kpis.map((kpi) => (
        <div key={kpi.label} className={styles.card}>
          <div className={styles.value} style={kpi.valueColor ? { color: kpi.valueColor } : undefined}>
            {kpi.value}
          </div>
          <div className={styles.label}>{kpi.label}</div>
          {kpi.trend && (
            <div className={cn(styles.trend, kpi.trendDirection === 'up' ? styles.up : styles.down)}>
              <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 8l4-4 3 3 4-4" /><polyline points="8 3 12 3 12 7" />
              </svg>
              {kpi.trend}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
