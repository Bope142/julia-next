import type { AgentChatMessage, AgentCard, AgentSource, AgentRecentConvo } from '@/lib/types';

export const MOCK_AGENT_MESSAGES: AgentChatMessage[] = [
  {
    id: 'm1',
    role: 'assistant',
    content: 'Bonjour Laurent ! Je suis Julia, votre assistant IA. Je peux vous aider dans 4 contextes différents :\n\n**Global** — Vue d\'ensemble de tous vos comptes rendus\n**Réunion** — Analyse d\'une réunion spécifique\n**Rapport** — Travail sur un CR en cours\n**Dossier** — Exploration d\'un dossier thématique\n\nComment puis-je vous aider ?',
  },
  {
    id: 'm2',
    role: 'user',
    content: 'Donne-moi un résumé de toutes les décisions prises cette semaine dans nos réunions',
  },
  {
    id: 'm3',
    role: 'assistant',
    content: 'Voici les décisions prises cette semaine, regroupées par réunion :',
    cards: [
      {
        title: 'Comité de Direction — 12 mars (7 décisions)',
        color: 'var(--accent-glow)',
        items: [
          'Validation de la croissance du CA à +23%',
          'Lancement Go-to-Market Allemagne/Espagne au T2',
          'Recrutement de 15 postes validé',
          'Renégociation contrat Deepgram',
          'Investissement R&D Julia IA : +200K€',
          'Budget marketing digital : 45K€/mois',
          'Prochain CODIR le 26 mars',
        ],
      },
      {
        title: 'Sprint Review #24 — 11 mars (3 décisions)',
        color: 'var(--blue-bg)',
        items: [
          'Déploiement v2.4 en production vendredi',
          'Ajout du mode collaboratif au backlog Sprint 25',
          'Correction du bug de transcription multilingue',
        ],
      },
      {
        title: 'Point Produit — 10 mars (2 décisions)',
        color: 'var(--green-bg)',
        items: [
          'Priorisation de l\'export PDF amélioré',
          'Report de la feature "résumé automatique par email"',
        ],
      },
    ],
  },
  {
    id: 'm4',
    role: 'user',
    content: 'Quelles sont les actions en retard ou à risque ?',
  },
  {
    id: 'm5',
    role: 'assistant',
    content: 'J\'ai identifié 3 actions nécessitant votre attention :',
    cards: [
      {
        title: 'En retard — Cahier des charges v3.0',
        color: 'var(--red-bg)',
        borderColor: 'var(--red)',
        items: ['Responsable : Marc Antoine', 'Avancement : 60%', 'Retard : 2 jours'],
      },
      {
        title: 'À risque — Négociation Deepgram',
        color: 'var(--orange-bg)',
        borderColor: 'var(--orange)',
        items: ['Responsable : Julie Renard', 'Problème : SLA non clarifié', 'Échéance : 20 mars'],
      },
      {
        title: 'À surveiller — Budget détaillé S1',
        color: 'var(--orange-bg)',
        borderColor: 'var(--orange)',
        items: ['Responsable : Nicolas Blanc', 'Dépendance : validation DG requise', 'Échéance : 18 mars'],
      },
    ],
  },
];

export const MOCK_AGENT_SOURCES: AgentSource[] = [
  { label: '3 comptes rendus analysés', iconBg: 'var(--accent-glow)', iconColor: 'var(--accent-light)' },
  { label: '12 décisions extraites', iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
  { label: '8 actions suivies', iconBg: 'var(--orange-bg)', iconColor: 'var(--orange)' },
];

export const MOCK_AGENT_CONVOS: AgentRecentConvo[] = [
  { label: 'Résumé hebdomadaire', dotColor: 'var(--accent)', time: 'Maintenant' },
  { label: 'Analyse Sprint Review', dotColor: 'var(--green)', time: 'Il y a 2h' },
  { label: 'Préparation CODIR', dotColor: 'var(--blue)', time: 'Hier' },
  { label: 'Suivi actions T4', dotColor: 'var(--orange)', time: '10 mars' },
  { label: 'Bilan recrutement', dotColor: 'var(--purple)', time: '8 mars' },
];

export const MOCK_SUGGESTIONS = [
  'Générer un rapport hebdomadaire',
  'Préparer le prochain CODIR',
  'Comparer T3 vs T4',
  'Envoyer un rappel aux retardataires',
];

export const MOCK_CAPABILITIES = [
  'Résumé', 'Décisions', 'Actions', 'KPIs', 'Comparaison', 'Export', 'Rappels', 'Analyse',
];
