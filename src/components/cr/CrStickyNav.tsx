import { cn } from '@/lib/utils';
import type { CrSection } from '@/lib/types';
import styles from './CrStickyNav.module.css';

interface Props {
  sections: CrSection[];
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function CrStickyNav({ sections, activeSection, onNavigate }: Props) {
  return (
    <nav className={styles.nav}>
      {sections.map((s) => (
        <button
          key={s.id}
          className={cn(styles.link, activeSection === s.id && styles.active)}
          onClick={() => onNavigate(s.id)}
        >
          {s.title}
        </button>
      ))}
    </nav>
  );
}
