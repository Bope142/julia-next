'use client';

import { useRef } from 'react';
import { Topbar } from '@/components/shell/Topbar';
import { AdminUsers } from '@/components/admin/AdminUsers';
import styles from '../admin.module.css';

export default function AdminUsersPage() {
  const adminUsersRef = useRef<{ openCreate: () => void }>(null);

  return (
    <>
      <Topbar
        title="Gestion des utilisateurs"
        actions={
          <button
            className={styles.topbarBtnPrimary}
            onClick={() => {
              // Dispatch custom event to open the create modal
              window.dispatchEvent(new CustomEvent('admin:create-user'));
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M7 2v10M2 7h10" />
            </svg>
            Créer un utilisateur
          </button>
        }
      />
      <AdminUsers />
    </>
  );
}
