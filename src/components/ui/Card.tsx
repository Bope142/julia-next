import { cn } from '@/lib/utils';
import styles from './Card.module.css';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
  noPadding?: boolean;
  onClick?: () => void;
}

export function Card({ children, className, interactive, noPadding, onClick }: CardProps) {
  return (
    <div
      className={cn(
        styles.card,
        interactive && styles.interactive,
        noPadding && styles.noPadding,
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
