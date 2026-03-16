import { cn } from '@/lib/utils';
import type { CrTimelineItem } from '@/lib/types';
import styles from './Timeline.module.css';

export function Timeline({ items }: { items: CrTimelineItem[] }) {
  const getColorClass = (color: string) => {
    if (color.includes('accent')) return styles.accent;
    if (color.includes('green')) return styles.green;
    if (color.includes('orange')) return styles.orange;
    if (color.includes('blue')) return styles.blue;
    if (color.includes('pink')) return styles.pink;
    return styles.accent;
  };

  return (
    <div className={styles.timeline}>
      {items.map((item, i) => (
        <div key={i} className={styles.item}>
          <div className={cn(styles.dot, getColorClass(item.dotColor))} />
          <div className={styles.time}>{item.time}</div>
          <div className={styles.text}>{item.title}</div>
          {item.description && <div className={styles.sub}>{item.description}</div>}
        </div>
      ))}
    </div>
  );
}
