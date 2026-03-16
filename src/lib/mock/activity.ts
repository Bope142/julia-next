import type { Activity } from '@/lib/types';

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'a1',
    type: 'cr_validated',
    user: { name: 'Sophie Durand', initials: 'SD', color: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
    description: 'a validé le compte rendu',
    target: 'Comité stratégique Q1',
    timestamp: '2026-03-14T09:15:00',
  },
  {
    id: 'a2',
    type: 'cr_created',
    user: { name: 'Marc Dubois', initials: 'MD', color: 'linear-gradient(135deg, #14b8a6, #22c55e)' },
    description: 'a créé un nouveau CR',
    target: 'Daily Standup',
    timestamp: '2026-03-13T09:30:00',
  },
  {
    id: 'a3',
    type: 'task_completed',
    user: { name: 'Camille Roux', initials: 'CR', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
    description: 'a terminé la tâche',
    target: 'Maquettes v2 dashboard',
    timestamp: '2026-03-13T16:45:00',
  },
  {
    id: 'a4',
    type: 'cr_shared',
    user: { name: 'Laurent Martin', initials: 'LM', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
    description: 'a partagé',
    target: 'Revue hebdomadaire Tech',
    timestamp: '2026-03-12T11:20:00',
  },
  {
    id: 'a5',
    type: 'comment',
    user: { name: 'Sophie Durand', initials: 'SD', color: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
    description: 'a commenté',
    target: 'Point opérationnel Infrastructure',
    timestamp: '2026-03-11T15:30:00',
  },
];
