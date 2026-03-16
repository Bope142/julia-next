import { cn } from '@/lib/utils';
import styles from './Badge.module.css';

interface BadgeProps {
  children: React.ReactNode;
  bg?: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  pill?: boolean;
  className?: string;
}

export function Badge({
  children,
  bg = 'var(--bg-card)',
  color = 'var(--text-secondary)',
  size = 'md',
  pill = false,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(styles.badge, styles[size], pill && styles.pill, className)}
      style={{ background: bg, color }}
    >
      {children}
    </span>
  );
}
