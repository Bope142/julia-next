import type { AiCrResponse } from '@/lib/services/ai/types';

/**
 * Génère un CR mock réaliste à partir d'un document.
 * Utilisé quand ANTHROPIC_API_KEY n'est pas défini.
 */
export function generateMockCrFromDocument(params: {
  title: string;
  meetingType: string;
  date: string;
  participants: Array<{ name: string; role: string; initials: string; color: string }>;
  documentName: string;
  wordCount: number;
}): AiCrResponse {
  const { title, meetingType, date, participants, documentName, wordCount } = params;
  const p = participants.length > 0 ? participants : DEFAULT_PARTICIPANTS;

  return {
    title: `Synthèse — ${title}`,
    summary: `Analyse complète du document "${documentName}" (${wordCount.toLocaleString('fr-FR')} mots). Ce document couvre les orientations stratégiques, les décisions clés et les actions à mener pour le trimestre à venir. Plusieurs indicateurs de performance et jalons importants ont été identifiés.`,
    sections: generateSections(meetingType, p),
    decisions: generateDecisions(p),
    tasks: generateTasks(p),
    quotes: generateQuotes(),
    kpis: generateKpis(),
    timeline: generateTimeline(date),
    budget: generateBudget(meetingType),
    observations: generateObservations(),
  };
}

const DEFAULT_PARTICIPANTS = [
  { name: 'Laurent Martin', role: 'CEO', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { name: 'Sophie Durand', role: 'Directrice Produit', initials: 'SD', color: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
];

function generateSections(
  meetingType: string,
  participants: Array<{ name: string; role: string; initials: string }>,
): AiCrResponse['sections'] {
  const participantList = participants.map((p) => `<strong>${p.name}</strong> (${p.role})`).join(', ');

  const sections: AiCrResponse['sections'] = [
    {
      number: 1,
      title: 'Synthèse exécutive',
      content: `Ce document présente une analyse détaillée des orientations stratégiques et opérationnelles. Les intervenants identifiés sont : ${participantList}. Plusieurs <strong>décisions majeures</strong> ont été documentées, accompagnées d'un plan d'action structuré. Les <strong>indicateurs de performance</strong> montrent une progression positive sur l'ensemble des métriques suivies.`,
    },
    { number: 2, title: 'Décisions', content: '' },
    { number: 3, title: 'Actions & Suivi', content: '' },
  ];

  if (['strategique', 'fondateur'].includes(meetingType)) {
    sections.push({
      number: 4,
      title: 'Analyse stratégique',
      content: 'Le document identifie <strong>3 axes stratégiques</strong> prioritaires pour le prochain trimestre : expansion commerciale, optimisation des processus internes et renforcement de l\'équipe technique. Chaque axe est accompagné d\'objectifs mesurables et d\'un calendrier de mise en oeuvre.',
    });
    sections.push({ number: 5, title: 'Feuille de route', content: '' });
    sections.push({ number: 6, title: 'Budget & Investissements', content: '' });
  } else {
    sections.push({
      number: 4,
      title: 'Points clés',
      content: 'Le document souligne <strong>5 points essentiels</strong> : l\'avancement du projet principal est conforme au planning, les ressources sont correctement allouées, deux risques ont été identifiés et des mesures correctives sont proposées. La satisfaction client reste à un niveau élevé avec un <strong>NPS de 72</strong>.',
    });
  }

  sections.push({ number: sections.length + 1, title: 'KPIs clés', content: '' });
  sections.push({ number: sections.length + 1, title: 'Extraits importants', content: '' });
  sections.push({ number: sections.length + 1, title: 'Observations', content: '' });

  return sections;
}

function generateDecisions(
  participants: Array<{ name: string; role: string; initials: string }>,
): AiCrResponse['decisions'] {
  const p1 = participants[0] || DEFAULT_PARTICIPANTS[0];
  const p2 = participants[1] || DEFAULT_PARTICIPANTS[1];

  return [
    {
      label: 'Décision #1 — Orientation stratégique',
      text: 'Validation de la nouvelle feuille de route pour le prochain trimestre, avec priorité sur le développement commercial et l\'innovation produit.',
      owner: `${p1.initials} — ${p1.name}`,
      ownerInitials: p1.initials,
      vote: 'Document',
      status: 'approved',
    },
    {
      label: 'Décision #2 — Allocation budgétaire',
      text: 'Réallocation de 15% du budget R&D vers le département commercial pour soutenir la phase d\'expansion.',
      owner: `${p2.initials} — ${p2.name}`,
      ownerInitials: p2.initials,
      vote: 'Document',
      status: 'approved',
    },
    {
      label: 'Décision #3 — Recrutement',
      text: 'Ouverture de 3 postes supplémentaires en ingénierie pour renforcer la capacité de livraison.',
      owner: `${p1.initials} — ${p1.name}`,
      ownerInitials: p1.initials,
      vote: 'Document',
      status: 'pending',
    },
  ];
}

function generateTasks(
  participants: Array<{ name: string; role: string; initials: string }>,
): AiCrResponse['tasks'] {
  const p1 = participants[0] || DEFAULT_PARTICIPANTS[0];
  const p2 = participants[1] || DEFAULT_PARTICIPANTS[1];

  return [
    {
      text: 'Préparer le plan d\'action détaillé pour la nouvelle feuille de route',
      assignee: `${p1.name} — ${p1.role}`,
      dueDate: '28 mars',
      priority: 'high',
    },
    {
      text: 'Finaliser les fiches de poste pour les recrutements prévus',
      assignee: `${p2.name} — ${p2.role}`,
      dueDate: '5 avril',
      priority: 'medium',
    },
    {
      text: 'Mettre à jour le dashboard KPI avec les nouveaux indicateurs identifiés',
      assignee: `${p1.name} — ${p1.role}`,
      dueDate: '15 avril',
      priority: 'medium',
    },
    {
      text: 'Organiser une revue trimestrielle avec les parties prenantes',
      assignee: `${p2.name} — ${p2.role}`,
      dueDate: '30 avril',
      priority: 'low',
    },
  ];
}

function generateQuotes(): AiCrResponse['quotes'] {
  return [
    {
      text: 'La croissance du chiffre d\'affaires doit rester notre priorité absolue tout en maintenant la qualité de service.',
      author: 'Document',
      authorInitials: 'DO',
      time: 'p. 2',
    },
    {
      text: 'L\'investissement dans l\'automatisation des processus permettra de réduire les coûts opérationnels de 20% d\'ici fin d\'année.',
      author: 'Document',
      authorInitials: 'DO',
      time: 'p. 5',
    },
    {
      text: 'Le retour client confirme la pertinence de notre positionnement produit sur le segment premium.',
      author: 'Document',
      authorInitials: 'DO',
      time: 'p. 8',
    },
  ];
}

function generateKpis(): AiCrResponse['kpis'] {
  return [
    { label: 'Chiffre d\'affaires', value: '2.4M€', trend: '+18% vs N-1', trendDirection: 'up' as const },
    { label: 'Marge brute', value: '67%', trend: '+3pts', trendDirection: 'up' as const },
    { label: 'NPS Client', value: '72', trend: '+8pts vs objectif', trendDirection: 'up' as const },
    { label: 'Taux de rétention', value: '94%', trend: 'Stable', trendDirection: 'up' as const },
  ];
}

function generateTimeline(date: string): AiCrResponse['timeline'] {
  const baseDate = new Date(date);
  const month = baseDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const nextMonth = months[(baseDate.getMonth() + 1) % 12];
  const nextMonth2 = months[(baseDate.getMonth() + 2) % 12];
  const year = baseDate.getFullYear();

  return [
    { time: month.charAt(0).toUpperCase() + month.slice(1), title: 'Validation du plan', description: 'Finalisation et validation du plan d\'action stratégique.' },
    { time: `${nextMonth} ${year}`, title: 'Phase de déploiement', description: 'Lancement des initiatives prioritaires et début des recrutements.' },
    { time: `${nextMonth2} ${year}`, title: 'Point d\'étape', description: 'Revue intermédiaire des avancées et ajustements.' },
  ];
}

function generateBudget(meetingType: string): AiCrResponse['budget'] {
  if (!['strategique', 'fondateur'].includes(meetingType)) return [];

  return [
    { label: 'Développement produit', q4: '120K€', s1: '180K€', variation: '+50%' },
    { label: 'Marketing & Commercial', q4: '85K€', s1: '130K€', variation: '+53%' },
    { label: 'Infrastructure & Ops', q4: '45K€', s1: '55K€', variation: '+22%' },
    { label: 'Recrutement', q4: '30K€', s1: '60K€', variation: '+100%' },
  ];
}

function generateObservations(): AiCrResponse['observations'] {
  return [
    {
      author: 'Julia IA',
      authorInitials: 'JI',
      tag: 'Validation' as const,
      text: 'Le document présente une vision cohérente et structurée. Les objectifs sont mesurables et les responsabilités clairement attribuées.',
    },
    {
      author: 'Julia IA',
      authorInitials: 'JI',
      tag: 'Suggestion' as const,
      text: 'Il serait pertinent d\'ajouter des indicateurs de risque pour chaque initiative stratégique afin de faciliter le pilotage.',
    },
    {
      author: 'Julia IA',
      authorInitials: 'JI',
      tag: 'Attention' as const,
      text: 'Le calendrier de recrutement semble ambitieux par rapport aux délais habituels du marché. Prévoir un plan B est recommandé.',
    },
  ];
}
