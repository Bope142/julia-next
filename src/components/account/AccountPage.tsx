'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { USER_ROLE_LABELS } from '@/lib/types/user';
import { cn } from '@/lib/utils';
import styles from './AccountPage.module.css';

export function AccountPage() {
  const { user, refreshUser } = useAuth();
  const [toggles, setToggles] = useState([true, true, true, true]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setEmail(user.email);
      setTitle(user.title || '');
    }
  }, [user]);

  const handleToggle = (index: number) => {
    setToggles((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email, title }),
      });
      if (res.ok) {
        setSaved(true);
        refreshUser();
        setTimeout(() => setSaved(false), 3000);
      }
    } catch (err) {
      console.error('Save profile error:', err);
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.initials || '?';
  const avatarColor = user?.avatarColor || '#6366f1';
  const roleName = user?.role
    ? USER_ROLE_LABELS[user.role as keyof typeof USER_ROLE_LABELS] || user.role
    : '';

  return (
    <div className={styles.container}>
      {/* Profile Header */}
      <div className={styles.profileHeader}>
        <div className={styles.avatarWrap}>
          <div className={styles.avatar} style={{ background: avatarColor }}>{initials}</div>
        </div>
        <div className={styles.profileInfo}>
          <div className={styles.profileName}>{user?.firstName} {user?.lastName}</div>
          <div className={styles.profileEmail}>{user?.email}</div>
          <span className={styles.roleBadge}>{roleName}</span>
        </div>
      </div>

      {/* Informations personnelles */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Informations personnelles</div>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Prénom</label>
            <input className={styles.fieldInput} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Nom</label>
            <input className={styles.fieldInput} value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Email</label>
            <input className={styles.fieldInput} value={email} onChange={(e) => setEmail(e.target.value)} type="email" />
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Fonction</label>
            <input className={styles.fieldInput} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Directeur Général..." />
          </div>
        </div>
        <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
          {saving ? 'Enregistrement...' : saved ? 'Enregistré ✓' : 'Enregistrer'}
        </button>
      </div>

      {/* Préférences */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Préférences</div>
        {[
          { label: 'Notifications par email', hint: 'Recevoir les alertes par email' },
          { label: 'Transcription automatique', hint: 'Lancer la transcription après enregistrement' },
          { label: 'Mode sombre', hint: 'Interface en mode sombre' },
          { label: 'Raccourcis clavier', hint: 'Cmd+J (agent), Cmd+K (recherche)' },
        ].map((pref, i) => (
          <div key={pref.label} className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <div className={styles.toggleLabel}>{pref.label}</div>
              <div className={styles.toggleHint}>{pref.hint}</div>
            </div>
            <div className={cn(styles.toggle, toggles[i] && styles.on)} onClick={() => handleToggle(i)}>
              <div className={styles.toggleKnob} />
            </div>
          </div>
        ))}
      </div>

      {/* Langue */}
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Langue</div>
        <div className={styles.fieldGrid}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Interface</label>
            <select className={styles.fieldSelect} defaultValue="fr">
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>Transcription</label>
            <select className={styles.fieldSelect} defaultValue="fr">
              <option value="fr">Français</option>
              <option value="en">English</option>
              <option value="auto">Détection automatique</option>
            </select>
          </div>
        </div>
      </div>

      {/* Zone de danger */}
      <div className={styles.section}>
        <div className={cn(styles.sectionTitle, styles.dangerTitle)}>Zone de danger</div>
        <div className={styles.dangerBtns}>
          <button className={styles.dangerBtn}>Exporter mes données</button>
          <button className={styles.dangerBtnRed}>Supprimer mon compte</button>
        </div>
      </div>
    </div>
  );
}
