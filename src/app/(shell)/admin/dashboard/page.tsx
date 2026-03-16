'use client';

import { useState, useEffect } from 'react';
import { Topbar } from '@/components/shell/Topbar';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import styles from '../admin.module.css';

const PERIODS = ['7j', '30j', '90j', '1an'];

interface DashboardData {
  kpis: Array<{ label: string; value: number; change: string; changePositive: boolean }>;
  topUsers: Array<{ name: string; initials: string; color: string; count: number }>;
  activities: Array<{ id: string; text: string; time: string; iconType: string; iconBg: string; iconColor: string }>;
  typeDistribution: Array<{ label: string; count: number }>;
  meta: { totalReports: number; totalUsers: number; validatedReports: number; activeUsers: number };
}

export default function AdminDashboardPage() {
  const [activePeriod, setActivePeriod] = useState('30j');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .catch((err) => console.error('Admin dashboard fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Topbar
        title="Statistiques & Analytics"
        actions={
          <div className={styles.periodTabs}>
            {PERIODS.map((p) => (
              <button
                key={p}
                className={p === activePeriod ? styles.periodTabActive : styles.periodTab}
                onClick={() => setActivePeriod(p)}
              >
                {p}
              </button>
            ))}
          </div>
        }
      />
      {loading ? (
        <div style={{ padding: '40px', color: 'var(--text-muted)' }}>Chargement des statistiques...</div>
      ) : data ? (
        <AdminDashboard
          kpis={data.kpis}
          activities={data.activities}
          topUsers={data.topUsers}
          totalReports={data.meta.totalReports}
          typeDistribution={data.typeDistribution}
        />
      ) : (
        <div style={{ padding: '40px', color: 'var(--text-muted)' }}>Erreur de chargement des statistiques.</div>
      )}
    </>
  );
}
