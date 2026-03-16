import type { AgentMessage } from '@/lib/types';

export const MOCK_AGENT_MESSAGES: AgentMessage[] = [
  {
    id: 'am1',
    role: 'assistant',
    content: 'Bonjour Laurent ! Je suis Julia, votre assistant intelligent. Comment puis-je vous aider aujourd\'hui ?',
    timestamp: '2026-03-14T09:00:00',
    suggestions: [
      'Résumer mes CR de la semaine',
      'Quelles tâches sont en retard ?',
      'Préparer ma prochaine réunion',
      'Analyser les tendances',
    ],
  },
  {
    id: 'am2',
    role: 'user',
    content: 'Résume-moi les décisions clés du comité stratégique Q1',
    timestamp: '2026-03-14T09:01:00',
  },
  {
    id: 'am3',
    role: 'assistant',
    content: 'Voici les 3 décisions clés du comité stratégique Q1 du 12 mars :\n\n1. **Lancement V2** — Validation du lancement produit en avril\n2. **Recrutement** — 2 développeurs seniors à recruter (budget validé)\n3. **Roadmap Q2** — À revoir avec les nouvelles priorités\n\n2 tâches sont associées, dont 1 en cours.',
    timestamp: '2026-03-14T09:01:30',
    suggestions: [
      'Détail de chaque décision',
      'Voir les tâches associées',
      'Envoyer un rappel à l\'équipe',
    ],
  },
];
