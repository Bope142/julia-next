import { getActivities } from '@/lib/services';
import { formatRelativeTime } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import styles from './ActivityFeed.module.css';

export function ActivityFeed() {
  const activities = getActivities();

  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div className={styles.title}>Activite recente</div>
      </div>

      <div className={styles.card}>
        <div className={styles.feed}>
          {activities.map((activity) => (
            <div key={activity.id} className={styles.item}>
              <Avatar
                initials={activity.user.initials}
                color={activity.user.color}
                size="sm"
              />
              <div className={styles.content}>
                <div className={styles.text}>
                  <strong>{activity.user.name}</strong> {activity.description}{' '}
                  {activity.target && (
                    <strong>{activity.target}</strong>
                  )}
                </div>
                <div className={styles.time}>
                  {formatRelativeTime(activity.timestamp)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
