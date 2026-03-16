import { cn } from '@/lib/utils';
import type { BudgetRow } from '@/lib/types';
import styles from './DataTable.module.css';

export function DataTable({ rows }: { rows: BudgetRow[] }) {
  const isTotal = (row: BudgetRow) => row.label === 'Total';

  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Poste</th>
          <th>Réalisé T4</th>
          <th>Budget S1</th>
          <th>Variation</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} className={cn(isTotal(row) && styles.total)}>
            <td>{row.label}</td>
            <td className={styles.amount}>{row.q4}</td>
            <td className={styles.amount}>{row.s1}</td>
            <td style={{ color: 'var(--green)' }}>{row.variation}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
