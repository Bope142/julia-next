'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useShell } from '@/lib/context/ShellContext';
import { useAuth } from '@/lib/context/AuthContext';
import { getSidebarNavigation } from '@/lib/services';
import { USER_ROLE_LABELS } from '@/lib/types/user';
import { Icon, RecordIcon } from '@/icons';
import { Avatar } from '@/components/ui/Avatar';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen } = useShell();
  const { user: authUser, logout } = useAuth();
  const navigation = getSidebarNavigation();
  const user = authUser;

  return (
    <nav className={cn(styles.sidebar, !sidebarOpen && styles.hidden)}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.logo}>J</div>
        <div className={styles.brand}>JULIA</div>
      </div>

      {/* CTA Button */}
      <Link href="/studio" className={styles.cta}>
        <RecordIcon size={16} />
        Nouveau compte rendu
      </Link>

      {/* Navigation */}
      <div className={styles.nav}>
        {navigation.map((section) => (
          <div key={section.label} style={{ marginBottom: 8 }}>
            <div className={styles.sectionLabel}>{section.label}</div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(styles.navItem, isActive && styles.active)}
                >
                  <span className={styles.navIcon}>
                    <Icon name={item.icon} size={18} />
                  </span>
                  {item.label}
                  {item.badge && item.badge > 0 && (
                    <span className={styles.navBadge}>{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className={styles.footer}>
        <Link href="/account" className={styles.user}>
          <Avatar
            initials={user?.initials || '?'}
            color={user?.avatarColor || '#6366f1'}
            size="md"
          />
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              {user?.firstName || ''} {user?.lastName || ''}
            </div>
            <div className={styles.userRole}>
              {user?.role ? USER_ROLE_LABELS[user.role as keyof typeof USER_ROLE_LABELS] || user.role : ''}
            </div>
          </div>
        </Link>
        <button onClick={logout} className={styles.logoutBtn}>
          <Icon name="logout" size={16} />
          Se déconnecter
        </button>
      </div>
    </nav>
  );
}
