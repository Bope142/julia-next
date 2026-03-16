import type { NavSection } from '@/lib/types';

export const NAVIGATION: NavSection[] = [
  {
    label: 'Principal',
    items: [
      { label: 'Tableau de bord', href: '/dashboard', icon: 'dashboard' },
      { label: 'Bibliothèque', href: '/library', icon: 'library' },
      { label: 'Enregistrer', href: '/recorder', icon: 'microphone' },
    ],
  },
  {
    label: 'Espace de travail',
    items: [
      { label: 'Documents', href: '/documents', icon: 'folder' },
      { label: 'Julia Agent', href: '/agent', icon: 'agent' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Utilisateurs', href: '/admin/users', icon: 'users' },
      { label: 'Statistiques', href: '/admin/dashboard', icon: 'chart' },
    ],
  },
];
