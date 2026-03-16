import { CheckIcon, RecordIcon, StarIcon, UsersIcon, UpArrowIcon, DownArrowIcon } from '@/icons';
import type { AdminKpi, AdminActivity } from '@/lib/types';
import styles from './AdminDashboard.module.css';

const ICON_MAP_ACTIVITY: Record<string, React.ComponentType<{ size?: number }>> = {
  check: CheckIcon,
  record: RecordIcon,
  star: StarIcon,
  user: UsersIcon,
};

interface Props {
  kpis: AdminKpi[];
  activities: AdminActivity[];
  topUsers: { name: string; initials: string; color: string; count: number }[];
  totalReports: number;
  typeDistribution: { label: string; count: number }[];
}

export function AdminDashboard({ kpis, activities, topUsers, totalReports, typeDistribution }: Props) {
  // Build donut SVG arcs from real type distribution
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const colors = ['var(--accent)', 'var(--blue)', 'var(--green)', 'var(--orange)', 'var(--pink)'];
  let offset = 0;

  const hasTypeData = typeDistribution.length > 0 && totalReports > 0;
  const arcs = hasTypeData
    ? typeDistribution.map((seg, i) => {
        const pct = totalReports > 0 ? (seg.count / totalReports) * 100 : 0;
        const dashLen = (pct / 100) * circumference;
        const dashOffset = -offset;
        offset += dashLen;
        return { label: seg.label, color: colors[i % colors.length], pct, dashLen, dashOffset };
      })
    : [];

  return (
    <>
      {/* KPIs */}
      <div className={styles.kpiRow}>
        {kpis.map((kpi) => (
          <div key={kpi.label} className={styles.kpiCard}>
            <div className={styles.kpiValue}>{kpi.value}</div>
            <div className={styles.kpiLabel}>{kpi.label}</div>
            {kpi.change && (
              <span
                className={styles.kpiChange}
                style={{ color: kpi.changePositive ? 'var(--green)' : 'var(--red)' }}
              >
                {kpi.changePositive ? <UpArrowIcon size={10} /> : <DownArrowIcon size={10} />}
                {kpi.change}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Répartition par type</div>
          {hasTypeData ? (
            <div className={styles.donutWrap}>
              <svg width="160" height="160" viewBox="0 0 160 160" className={styles.donutSvg}>
                {arcs.map((arc) => (
                  <circle
                    key={arc.label}
                    cx="80" cy="80" r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth="16"
                    strokeDasharray={`${arc.dashLen} ${circumference - arc.dashLen}`}
                    strokeDashoffset={arc.dashOffset}
                    transform="rotate(-90 80 80)"
                  />
                ))}
                <text x="80" y="75" textAnchor="middle" fill="var(--text)" fontSize="24" fontWeight="800">{totalReports}</text>
                <text x="80" y="95" textAnchor="middle" fill="var(--text-secondary)" fontSize="11">Total</text>
              </svg>
              <div className={styles.donutLegend}>
                {arcs.map((seg) => (
                  <span key={seg.label} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ background: seg.color }} />
                    {seg.label} ({Math.round(seg.pct)}%)
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
              Aucun compte rendu pour le moment.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row */}
      <div className={styles.bottomRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Utilisateurs</div>
          {topUsers.length > 0 ? (
            topUsers.map((user) => (
              <div key={user.name} className={styles.topUser}>
                <div className={styles.topUserAvatar} style={{ background: user.color }}>{user.initials}</div>
                <span className={styles.topUserName}>{user.name}</span>
                <span className={styles.topUserCount}>{user.count} CRs</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
              Aucun utilisateur.
            </div>
          )}
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Activité récente</div>
          {activities.length > 0 ? (
            activities.map((act) => {
              const IconComp = ICON_MAP_ACTIVITY[act.iconType] || CheckIcon;
              return (
                <div key={act.id} className={styles.activityItem}>
                  <div className={styles.activityIcon} style={{ background: act.iconBg, color: act.iconColor }}>
                    <IconComp size={14} />
                  </div>
                  <span className={styles.activityText}>{act.text}</span>
                  <span className={styles.activityTime}>{act.time}</span>
                </div>
              );
            })
          ) : (
            <div style={{ padding: '20px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
              Aucune activité récente.
            </div>
          )}
        </div>
      </div>
    </>
  );
}
