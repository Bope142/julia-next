import type { TranscriptResult } from '@/lib/types';
import type { AiCrResponse } from '@/lib/services/ai/types';

/**
 * Génère un CR mock réaliste à partir du transcript, sans appel API.
 * Utilisé quand ANTHROPIC_API_KEY n'est pas défini.
 */
export function generateMockCr(params: {
  title: string;
  meetingType: string;
  date: string;
  duration: number; // minutes
  participants: Array<{ name: string; role: string; initials: string; color: string }>;
  transcript: TranscriptResult;
}): AiCrResponse {
  const { title, meetingType, date, duration, participants, transcript } = params;

  // Extract data from transcript
  const speakerMap = new Map(transcript.speakers.map((s) => [s.id, s]));

  // Pick the longest utterances as quotes (top 3-4)
  const sortedUtterances = [...transcript.utterances].sort(
    (a, b) => b.text.length - a.text.length,
  );
  const topQuotes = sortedUtterances.slice(0, Math.min(4, sortedUtterances.length));

  // Build quotes from longest utterances
  const quotes = topQuotes.map((u) => {
    const speaker = speakerMap.get(u.speakerId);
    const participant = participants.find(
      (p) => p.name === speaker?.name || p.initials === speaker?.initials,
    );
    const name = participant?.name || speaker?.name || 'Participant';
    const role = participant?.role || 'Membre';
    const initials = participant?.initials || speaker?.initials || '??';
    const minutes = Math.floor(u.start / 60);
    const seconds = Math.floor(u.start % 60);
    const time = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    return {
      text: u.text,
      author: `${name} — ${role}`,
      authorInitials: initials,
      time,
    };
  });

  // Generate decisions based on meeting type
  const decisions = generateMockDecisions(meetingType, participants);

  // Generate tasks assigned to participants
  const tasks = generateMockTasks(meetingType, participants, date);

  // Generate KPIs if strategic meeting
  const kpis = generateMockKpis(meetingType);

  // Generate timeline
  const timeline = generateMockTimeline(meetingType, date);

  // Generate budget rows if applicable
  const budget = generateMockBudget(meetingType);

  // Generate observations
  const observations = generateMockObservations(participants);

  // Generate sections
  const sections = generateMockSections(meetingType, title, duration, participants, decisions, tasks);

  // Build summary
  const summary = buildMockSummary(meetingType, title, date, duration, decisions.length, tasks.length, participants.length);

  return {
    title,
    summary,
    sections,
    decisions,
    tasks,
    quotes,
    kpis,
    timeline,
    budget,
    observations,
  };
}

// ─── Helpers ─────────────────────────────────────────────

function generateMockDecisions(
  meetingType: string,
  participants: Array<{ name: string; role: string; initials: string }>,
): AiCrResponse['decisions'] {
  const owner = participants[0] || { name: 'Responsable', initials: 'RE', role: 'Manager' };

  const decisionsByType: Record<string, Array<{ label: string; text: string }>> = {
    strategique: [
      { label: 'Décision #1 — Stratégie', text: 'Validation de la feuille de route pour le prochain trimestre avec les objectifs prioritaires identifiés.' },
      { label: 'Décision #2 — Recrutement', text: 'Ouverture de postes techniques pour renforcer l\'équipe de développement.' },
      { label: 'Décision #3 — Commercial', text: 'Augmentation du budget marketing pour accompagner la croissance commerciale.' },
    ],
    operationnel: [
      { label: 'Décision #1 — Technique', text: 'Priorisation des corrections de bugs critiques avant le prochain sprint.' },
      { label: 'Décision #2 — Process', text: 'Mise en place de revues de code systématiques pour les fonctionnalités majeures.' },
    ],
    quotidien: [
      { label: 'Décision #1 — Priorisation', text: 'Focus de la journée sur la livraison de la fonctionnalité principale.' },
    ],
    hebdo: [
      { label: 'Décision #1 — Planning', text: 'Ajustement du planning de la semaine prochaine pour intégrer les retours clients.' },
      { label: 'Décision #2 — Ressources', text: 'Allocation de ressources supplémentaires sur le projet prioritaire.' },
    ],
    partenaire: [
      { label: 'Décision #1 — Partenariat', text: 'Validation des termes du partenariat et du calendrier d\'intégration.' },
      { label: 'Décision #2 — Technique', text: 'Accord sur les spécifications techniques de l\'intégration API.' },
    ],
    fondateur: [
      { label: 'Décision #1 — Vision', text: 'Orientation stratégique confirmée pour l\'expansion sur de nouveaux marchés.' },
      { label: 'Décision #2 — Financement', text: 'Lancement du processus de recherche de financement pour le prochain round.' },
    ],
  };

  const templates = decisionsByType[meetingType] || decisionsByType.operationnel;

  return templates.map((d, i) => ({
    ...d,
    owner: `${participants[i % participants.length]?.initials || owner.initials} — ${participants[i % participants.length]?.name || owner.name}`,
    ownerInitials: participants[i % participants.length]?.initials || owner.initials,
    vote: i === 0 ? 'Unanimité' : `Majorité (${participants.length - 1}/${participants.length})`,
    status: 'approved' as const,
  }));
}

function generateMockTasks(
  meetingType: string,
  participants: Array<{ name: string; role: string; initials: string }>,
  date: string,
): AiCrResponse['tasks'] {
  const tasksByType: Record<string, Array<{ text: string; priority: 'low' | 'medium' | 'high' }>> = {
    strategique: [
      { text: 'Rédiger le document de spécifications détaillé', priority: 'high' },
      { text: 'Préparer le plan de recrutement', priority: 'high' },
      { text: 'Finaliser le budget prévisionnel', priority: 'medium' },
      { text: 'Organiser les premiers entretiens', priority: 'medium' },
      { text: 'Préparer la présentation client', priority: 'low' },
    ],
    operationnel: [
      { text: 'Corriger les bugs identifiés en revue', priority: 'high' },
      { text: 'Mettre à jour la documentation technique', priority: 'medium' },
      { text: 'Préparer l\'environnement de staging', priority: 'medium' },
    ],
    quotidien: [
      { text: 'Livrer la fonctionnalité en cours', priority: 'high' },
      { text: 'Résoudre le blocage identifié', priority: 'high' },
    ],
    hebdo: [
      { text: 'Synthèse de la semaine à partager', priority: 'medium' },
      { text: 'Préparer le planning de la semaine prochaine', priority: 'medium' },
      { text: 'Faire le point avec les équipes concernées', priority: 'low' },
    ],
    partenaire: [
      { text: 'Envoyer la documentation technique d\'intégration', priority: 'high' },
      { text: 'Planifier les tests d\'intégration', priority: 'medium' },
      { text: 'Rédiger le compte rendu partagé', priority: 'medium' },
    ],
    fondateur: [
      { text: 'Préparer le pitch deck investisseurs', priority: 'high' },
      { text: 'Analyser les marchés cibles identifiés', priority: 'medium' },
      { text: 'Mettre à jour le business plan', priority: 'medium' },
    ],
  };

  const templates = tasksByType[meetingType] || tasksByType.operationnel;

  // Generate due dates relative to meeting date
  const baseDate = new Date(date);
  const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  return templates.map((t, i) => {
    const dueDate = new Date(baseDate);
    dueDate.setDate(dueDate.getDate() + 3 + i * 5); // stagger due dates
    const dueDateStr = `${dueDate.getDate()} ${months[dueDate.getMonth()]}`;
    const assigneeIdx = i % participants.length;
    const assignee = participants[assigneeIdx];

    return {
      ...t,
      assignee: `${assignee?.name || 'Membre'} — ${assignee?.role || 'Équipe'}`,
      dueDate: dueDateStr,
    };
  });
}

function generateMockKpis(meetingType: string): AiCrResponse['kpis'] {
  if (meetingType === 'quotidien') return [];

  const kpisByType: Record<string, AiCrResponse['kpis']> = {
    strategique: [
      { label: 'Croissance CA', value: '+18%', trend: '+3pts vs objectif', trendDirection: 'up' },
      { label: 'Taux de rétention', value: '92%', trend: '+2pts vs trimestre précédent', trendDirection: 'up' },
      { label: 'Clients actifs', value: '45', trend: '+8 nouveaux comptes', trendDirection: 'up' },
      { label: 'NPS', value: '72', trend: '+5pts vs Q3', trendDirection: 'up' },
    ],
    operationnel: [
      { label: 'Vélocité sprint', value: '42pts', trend: '+15% vs sprint précédent', trendDirection: 'up' },
      { label: 'Bugs critiques ouverts', value: '3', trend: '-2 vs semaine dernière', trendDirection: 'up' },
    ],
    fondateur: [
      { label: 'Runway', value: '14 mois', trend: 'Stable', trendDirection: 'up' },
      { label: 'Burn rate mensuel', value: '28K€', trend: '-5% vs mois dernier', trendDirection: 'up' },
    ],
  };

  return kpisByType[meetingType] || kpisByType.operationnel || [];
}

function generateMockTimeline(meetingType: string, date: string): AiCrResponse['timeline'] {
  if (meetingType === 'quotidien') return [];

  const baseDate = new Date(date);
  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();

  return [
    {
      time: `${months[month]} ${year}`,
      title: 'Phase de lancement — Mise en place des fondations',
      description: 'Démarrage des chantiers prioritaires identifiés lors de la réunion.',
    },
    {
      time: `${months[(month + 1) % 12]} ${month + 1 >= 12 ? year + 1 : year}`,
      title: 'Phase de développement — Montée en charge',
      description: 'Consolidation des résultats et accélération des projets en cours.',
    },
    {
      time: `${months[(month + 2) % 12]} ${month + 2 >= 12 ? year + 1 : year}`,
      title: 'Phase de livraison — Objectifs atteints',
      description: 'Finalisation des livrables et bilan des réalisations.',
    },
  ];
}

function generateMockBudget(meetingType: string): AiCrResponse['budget'] {
  if (meetingType !== 'strategique' && meetingType !== 'fondateur') return [];

  return [
    { label: 'R&D / Ingénierie', q4: '65K€', s1: '120K€', variation: '+85%' },
    { label: 'Marketing & Sales', q4: '25K€', s1: '55K€', variation: '+120%' },
    { label: 'Opérations & Infra', q4: '15K€', s1: '35K€', variation: '+133%' },
    { label: 'Total', q4: '105K€', s1: '210K€', variation: '+100%' },
  ];
}

function generateMockObservations(
  participants: Array<{ name: string; initials: string }>,
): AiCrResponse['observations'] {
  const templates: Array<{ tag: AiCrResponse['observations'][0]['tag']; text: string }> = [
    { tag: 'Suggestion', text: 'Il serait pertinent de planifier un point de suivi intermédiaire pour s\'assurer de l\'avancement des actions prioritaires avant la prochaine réunion.' },
    { tag: 'Attention', text: 'Certains délais mentionnés sont ambitieux compte tenu des ressources disponibles. Un suivi rapproché est recommandé pour anticiper les éventuels retards.' },
    { tag: 'Validation', text: 'L\'ensemble des participants semble aligné sur les orientations prises. Le niveau d\'engagement observé est positif pour la réussite des objectifs fixés.' },
    { tag: 'Question', text: 'La question de la priorisation entre les différents projets en parallèle mériterait d\'être approfondie lors du prochain point.' },
  ];

  return templates.slice(0, Math.min(4, participants.length + 1)).map((t, i) => {
    const p = participants[i % participants.length];
    return {
      author: p?.name || 'Julia IA',
      authorInitials: p?.initials || 'JA',
      ...t,
    };
  });
}

function generateMockSections(
  meetingType: string,
  title: string,
  duration: number,
  participants: Array<{ name: string; role: string }>,
  decisions: AiCrResponse['decisions'],
  tasks: AiCrResponse['tasks'],
): AiCrResponse['sections'] {
  const participantNames = participants.map((p) => p.name).join(', ');
  const durationStr = duration >= 60
    ? `${Math.floor(duration / 60)}h${duration % 60 > 0 ? String(duration % 60).padStart(2, '0') : ''}`
    : `${duration} min`;

  const synthese = `La réunion "${title}" s'est tenue pendant <strong>${durationStr}</strong> avec ${participants.length} participants (${participantNames}). <strong>${decisions.length} décisions ont été prises</strong> et <strong>${tasks.length} actions ont été assignées</strong>. L'ensemble des points à l'ordre du jour a été couvert avec un bon niveau de participation de tous les intervenants.`;

  // Base sections always present
  const sections: AiCrResponse['sections'] = [
    { number: 1, title: 'Synthèse exécutive', content: synthese },
    { number: 2, title: 'Décisions', content: '' },
    { number: 3, title: 'Actions & Suivi', content: '' },
  ];

  let nextNumber = 4;

  // Add type-specific sections
  if (meetingType === 'strategique' || meetingType === 'fondateur') {
    sections.push(
      { number: nextNumber++, title: 'Bilan & Revue', content: `Les résultats présentés lors de cette réunion montrent une <strong>trajectoire positive</strong> sur l'ensemble des indicateurs clés. Les objectifs fixés précédemment ont été atteints ou dépassés, ce qui témoigne de l'efficacité des actions mises en place. <strong>Les prochaines étapes</strong> s'inscrivent dans la continuité de cette dynamique.` },
      { number: nextNumber++, title: 'Feuille de route', content: '' },
      { number: nextNumber++, title: 'Budget & Investissements', content: '' },
    );
  } else if (meetingType === 'operationnel') {
    sections.push(
      { number: nextNumber++, title: 'Revue technique', content: `L'avancement technique est conforme aux attentes. Les <strong>principaux développements</strong> sont en bonne voie et les risques identifiés sont sous contrôle. L'équipe reste mobilisée sur les priorités définies.` },
    );
  } else if (meetingType === 'hebdo') {
    sections.push(
      { number: nextNumber++, title: 'Bilan de la semaine', content: `La semaine a été productive avec <strong>l'avancement des projets clés</strong>. Les points de blocage identifiés ont été adressés et les prochaines étapes sont clairement définies.` },
    );
  }

  // Common trailing sections
  sections.push(
    { number: nextNumber++, title: 'KPIs clés', content: '' },
    { number: nextNumber++, title: 'Moments clés', content: '' },
    { number: nextNumber++, title: 'Verbatims', content: '' },
    { number: nextNumber++, title: 'Observations', content: '' },
  );

  return sections;
}

function buildMockSummary(
  meetingType: string,
  title: string,
  date: string,
  duration: number,
  decisionCount: number,
  taskCount: number,
  participantCount: number,
): string {
  const dateObj = new Date(date);
  const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const dateStr = `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;

  const typeLabels: Record<string, string> = {
    strategique: 'réunion stratégique',
    operationnel: 'réunion opérationnelle',
    quotidien: 'daily standup',
    hebdo: 'point hebdomadaire',
    partenaire: 'réunion partenaire',
    fondateur: 'réunion fondateurs',
  };
  const typeLabel = typeLabels[meetingType] || 'réunion';

  return `${title.split('—')[0]?.trim() || title} du ${dateStr}. Cette ${typeLabel} de ${duration} minutes a réuni ${participantCount} participants. ${decisionCount} décision${decisionCount > 1 ? 's' : ''} ${decisionCount > 1 ? 'ont été prises' : 'a été prise'} et ${taskCount} action${taskCount > 1 ? 's' : ''} ${taskCount > 1 ? 'ont été assignées' : 'a été assignée'}.`;
}
