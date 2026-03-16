import { getDashboardStats } from '@/lib/services';
import { StatCard } from '@/components/ui/StatCard';
import styles from './StatsGrid.module.css';

export function StatsGrid() {
  const dashboardStats = getDashboardStats();
  const stats = [
    dashboardStats.totalCr,
    dashboardStats.thisWeek,
    dashboardStats.pendingTasks,
    dashboardStats.hoursRecorded,
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat) => (
        <StatCard key={stat.label} stat={stat} />
      ))}
    </div>
  );
}
