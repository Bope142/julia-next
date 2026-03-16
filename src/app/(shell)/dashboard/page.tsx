'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Topbar } from '@/components/shell/Topbar';
import { useAuth } from '@/lib/context/AuthContext';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { StatCard } from '@/components/ui/StatCard';
import { CR_TYPE_LABELS, CR_TYPE_COLORS } from '@/lib/types';
import { formatDate, formatDuration, formatRelativeTime } from '@/lib/utils';
import { ChevronRightIcon } from '@/icons';
import styles from './dashboard.module.css';

interface StatItem {
  label: string;
  value: string | number;
  icon: string;
  iconBg: string;
  iconColor: string;
  change?: { value: string; direction: 'up' | 'down' };
}

interface ReportItem {
  id: string;
  title: string;
  type: string;
  status: string;
  date: string;
  duration: number;
  participants: { name: string; role: string; initials: string; color: string }[];
  isUnread: boolean;
  isFavorite: boolean;
}

interface ActivityItem {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  iconBg: string;
  iconColor: string;
  actionLabel?: string;
  actionHref?: string;
}

interface DashboardData {
  stats: {
    totalCr: StatItem;
    thisWeek: StatItem;
    pendingTasks: StatItem;
    hoursRecorded: StatItem;
  };
  reports: ReportItem[];
  activities: ActivityItem[];
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((d) => setData(d))
      .catch((err) => console.error('Dashboard fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.firstName || 'Utilisateur';

  return (
    <>
      <Topbar title="Tableau de bord" />

      {/* Welcome */}
      <div className={styles.welcome}>
        <div className={styles.greeting}>
          Bonjour, <span className={styles.highlight}>{firstName}</span>
        </div>
        <div className={styles.sub}>
          Voici l&apos;activité récente de votre espace de travail.
        </div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className={styles.statsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className={styles.statPlaceholder} />
          ))}
        </div>
      ) : data ? (
        <div className={styles.statsGrid}>
          {[data.stats.totalCr, data.stats.thisWeek, data.stats.pendingTasks, data.stats.hoursRecorded].map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      ) : null}

      <div className={styles.contentGrid}>
        <div className={styles.mainCol}>
          {/* Recent Reports */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>Comptes rendus récents</div>
              <Link href="/library" className={styles.sectionLink}>Voir tout →</Link>
            </div>
            <div className={styles.crList}>
              {loading ? (
                <div className={styles.emptyText}>Chargement...</div>
              ) : data && data.reports.length > 0 ? (
                data.reports.map((cr) => {
                  const typeColor = CR_TYPE_COLORS[cr.type as keyof typeof CR_TYPE_COLORS];
                  return (
                    <Link key={cr.id} href={`/cr/${cr.id}`} className={styles.crItem}>
                      {cr.isUnread && <div className={styles.unreadDot} />}
                      {typeColor && (
                        <span className={styles.typeBadge} style={{ background: typeColor.bg, color: typeColor.text }}>
                          {CR_TYPE_LABELS[cr.type as keyof typeof CR_TYPE_LABELS]}
                        </span>
                      )}
                      <div className={styles.crInfo}>
                        <div className={styles.crTitle}>{cr.title}</div>
                        <div className={styles.crMeta}>
                          <span>{formatDate(cr.date)}</span>
                          <span className={styles.sep}>·</span>
                          <span>{formatDuration(cr.duration)}</span>
                          <span className={styles.sep}>·</span>
                          <span>{cr.participants.length} participants</span>
                        </div>
                      </div>
                      <div className={styles.crArrow}><ChevronRightIcon size={16} /></div>
                    </Link>
                  );
                })
              ) : (
                <div className={styles.emptyState}>
                  <div className={styles.emptyIcon}>📄</div>
                  <div className={styles.emptyTitle}>Aucun compte rendu</div>
                  <div className={styles.emptyText}>
                    Créez votre premier compte rendu via l&apos;enregistrement audio ou l&apos;import de document.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.sideCol}>
          {/* Activity Feed */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>Activité récente</div>
            </div>
            <div className={styles.activityCard}>
              {loading ? (
                <div className={styles.emptyText}>Chargement...</div>
              ) : data && data.activities.length > 0 ? (
                <div className={styles.activityFeed}>
                  {data.activities.map((activity) => (
                    <div key={activity.id} className={styles.activityItem}>
                      <div
                        className={styles.activityDot}
                        style={{ background: activity.iconBg }}
                      />
                      <div className={styles.activityContent}>
                        <div className={styles.activityText}>
                          <strong>{activity.title}</strong> — {activity.description}
                        </div>
                        <div className={styles.activityTime}>
                          {formatRelativeTime(activity.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptySmall}>
                  Aucune activité récente
                </div>
              )}
            </div>
          </div>

          <QuickActions />
        </div>
      </div>
    </>
  );
}
