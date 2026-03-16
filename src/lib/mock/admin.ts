import type { AdminUser, AdminKpi, AdminActivity } from '@/lib/types';

export const MOCK_ADMIN_USERS: AdminUser[] = [
  { id: 'u1', name: 'Laurent Martin', email: 'l.martin@julia.io', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)', role: 'admin', status: 'online', lastActivity: 'Maintenant', crsCreated: 24 },
  { id: 'u2', name: 'Sophie Dubois', email: 's.dubois@julia.io', initials: 'SD', color: 'linear-gradient(135deg, #3b82f6, #06b6d4)', role: 'manager', status: 'online', lastActivity: 'Il y a 5 min', crsCreated: 18 },
  { id: 'u3', name: 'Marc Antoine', email: 'm.antoine@julia.io', initials: 'MA', color: 'linear-gradient(135deg, #22c55e, #14b8a6)', role: 'admin', status: 'online', lastActivity: 'Il y a 12 min', crsCreated: 31 },
  { id: 'u4', name: 'Claire Fontaine', email: 'c.fontaine@julia.io', initials: 'CF', color: 'linear-gradient(135deg, #f59e0b, #ef4444)', role: 'manager', status: 'offline', lastActivity: 'Il y a 2h', crsCreated: 12 },
  { id: 'u5', name: 'Thomas Petit', email: 't.petit@julia.io', initials: 'TP', color: 'linear-gradient(135deg, #ec4899, #a855f7)', role: 'member', status: 'offline', lastActivity: 'Il y a 3h', crsCreated: 8 },
  { id: 'u6', name: 'Julie Renard', email: 'j.renard@julia.io', initials: 'JR', color: 'linear-gradient(135deg, #14b8a6, #22c55e)', role: 'member', status: 'online', lastActivity: 'Il y a 1h', crsCreated: 15 },
  { id: 'u7', name: 'Nicolas Blanc', email: 'n.blanc@julia.io', initials: 'NB', color: 'linear-gradient(135deg, #f59e0b, #f97316)', role: 'member', status: 'offline', lastActivity: 'Hier', crsCreated: 9 },
  { id: 'u8', name: 'Emma Laurent', email: 'e.laurent@julia.io', initials: 'EL', color: 'linear-gradient(135deg, #6366f1, #ec4899)', role: 'admin', status: 'offline', lastActivity: 'Hier', crsCreated: 6 },
  { id: 'u9', name: 'Paul Mercier', email: 'paul.mercier@ext.io', initials: 'PM', color: 'linear-gradient(135deg, #a1a1aa, #71717a)', role: 'pending', status: 'pending', lastActivity: 'Invitation envoyée', crsCreated: 0 },
];

export const MOCK_ADMIN_KPIS: AdminKpi[] = [
  { label: 'Comptes rendus générés', value: '142', change: '+18%', changePositive: true },
  { label: 'Audio transcrit', value: '87h', change: '+24%', changePositive: true },
  { label: 'Score IA moyen', value: '96.4%', change: '+2.1%', changePositive: true },
  { label: 'Temps moyen génération', value: '3.2s', change: '-45%', changePositive: true },
];

export const MOCK_ADMIN_ACTIVITIES: AdminActivity[] = [
  { id: 'a1', text: 'Marc Antoine a validé le CR "CODIR Bilan T4"', time: 'Il y a 5 min', iconBg: 'var(--green-bg)', iconColor: 'var(--green)', iconType: 'check' },
  { id: 'a2', text: 'Sophie Dubois a lancé un enregistrement', time: 'Il y a 20 min', iconBg: 'var(--accent-glow)', iconColor: 'var(--accent-light)', iconType: 'record' },
  { id: 'a3', text: 'Julia IA a généré un CR stratégique', time: 'Il y a 45 min', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)', iconType: 'star' },
  { id: 'a4', text: 'Thomas Petit a rejoint l\'équipe', time: 'Il y a 2h', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)', iconType: 'user' },
];

export const MOCK_TOP_USERS = [
  { name: 'Marc Antoine', initials: 'MA', color: 'linear-gradient(135deg, #22c55e, #14b8a6)', count: 31 },
  { name: 'Laurent Martin', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)', count: 24 },
  { name: 'Sophie Dubois', initials: 'SD', color: 'linear-gradient(135deg, #3b82f6, #06b6d4)', count: 18 },
  { name: 'Nicolas Blanc', initials: 'NB', color: 'linear-gradient(135deg, #f59e0b, #f97316)', count: 15 },
  { name: 'Claire Fontaine', initials: 'CF', color: 'linear-gradient(135deg, #f59e0b, #ef4444)', count: 12 },
];
