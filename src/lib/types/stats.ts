export interface StatItem {
  label: string;
  value: string | number;
  change?: {
    value: string;
    direction: 'up' | 'down';
  };
  icon: string;
  iconBg: string;
  iconColor: string;
}

export interface DashboardStats {
  totalCr: StatItem;
  thisWeek: StatItem;
  pendingTasks: StatItem;
  hoursRecorded: StatItem;
}
