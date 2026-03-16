import type { AgentContext } from '@/lib/types';

export const AGENT_CONTEXTS: AgentContext[] = [
  {
    type: 'GLOBAL',
    label: 'Global',
    description: 'Accès à toutes les données et fonctionnalités',
    icon: 'globe',
    color: 'var(--accent)',
  },
  {
    type: 'MEETING',
    label: 'Réunion',
    description: 'Contexte de préparation et suivi de réunion',
    icon: 'calendar',
    color: 'var(--blue)',
  },
  {
    type: 'REPORT',
    label: 'Compte rendu',
    description: 'Analyse et modification du compte rendu actif',
    icon: 'document',
    color: 'var(--purple)',
  },
  {
    type: 'FOLDER',
    label: 'Dossier',
    description: 'Gestion et recherche dans les documents',
    icon: 'folder',
    color: 'var(--teal)',
  },
];
