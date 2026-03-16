import type { DashboardStats } from '@/lib/types';

export const DASHBOARD_STATS: DashboardStats = {
  totalCr: {
    label: 'Comptes rendus',
    value: 24,
    change: { value: '12%', direction: 'up' },
    icon: 'document',
    iconBg: 'var(--blue-bg)',
    iconColor: 'var(--blue)',
  },
  thisWeek: {
    label: 'Non lus',
    value: 3,
    icon: 'target',
    iconBg: 'var(--orange-bg)',
    iconColor: 'var(--orange)',
  },
  pendingTasks: {
    label: 'Validés',
    value: 18,
    change: { value: '8%', direction: 'up' },
    icon: 'check',
    iconBg: 'var(--green-bg)',
    iconColor: 'var(--green)',
  },
  hoursRecorded: {
    label: 'Observations',
    value: 47,
    icon: 'chat',
    iconBg: 'var(--purple-bg)',
    iconColor: 'var(--purple)',
  },
};
