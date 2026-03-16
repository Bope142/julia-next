'use client';

import { useState, useEffect, useCallback } from 'react';
import { SearchIcon } from '@/icons';
import { cn } from '@/lib/utils';
import { ROLE_STYLES } from '@/lib/constants/admin';
import styles from './AdminUsers.module.css';

// ─── Types ──────────────────────────────────────────────
interface UserData {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  status: 'active' | 'inactive' | 'pending';
  title: string | null;
  initials: string;
  avatarColor: string;
  crCount: number;
  lastActive: string;
  createdAt: string;
}

interface Stats {
  total: number;
  active: number;
  pending: number;
  admins: number;
}

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  role: 'admin' | 'manager' | 'member';
  title: string;
  status: 'active' | 'inactive' | 'pending';
}

const FILTERS = ['Tous', 'Admin', 'Manager', 'Membre'];
const ROLE_MAP: Record<string, string> = { Admin: 'admin', Manager: 'manager', Membre: 'member' };

const EMPTY_FORM: UserFormData = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'member',
  title: '',
  status: 'active',
};

// ─── Component ──────────────────────────────────────────
export function AdminUsers() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, active: 0, pending: 0, admins: 0 });
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState(0);
  const [search, setSearch] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [formData, setFormData] = useState<UserFormData>(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [deletingUser, setDeletingUser] = useState<UserData | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ─── Fetch users ────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) throw new Error('Erreur chargement');
      const data = await res.json();
      setUsers(data.users);
      setStats(data.stats);
    } catch (err) {
      console.error('Fetch users error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Listen for "create user" event from topbar button
  useEffect(() => {
    const handler = () => {
      setEditingUser(null);
      setFormData(EMPTY_FORM);
      setFormError('');
      setShowModal(true);
    };
    window.addEventListener('admin:create-user', handler);
    return () => window.removeEventListener('admin:create-user', handler);
  }, []);

  // ─── Filtered users ─────────────────────────────────
  const filtered = users.filter((u) => {
    // Role filter
    if (activeFilter > 0) {
      const filterRole = ROLE_MAP[FILTERS[activeFilter]];
      if (u.role !== filterRole) return false;
    }
    // Search filter
    if (search) {
      const q = search.toLowerCase();
      const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();
      if (!fullName.includes(q) && !u.email.includes(q)) return false;
    }
    return true;
  });

  // ─── Create / Edit ──────────────────────────────────
  function openCreate() {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setFormError('');
    setShowModal(true);
  }

  function openEdit(user: UserData) {
    setEditingUser(user);
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      title: user.title || '',
      status: user.status,
    });
    setFormError('');
    setShowModal(true);
  }

  async function handleSave() {
    setFormError('');
    if (!formData.firstName.trim() || !formData.lastName.trim() || !formData.email.trim()) {
      setFormError('Prénom, nom et email sont requis.');
      return;
    }

    setSaving(true);
    try {
      const url = editingUser
        ? `/api/admin/users/${editingUser.id}`
        : '/api/admin/users';
      const method = editingUser ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Erreur serveur');
        return;
      }

      setShowModal(false);
      await fetchUsers();
    } catch {
      setFormError('Erreur de connexion');
    } finally {
      setSaving(false);
    }
  }

  // ─── Delete ─────────────────────────────────────────
  async function handleDelete() {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users/${deletingUser.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Erreur lors de la suppression');
        return;
      }
      setDeletingUser(null);
      await fetchUsers();
    } catch {
      alert('Erreur de connexion');
    } finally {
      setDeleting(false);
    }
  }

  // ─── Format date ────────────────────────────────────
  function formatDate(dateStr: string) {
    try {
      return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch {
      return dateStr;
    }
  }

  // ─── Status label ───────────────────────────────────
  function statusLabel(s: string) {
    if (s === 'active') return 'Actif';
    if (s === 'inactive') return 'Inactif';
    return 'En attente';
  }

  function statusColor(s: string) {
    if (s === 'active') return 'var(--green)';
    if (s === 'inactive') return 'var(--text-muted)';
    return 'var(--orange)';
  }

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Chargement...</div>;
  }

  return (
    <>
      {/* Stats */}
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{stats.total}</div>
          <div className={styles.statLabel}>Utilisateurs total</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue} style={{ color: 'var(--green)' }}>{stats.active}</div>
          <div className={styles.statLabel}>Actifs</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue} style={{ color: 'var(--orange)' }}>{stats.pending}</div>
          <div className={styles.statLabel}>En attente</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{stats.admins}</div>
          <div className={styles.statLabel}>Administrateurs</div>
        </div>
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <SearchIcon size={16} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {FILTERS.map((f, i) => (
          <button
            key={f}
            className={cn(styles.filterChip, activeFilter === i && styles.active)}
            onClick={() => setActiveFilter(i)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>👤</div>
          <div className={styles.emptyText}>Aucun utilisateur trouvé</div>
          <button className={styles.emptyBtn} onClick={openCreate}>Créer un utilisateur</button>
        </div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Fonction</th>
              <th>Statut</th>
              <th>Dernière activité</th>
              <th>CRs</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((user) => {
              const roleStyle = ROLE_STYLES[user.role];
              return (
                <tr key={user.id} className={user.status === 'pending' ? styles.pending : undefined}>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.userAvatar} style={{ background: user.avatarColor }}>{user.initials}</div>
                      <div>
                        <div className={styles.userName}>{user.firstName} {user.lastName}</div>
                        <div className={styles.userEmail}>{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={styles.roleBadge} style={{ background: roleStyle.bg, color: roleStyle.color }}>
                      {roleStyle.label}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 'var(--font-md)' }}>
                    {user.title || '\u2014'}
                  </td>
                  <td>
                    <span className={styles.statusDot} style={{ background: statusColor(user.status) }} />
                    {statusLabel(user.status)}
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{formatDate(user.lastActive)}</td>
                  <td style={{ fontVariantNumeric: 'tabular-nums' }}>{user.crCount}</td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.actionBtn} onClick={() => openEdit(user)} title="Modifier">
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8.5 1.5l2 2L4 10H2V8z" /></svg>
                      </button>
                      <button
                        className={cn(styles.actionBtn, styles.deleteBtn)}
                        onClick={() => setDeletingUser(user)}
                        title="Supprimer"
                      >
                        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h10M5 3V2h4v1M4 3v8.5a.5.5 0 00.5.5h5a.5.5 0 00.5-.5V3" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {/* ─── Create / Edit Modal ─────────────────────── */}
      {showModal && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                {editingUser ? 'Modifier l\u2019utilisateur' : 'Nouvel utilisateur'}
              </h2>
              <button className={styles.modalClose} onClick={() => setShowModal(false)}>&times;</button>
            </div>

            <div className={styles.modalBody}>
              {formError && <div className={styles.formError}>{formError}</div>}

              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Prénom</label>
                  <input
                    className={styles.formInput}
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Ex: Francis"
                  />
                </div>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Nom</label>
                  <input
                    className={styles.formInput}
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Ex: Sousembo"
                  />
                </div>
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Email</label>
                <input
                  className={styles.formInput}
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ex: utilisateur@email.com"
                />
              </div>

              <div className={styles.formField}>
                <label className={styles.formLabel}>Fonction / Poste</label>
                <input
                  className={styles.formInput}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ex: Directeur Général, Responsable RH..."
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Rôle</label>
                  <select
                    className={styles.formInput}
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserFormData['role'] })}
                  >
                    <option value="admin">Administrateur</option>
                    <option value="manager">Manager</option>
                    <option value="member">Membre</option>
                  </select>
                </div>
                <div className={styles.formField}>
                  <label className={styles.formLabel}>Statut</label>
                  <select
                    className={styles.formInput}
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as UserFormData['status'] })}
                  >
                    <option value="active">Actif</option>
                    <option value="inactive">Inactif</option>
                    <option value="pending">En attente</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.modalFooter}>
              <button className={styles.btnCancel} onClick={() => setShowModal(false)}>Annuler</button>
              <button className={styles.btnSave} onClick={handleSave} disabled={saving}>
                {saving ? 'Enregistrement...' : editingUser ? 'Enregistrer' : 'Créer l\u2019utilisateur'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Delete Confirmation ─────────────────────── */}
      {deletingUser && (
        <div className={styles.overlay} onClick={() => setDeletingUser(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Confirmer la suppression</h2>
              <button className={styles.modalClose} onClick={() => setDeletingUser(null)}>&times;</button>
            </div>
            <div className={styles.modalBody}>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                Voulez-vous vraiment supprimer <strong>{deletingUser.firstName} {deletingUser.lastName}</strong> ({deletingUser.email}) ?
                Cette action est irréversible.
              </p>
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.btnCancel} onClick={() => setDeletingUser(null)}>Annuler</button>
              <button className={styles.btnDelete} onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
