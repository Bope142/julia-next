import { cn } from '@/lib/utils';
import styles from './Avatar.module.css';

interface AvatarProps {
  initials: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  round?: boolean;
  className?: string;
}

export function Avatar({
  initials,
  color = 'linear-gradient(135deg, var(--teal), var(--blue))',
  size = 'md',
  round = false,
  className,
}: AvatarProps) {
  return (
    <div
      className={cn(styles.avatar, styles[size], round && styles.round, className)}
      style={{ background: color }}
    >
      {initials}
    </div>
  );
}
