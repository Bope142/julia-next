import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// ─── Users ──────────────────────────────────────────────

const SEED_USERS = [
  {
    id: 'u1',
    email: 'l.martin@julia.io',
    firstName: 'Laurent',
    lastName: 'Martin',
    role: 'admin' as const,
    status: 'active' as const,
    title: 'CEO & Co-fondateur',
    initials: 'LM',
    avatarColor: 'linear-gradient(135deg, #3b82f6, #6366f1)',
    crCount: 47,
    lastActive: new Date('2026-03-14T09:30:00'),
    createdAt: new Date('2025-01-15T00:00:00'),
  },
  {
    id: 'u2',
    email: 's.durand@julia.io',
    firstName: 'Sophie',
    lastName: 'Durand',
    role: 'manager' as const,
    status: 'active' as const,
    title: 'Directrice Produit',
    initials: 'SD',
    avatarColor: 'linear-gradient(135deg, #ec4899, #f43f5e)',
    crCount: 32,
    lastActive: new Date('2026-03-14T08:15:00'),
    createdAt: new Date('2025-02-01T00:00:00'),
  },
  {
    id: 'u3',
    email: 'm.dubois@julia.io',
    firstName: 'Marc',
    lastName: 'Dubois',
    role: 'member' as const,
    status: 'active' as const,
    title: 'Lead Dev',
    initials: 'MD',
    avatarColor: 'linear-gradient(135deg, #14b8a6, #22c55e)',
    crCount: 28,
    lastActive: new Date('2026-03-13T17:45:00'),
    createdAt: new Date('2025-02-15T00:00:00'),
  },
  {
    id: 'u4',
    email: 'c.roux@julia.io',
    firstName: 'Camille',
    lastName: 'Roux',
    role: 'member' as const,
    status: 'active' as const,
    title: 'UX Designer',
    initials: 'CR',
    avatarColor: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    crCount: 15,
    lastActive: new Date('2026-03-14T07:00:00'),
    createdAt: new Date('2025-03-01T00:00:00'),
  },
  {
    id: 'u5',
    email: 't.leroy@julia.io',
    firstName: 'Thomas',
    lastName: 'Leroy',
    role: 'member' as const,
    status: 'pending' as const,
    title: 'Business Dev',
    initials: 'TL',
    avatarColor: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    crCount: 0,
    lastActive: new Date('2026-03-12T14:30:00'),
    createdAt: new Date('2026-03-10T00:00:00'),
  },
];

// ─── Report détaillé (cr-001) ───────────────────────────

const DETAIL_REPORT = {
  id: 'cr-001',
  title: 'Comité de Direction — Bilan T4 2025 & Feuille de Route S1 2026',
  type: 'strategique' as const,
  status: 'validated' as const,
  date: new Date('2026-03-12'),
  validatedDate: '12/03',
  duration: 134,
  summary: 'Revue stratégique du T4 2025 avec validation de la feuille de route S1 2026.',
  hasAudio: true,
  isFavorite: true,
  isUnread: false,
  wordCount: 12847,
  aiConfidence: 97,
  sectionCount: 10,
  createdBy: 'u1',
  createdAt: new Date('2026-03-12T10:00:00'),
  updatedAt: new Date('2026-03-12T14:30:00'),
  decisions: [
    { id: 'd1', label: 'Décision #1 — Stratégie', text: 'Lancement officiel de JULIA v3.0 fixé au 15 juin 2026 avec phase de beta privée dès le 1er mai.', owner: 'LM — Laurent Martin', ownerInitials: 'LM', vote: 'Unanimité', status: 'approved' },
    { id: 'd2', label: 'Décision #2 — Recrutement', text: 'Ouverture de 5 postes techniques (2 backend, 2 ML, 1 DevOps) avant fin mars 2026.', owner: 'MA — Marc Antoine', ownerInitials: 'MA', vote: 'Unanimité', status: 'approved' },
    { id: 'd3', label: 'Décision #3 — Commercial', text: 'Augmentation du budget marketing Q2 de 40% pour accompagner le lancement v3.0.', owner: 'PT — Pierre Tshimanga', ownerInitials: 'PT', vote: 'Majorité (7/8)', status: 'approved' },
    { id: 'd4', label: 'Décision #4 — Partenariat', text: 'Signature du partenariat stratégique avec Orange Money pour l\'intégration paiement.', owner: 'AK — Amara Koné', ownerInitials: 'AK', vote: 'Unanimité', status: 'approved' },
    { id: 'd5', label: 'Décision #5 — Infrastructure', text: 'Migration complète vers l\'architecture microservices avant le 30 avril 2026.', owner: 'MA — Marc Antoine', ownerInitials: 'MA', vote: 'Unanimité', status: 'approved' },
    { id: 'd6', label: 'Décision #6 — Finance', text: 'Validation du budget S1 2026 à 340K€ avec répartition R&D 60%, Marketing 25%, Ops 15%.', owner: 'SD — Sophie Durand', ownerInitials: 'SD', vote: 'Unanimité', status: 'approved' },
    { id: 'd7', label: 'Décision #7 — Produit', text: 'Priorisation du module d\'analyse conversationnelle avancée pour la v3.0.', owner: 'AK — Amara Koné', ownerInitials: 'AK', vote: 'Majorité (6/8)', status: 'approved' },
  ],
  tasks: [
    { id: 't1', text: 'Rédiger les specs techniques du module d\'analyse conversationnelle', assignee: 'Marc Antoine — CTO', assigneeColor: 'var(--blue)', dueDate: '20 mars', status: 'done', priority: 'high' },
    { id: 't2', text: 'Préparer le plan de recrutement technique Q2', assignee: 'Sarah Mbeki — Head of HR', assigneeColor: 'var(--red)', dueDate: '18 mars', status: 'done', priority: 'high' },
    { id: 't3', text: 'Finaliser le contrat Orange Money', assignee: 'Amara Koné — VP Product', assigneeColor: 'var(--orange)', dueDate: '25 mars', status: 'todo', priority: 'high' },
    { id: 't4', text: 'Définir le plan marketing de lancement v3.0', assignee: 'Pierre Tshimanga — VP Sales', assigneeColor: 'var(--pink)', dueDate: '1 avril', status: 'todo', priority: 'medium' },
    { id: 't5', text: 'Valider les maquettes UI v3.0 avec l\'équipe design', assignee: 'Diane Kalala — Head of Design', assigneeColor: 'var(--teal)', dueDate: '22 mars', status: 'in_progress', priority: 'medium' },
    { id: 't6', text: 'Préparer le dashboard de suivi des KPIs S1', assignee: 'Sophie Durand — CFO', assigneeColor: 'var(--green)', dueDate: '28 mars', status: 'todo', priority: 'medium' },
    { id: 't7', text: 'Configurer l\'environnement de staging microservices', assignee: 'Marc Antoine — CTO', assigneeColor: 'var(--blue)', dueDate: '15 mars', status: 'done', priority: 'high' },
    { id: 't8', text: 'Organiser les interviews candidats backend', assignee: 'Sarah Mbeki — Head of HR', assigneeColor: 'var(--red)', dueDate: '22 mars', status: 'in_progress', priority: 'medium' },
    { id: 't9', text: 'Rédiger la roadmap produit détaillée S1', assignee: 'Amara Koné — VP Product', assigneeColor: 'var(--orange)', dueDate: '30 mars', status: 'todo', priority: 'low' },
    { id: 't10', text: 'Préparer le pitch deck investisseurs Q2', assignee: 'Laurent Martin — CEO', assigneeColor: 'var(--accent-light)', dueDate: '5 avril', status: 'todo', priority: 'low' },
    { id: 't11', text: 'Audit sécurité pré-lancement v3.0', assignee: 'Jean Nkumu — Head of Ops', assigneeColor: 'var(--purple)', dueDate: '1 mai', status: 'todo', priority: 'high' },
    { id: 't12', text: 'Former l\'équipe support sur les nouveautés v3.0', assignee: 'Diane Kalala — Head of Design', assigneeColor: 'var(--teal)', dueDate: '1 juin', status: 'todo', priority: 'low' },
  ],
  quotes: [
    { id: 'q1', text: 'Ce trimestre confirme que nous avons trouvé notre product-market fit. Les métriques de rétention sont exceptionnelles et le pipeline commercial n\'a jamais été aussi solide.', author: 'Laurent Martin — CEO', authorInitials: 'LM', authorColor: 'linear-gradient(135deg, #6366f1, #8b5cf6)', time: '09:08', borderColor: 'var(--accent)' },
    { id: 'q2', text: 'L\'architecture microservices va nous permettre de scaler horizontalement sans friction. On peut déjà supporter 10x le volume actuel avec la nouvelle infra.', author: 'Marc Antoine — CTO', authorInitials: 'MA', authorColor: 'linear-gradient(135deg, #3b82f6, #60a5fa)', time: '09:45', borderColor: 'var(--green)' },
    { id: 'q3', text: 'Le partenariat Orange Money ouvre un marché de 30 millions d\'utilisateurs potentiels. C\'est une opportunité unique pour accélérer notre pénétration en Afrique de l\'Ouest.', author: 'Amara Koné — VP Product', authorInitials: 'AK', authorColor: 'linear-gradient(135deg, #f59e0b, #fbbf24)', time: '10:22', borderColor: 'var(--purple)' },
    { id: 'q4', text: 'Les marges s\'améliorent structurellement. Le coût d\'acquisition client a baissé de 35% grâce à l\'effet réseau et au bouche-à-oreille.', author: 'Sophie Durand — CFO', authorInitials: 'SD', authorColor: 'linear-gradient(135deg, #22c55e, #4ade80)', time: '10:58', borderColor: 'var(--orange)' },
  ],
  kpis: [
    { label: 'Croissance CA (T4 vs T3)', value: '+23%', trend: '+5pts vs objectif', trendDirection: 'up' },
    { label: 'Taux de rétention clients', value: '94%', trend: '+2pts vs T3', trendDirection: 'up' },
    { label: 'Clients actifs', value: '61', trend: '+14 nouveaux comptes', trendDirection: 'up' },
    { label: 'MRR', value: '2 047', trend: '+19% vs T3', trendDirection: 'up', valueColor: 'var(--text)' },
    { label: 'Réunions traitées', value: '47', trend: '+31% vs T3', trendDirection: 'up' },
    { label: 'Temps moyen de génération', value: '3.2s', trend: '-40% vs T3', trendDirection: 'up', valueColor: 'var(--orange)' },
  ],
  timeline: [
    { time: 'Mars 2026', title: 'Lancement du chantier technique — Migration microservices Phase 1', description: 'Décomposition des modules Auth, Transcription et CR Engine en services indépendants.', dotColor: 'var(--accent)' },
    { time: 'Avril 2026', title: 'Fin migration + Début beta privée v3.0', description: 'Tests avec 10 clients early-adopters. Collecte de feedback intensive.', dotColor: 'var(--green)' },
    { time: 'Mai 2026', title: 'Beta publique + Campagne marketing', description: 'Ouverture progressive. Campagne multi-canal (LinkedIn, events, partnerships).', dotColor: 'var(--orange)' },
    { time: 'Juin 2026', title: 'Lancement officiel JULIA v3.0', description: 'Go-to-market complet. Event de lancement. Activation partenaires.', dotColor: 'var(--accent)' },
  ],
  summaryCards: [
    { icon: 'clock', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)', value: '2h14', label: 'Durée totale' },
    { icon: 'check', iconBg: 'var(--green-bg)', iconColor: 'var(--green)', value: '7', label: 'Décisions prises' },
    { icon: 'task', iconBg: 'var(--orange-bg)', iconColor: 'var(--orange)', value: '12', label: 'Actions assignées' },
    { icon: 'chat', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)', value: '340K€', label: 'Budget discuté' },
  ],
  budget: [
    { label: 'R&D / Ingénierie', q4: '85K€', s1: '204K€', variation: '+140%' },
    { label: 'Marketing & Sales', q4: '35K€', s1: '85K€', variation: '+143%' },
    { label: 'Opérations & Infra', q4: '22K€', s1: '51K€', variation: '+132%' },
    { label: 'Total', q4: '142K€', s1: '340K€', variation: '+139%' },
  ],
};

const DETAIL_PARTICIPANTS = [
  { id: 'p1', name: 'Laurent Martin', role: 'CEO', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { id: 'p2', name: 'Marc Antoine', role: 'CTO', initials: 'MA', color: 'linear-gradient(135deg, #3b82f6, #60a5fa)' },
  { id: 'p3', name: 'Sophie Durand', role: 'CFO', initials: 'SD', color: 'linear-gradient(135deg, #22c55e, #4ade80)' },
  { id: 'p4', name: 'Amara Koné', role: 'VP Product', initials: 'AK', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  { id: 'p5', name: 'Pierre Tshimanga', role: 'VP Sales', initials: 'PT', color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
  { id: 'p6', name: 'Diane Kalala', role: 'Head of Design', initials: 'DK', color: 'linear-gradient(135deg, #14b8a6, #2dd4bf)' },
  { id: 'p7', name: 'Jean Nkumu', role: 'Head of Ops', initials: 'JN', color: 'linear-gradient(135deg, #a855f7, #c084fc)' },
  { id: 'p8', name: 'Sarah Mbeki', role: 'Head of HR', initials: 'SM', color: 'linear-gradient(135deg, #ef4444, #f87171)' },
];

const DETAIL_SECTIONS = [
  { id: 'sec-synthese', number: 1, title: 'Synthèse exécutive', content: 'Le comité de direction du 12 mars 2026 a couvert l\'ensemble des résultats T4 2025 et défini la feuille de route stratégique pour le premier semestre 2026. <strong>Les résultats financiers dépassent les objectifs</strong> avec une croissance de 23% du CA et un taux de rétention client de 94%. Le lancement de JULIA v3.0 est confirmé pour le 15 juin 2026, avec un investissement total de 340K€ réparti entre R&D, marketing et recrutement.' },
  { id: 'sec-decisions', number: 2, title: 'Décisions', content: '' },
  { id: 'sec-actions', number: 3, title: 'Actions & Suivi', content: '' },
  { id: 'sec-bilan', number: 4, title: 'Bilan T4 2025', content: 'Le quatrième trimestre 2025 confirme la trajectoire de croissance accélérée de l\'entreprise. <strong>Le chiffre d\'affaires atteint 1.2M€</strong>, en hausse de 23% par rapport au T3. La base clients active est passée de 47 à 61 comptes, principalement grâce à l\'expansion dans le secteur bancaire et télécom en Afrique de l\'Ouest.' },
  { id: 'sec-feuille', number: 5, title: 'Feuille de route S1 2026', content: '' },
  { id: 'sec-budget', number: 6, title: 'Budget & Investissements', content: '' },
  { id: 'sec-kpis', number: 7, title: 'KPIs clés', content: '' },
  { id: 'sec-moments', number: 8, title: 'Moments clés', content: '' },
  { id: 'sec-verbatims', number: 9, title: 'Verbatims', content: '' },
  { id: 'sec-observations', number: 10, title: 'Observations', content: '' },
];

const DETAIL_OBSERVATIONS = [
  { id: 'o1', author: 'Amara Koné', authorInitials: 'AK', authorColor: 'linear-gradient(135deg, #f59e0b, #fbbf24)', time: 'Il y a 2h', tag: 'Suggestion', tagColor: 'blue', text: 'Il serait pertinent d\'ajouter un volet formation pour les équipes partenaires avant le lancement v3.0. Cela faciliterait l\'adoption.' },
  { id: 'o2', author: 'Sophie Durand', authorInitials: 'SD', authorColor: 'linear-gradient(135deg, #22c55e, #4ade80)', time: 'Il y a 3h', tag: 'Attention', tagColor: 'orange', text: 'Le budget marketing a été augmenté de 40% mais les KPIs de conversion n\'ont pas encore été recalibrés. À surveiller lors du prochain point.' },
  { id: 'o3', author: 'Marc Antoine', authorInitials: 'MA', authorColor: 'linear-gradient(135deg, #3b82f6, #60a5fa)', time: 'Il y a 4h', tag: 'Validation', tagColor: 'green', text: 'L\'environnement de staging est prêt. Les premiers tests de charge montrent des performances conformes aux objectifs.' },
  { id: 'o4', author: 'Pierre Tshimanga', authorInitials: 'PT', authorColor: 'linear-gradient(135deg, #ec4899, #f472b6)', time: 'Il y a 5h', tag: 'Question', tagColor: 'purple', text: 'Quelle est la stratégie de pricing pour la v3.0 ? Doit-on prévoir un modèle freemium pour accélérer l\'acquisition ?' },
];

const DETAIL_VALIDATORS = [
  { id: 'v1', name: 'Laurent Martin', role: 'CEO', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)', validated: true },
  { id: 'v2', name: 'Marc Antoine', role: 'CTO', initials: 'MA', color: 'linear-gradient(135deg, #3b82f6, #60a5fa)', validated: true },
  { id: 'v3', name: 'Sophie Durand', role: 'CFO', initials: 'SD', color: 'linear-gradient(135deg, #22c55e, #4ade80)', validated: true },
  { id: 'v4', name: 'Amara Koné', role: 'VP Product', initials: 'AK', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)', validated: true },
  { id: 'v5', name: 'Pierre Tshimanga', role: 'VP Sales', initials: 'PT', color: 'linear-gradient(135deg, #ec4899, #f472b6)', validated: true },
  { id: 'v6', name: 'Diane Kalala', role: 'Head of Design', initials: 'DK', color: 'linear-gradient(135deg, #14b8a6, #2dd4bf)', validated: true },
  { id: 'v7', name: 'Jean Nkumu', role: 'Head of Ops', initials: 'JN', color: 'linear-gradient(135deg, #a855f7, #c084fc)', validated: false },
  { id: 'v8', name: 'Sarah Mbeki', role: 'Head of HR', initials: 'SM', color: 'linear-gradient(135deg, #ef4444, #f87171)', validated: false },
];

// ─── Reports de liste (9 rapports) ─────────────────────

const LIST_REPORTS = [
  {
    id: 'cr1',
    title: 'Comité de direction — Bilan Q1 2026 et perspectives',
    type: 'strategique' as const,
    status: 'generated' as const,
    date: new Date('2026-03-14'),
    duration: 84,
    summary: 'Revue stratégique complète du premier trimestre avec validation des objectifs Q2.',
    isUnread: true,
    isFavorite: true,
    hasAudio: true,
    createdAt: new Date('2026-03-14T10:30:00'),
    updatedAt: new Date('2026-03-14T12:05:00'),
    decisions: [
      { id: 'd1', text: 'Lancer la V2 du produit en avril', owner: 'Manuel Kabongo', status: 'approved' },
      { id: 'd2', text: 'Recruter 2 développeurs senior', owner: 'Pierre Tshimanga', status: 'approved' },
      { id: 'd3', text: 'Revoir la roadmap Q2', owner: 'Alex Kabongo', status: 'pending' },
    ],
    tasks: [
      { id: 't1', text: 'Préparer le pitch deck V2', assignee: 'Alex Kabongo', dueDate: '2026-03-20', status: 'in_progress', priority: 'high' },
      { id: 't2', text: 'Publier les offres d\'emploi', assignee: 'Pierre Tshimanga', dueDate: '2026-03-18', status: 'todo', priority: 'high' },
    ],
    participants: [
      { name: 'Manuel Kabongo', role: 'Directeur', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
      { name: 'Alex Kabongo', role: 'Finance', initials: 'AK', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
      { name: 'Pierre Tshimanga', role: 'Technique', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Sarah Mutombo', role: 'Marketing', initials: 'SM', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Laurent Martin', role: 'Produit', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Jean Ndonga', role: 'Ops', initials: 'JN', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
    ],
  },
  {
    id: 'cr2',
    title: 'Point technique — Migration infrastructure cloud',
    type: 'operationnel' as const,
    status: 'draft' as const,
    date: new Date('2026-03-14'),
    duration: 45,
    isUnread: true,
    createdAt: new Date('2026-03-14T14:00:00'),
    updatedAt: new Date('2026-03-14T14:45:00'),
    decisions: [],
    tasks: [{ id: 't3', text: 'Finaliser migration base de données', assignee: 'Jean Ndonga', dueDate: '2026-03-21', status: 'in_progress', priority: 'high' }],
    participants: [
      { name: 'Jean Ndonga', role: 'DevOps', initials: 'JN', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
      { name: 'Manuel Kabongo', role: 'Directeur', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
      { name: 'Laurent Martin', role: 'Produit', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Pierre Tshimanga', role: 'Tech Lead', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
    ],
  },
  {
    id: 'cr3',
    title: 'Réunion partenaire — Vodacom DRC',
    type: 'partenaire' as const,
    status: 'validated' as const,
    date: new Date('2026-03-12'),
    duration: 70,
    isUnread: true,
    createdAt: new Date('2026-03-12T10:00:00'),
    updatedAt: new Date('2026-03-12T11:10:00'),
    decisions: [{ id: 'd4', text: 'Intégration API Vodacom avant fin mars', owner: 'Sarah Mutombo', status: 'approved' }],
    tasks: [],
    participants: [
      { name: 'Sarah Mutombo', role: 'Partenariats', initials: 'SM', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Alex Kabongo', role: 'Finance', initials: 'AK', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
      { name: 'Manuel Kabongo', role: 'CEO', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
    ],
  },
  {
    id: 'cr4',
    title: 'Daily standup — Équipe produit',
    type: 'quotidien' as const,
    status: 'validated' as const,
    date: new Date('2026-03-11'),
    duration: 15,
    createdAt: new Date('2026-03-11T09:00:00'),
    updatedAt: new Date('2026-03-11T09:15:00'),
    decisions: [],
    tasks: [{ id: 't4', text: 'Corriger le bug de pagination', assignee: 'Pierre Tshimanga', dueDate: '2026-03-11', status: 'done', priority: 'high' }],
    participants: [
      { name: 'Laurent Martin', role: 'Product', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Pierre Tshimanga', role: 'Dev', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Camille Roux', role: 'Design', initials: 'CR', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
    ],
  },
  {
    id: 'cr5',
    title: 'Point hebdomadaire — Suivi projets en cours',
    type: 'hebdo' as const,
    status: 'generated' as const,
    date: new Date('2026-03-10'),
    duration: 52,
    createdAt: new Date('2026-03-10T14:00:00'),
    updatedAt: new Date('2026-03-10T14:52:00'),
    decisions: [{ id: 'd5', text: 'Reporter le sprint review au vendredi', owner: 'Laurent Martin', status: 'approved' }],
    tasks: [],
    participants: [
      { name: 'Manuel Kabongo', role: 'Directeur', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
      { name: 'Laurent Martin', role: 'Produit', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Sophie Durand', role: 'Finance', initials: 'SD', color: 'linear-gradient(135deg, #ec4899, #f43f5e)' },
    ],
  },
  {
    id: 'cr6',
    title: 'Réunion fondateurs — Stratégie expansion 2026',
    type: 'fondateur' as const,
    status: 'validated' as const,
    date: new Date('2026-03-07'),
    duration: 120,
    isFavorite: true,
    hasAudio: true,
    createdAt: new Date('2026-03-07T09:00:00'),
    updatedAt: new Date('2026-03-07T11:00:00'),
    decisions: [
      { id: 'd6', text: 'Expansion vers le marché ouest-africain en Q3', owner: 'Manuel Kabongo', status: 'approved' },
      { id: 'd7', text: 'Ouverture du capital à un fonds stratégique', owner: 'Alex Kabongo', status: 'pending' },
    ],
    tasks: [],
    participants: [
      { name: 'Manuel Kabongo', role: 'CEO', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
      { name: 'Alex Kabongo', role: 'CFO', initials: 'AK', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
    ],
  },
  {
    id: 'cr7',
    title: 'Sprint review — Itération 14',
    type: 'operationnel' as const,
    status: 'validated' as const,
    date: new Date('2026-03-07'),
    duration: 60,
    createdAt: new Date('2026-03-07T15:00:00'),
    updatedAt: new Date('2026-03-07T16:00:00'),
    decisions: [],
    tasks: [],
    participants: [
      { name: 'Pierre Tshimanga', role: 'Tech Lead', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Laurent Martin', role: 'Product', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Camille Roux', role: 'Design', initials: 'CR', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
      { name: 'Jean Ndonga', role: 'Backend', initials: 'JN', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
    ],
  },
  {
    id: 'cr8',
    title: 'Daily standup — Équipe produit',
    type: 'quotidien' as const,
    status: 'validated' as const,
    date: new Date('2026-03-06'),
    duration: 12,
    createdAt: new Date('2026-03-06T09:00:00'),
    updatedAt: new Date('2026-03-06T09:12:00'),
    decisions: [],
    tasks: [],
    participants: [
      { name: 'Laurent Martin', role: 'Product', initials: 'LM', color: 'linear-gradient(135deg, #14b8a6, #06b6d4)' },
      { name: 'Pierre Tshimanga', role: 'Dev', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
    ],
  },
  {
    id: 'cr9',
    title: 'Réunion Orange Money — Intégration API paiement',
    type: 'partenaire' as const,
    status: 'validated' as const,
    date: new Date('2026-03-05'),
    duration: 90,
    hasAudio: true,
    createdAt: new Date('2026-03-05T10:00:00'),
    updatedAt: new Date('2026-03-05T11:30:00'),
    decisions: [{ id: 'd8', text: 'Signature du MOU avant fin mars', owner: 'Manuel Kabongo', status: 'approved' }],
    tasks: [{ id: 't5', text: 'Préparer la documentation technique API', assignee: 'Pierre Tshimanga', dueDate: '2026-03-15', status: 'in_progress', priority: 'high' }],
    participants: [
      { name: 'Manuel Kabongo', role: 'CEO', initials: 'MK', color: 'linear-gradient(135deg, #3b82f6, #6366f1)' },
      { name: 'Sarah Mutombo', role: 'Partenariats', initials: 'SM', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
      { name: 'Pierre Tshimanga', role: 'Tech', initials: 'PT', color: 'linear-gradient(135deg, #a855f7, #ec4899)' },
    ],
  },
];

// ─── Seed function ──────────────────────────────────────

async function main() {
  // 1. Seed users
  console.log('Seeding users...');
  for (const user of SEED_USERS) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: user,
      create: user,
    });
    console.log(`  ✓ ${user.firstName} ${user.lastName} (${user.email})`);
  }
  console.log(`  Seeded ${SEED_USERS.length} users.\n`);

  // 2. Seed detail report (cr-001) with all relations
  console.log('Seeding detail report (cr-001)...');
  await prisma.report.upsert({
    where: { id: DETAIL_REPORT.id },
    update: {
      ...DETAIL_REPORT,
      participants: undefined,
      sections: undefined,
      observations: undefined,
      validators: undefined,
    },
    create: {
      ...DETAIL_REPORT,
      participants: { create: DETAIL_PARTICIPANTS },
      sections: { create: DETAIL_SECTIONS },
      observations: { create: DETAIL_OBSERVATIONS },
      validators: { create: DETAIL_VALIDATORS },
    },
  });
  console.log('  ✓ cr-001 with 8 participants, 10 sections, 4 observations, 8 validators\n');

  // 3. Seed list reports
  console.log('Seeding list reports...');
  for (const report of LIST_REPORTS) {
    const { participants, ...reportData } = report;
    await prisma.report.upsert({
      where: { id: report.id },
      update: reportData,
      create: {
        ...reportData,
        participants: {
          create: participants.map((p) => ({
            name: p.name,
            role: p.role,
            initials: p.initials,
            color: p.color,
          })),
        },
      },
    });
    console.log(`  ✓ ${report.id}: ${report.title.substring(0, 50)}...`);
  }
  console.log(`  Seeded ${LIST_REPORTS.length} list reports.\n`);

  // 4. Seed notifications
  console.log('Seeding notifications...');
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const SEED_NOTIFICATIONS = [
    // Today — unread
    {
      id: 'notif-1',
      type: 'validation' as const,
      title: 'CR validé par Marc Antoine',
      description: 'Le compte rendu "Comité de Direction — Bilan T4" a été validé',
      read: false,
      iconBg: 'var(--green-bg)',
      iconColor: 'var(--green)',
      actionLabel: 'Voir le CR',
      actionHref: '/cr/cr-001',
      userId: 'u1',
      createdAt: new Date(now.getTime() - 5 * 60 * 1000), // 5 min ago
    },
    {
      id: 'notif-2',
      type: 'generation' as const,
      title: 'Nouveau CR généré',
      description: 'Julia IA a terminé la génération du CR "Sprint Review #24" — Score de confiance : 94.8%',
      read: false,
      iconBg: 'var(--accent-glow)',
      iconColor: 'var(--accent-light)',
      actionLabel: 'Consulter',
      actionHref: '/cr/cr-002',
      userId: 'u1',
      createdAt: new Date(now.getTime() - 15 * 60 * 1000), // 15 min ago
    },
    {
      id: 'notif-3',
      type: 'deadline' as const,
      title: 'Échéance proche',
      description: 'Action "Cahier des charges v3.0" — Échéance dans 2 jours',
      read: false,
      iconBg: 'var(--orange-bg)',
      iconColor: 'var(--orange)',
      actionLabel: 'Voir l\'action',
      userId: 'u1',
      createdAt: new Date(now.getTime() - 30 * 60 * 1000), // 30 min ago
    },
    {
      id: 'notif-4',
      type: 'document' as const,
      title: 'Document partagé',
      description: 'Sophie Dubois a partagé "Plan Go-to-Market DE/ES" avec vous',
      read: false,
      iconBg: 'var(--purple-bg)',
      iconColor: 'var(--purple)',
      actionLabel: 'Ouvrir',
      actionHref: '/documents',
      userId: 'u1',
      createdAt: new Date(now.getTime() - 60 * 60 * 1000), // 1h ago
    },
    {
      id: 'notif-5',
      type: 'mention' as const,
      title: 'Vous avez été mentionné',
      description: 'Thomas Petit vous a mentionné dans un commentaire sur "Sprint Review #24"',
      read: false,
      iconBg: 'var(--blue-bg)',
      iconColor: 'var(--blue)',
      actionLabel: 'Voir',
      userId: 'u1',
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2h ago
    },
    // Yesterday — read
    {
      id: 'notif-6',
      type: 'validation' as const,
      title: 'CR validé par Claire Fontaine',
      description: 'Le compte rendu "Point RH Mensuel" a été validé',
      read: true,
      iconBg: 'var(--green-bg)',
      iconColor: 'var(--green)',
      userId: 'u1',
      createdAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 17, 30),
    },
    {
      id: 'notif-7',
      type: 'recording' as const,
      title: 'Enregistrement terminé',
      description: 'Sophie Dubois a enregistré "Point Commercial Hebdo" — 47 min',
      read: true,
      iconBg: 'var(--accent-glow)',
      iconColor: 'var(--accent-light)',
      userId: 'u1',
      createdAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 14, 15),
    },
    {
      id: 'notif-8',
      type: 'invitation' as const,
      title: 'Nouvelle invitation',
      description: 'paul.mercier@ext.io a été invité à rejoindre l\'équipe',
      read: true,
      iconBg: 'var(--blue-bg)',
      iconColor: 'var(--blue)',
      userId: 'u1',
      createdAt: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 10, 0),
    },
  ];

  // Delete existing notifications before re-seeding
  await prisma.notification.deleteMany({ where: { userId: 'u1' } });

  for (const notif of SEED_NOTIFICATIONS) {
    await prisma.notification.create({ data: notif });
    console.log(`  ✓ ${notif.id}: ${notif.title.substring(0, 50)}`);
  }
  console.log(`  Seeded ${SEED_NOTIFICATIONS.length} notifications.\n`);

  // 5. Seed folders + documents
  console.log('Seeding folders & documents...');

  const SEED_FOLDERS = [
    { id: 'folder-1', name: 'CODIR', iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
    { id: 'folder-2', name: 'Sprints', iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
    { id: 'folder-3', name: 'Clients', iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
    { id: 'folder-4', name: 'Templates', iconBg: 'var(--orange-bg)', iconColor: 'var(--orange)' },
  ];

  for (const folder of SEED_FOLDERS) {
    await prisma.folder.upsert({
      where: { id: folder.id },
      update: folder,
      create: folder,
    });
  }
  console.log(`  ✓ ${SEED_FOLDERS.length} folders`);

  const SEED_DOCUMENTS = [
    {
      id: 'doc-1',
      name: 'Bilan T4 2025 — Export CR',
      ext: 'PDF',
      extLabel: 'Généré par Julia',
      size: '2.4 MB',
      author: 'Julia IA',
      authorInitials: 'JA',
      authorColor: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      tagColor: 'var(--red)',
      tagBg: 'var(--red-bg)',
      iconBg: 'var(--red-bg)',
      iconColor: 'var(--red)',
      folderId: 'folder-1',
      createdAt: new Date('2026-03-15T09:00:00'),
      updatedAt: new Date('2026-03-15T09:00:00'),
    },
    {
      id: 'doc-2',
      name: 'Plan Go-to-Market DE/ES',
      ext: 'DOCX',
      extLabel: 'Brouillon',
      size: '1.1 MB',
      author: 'Sophie Dubois',
      authorInitials: 'SD',
      authorColor: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
      tagColor: 'var(--blue)',
      tagBg: 'var(--blue-bg)',
      iconBg: 'var(--blue-bg)',
      iconColor: 'var(--blue)',
      folderId: 'folder-3',
      createdAt: new Date('2026-03-14T14:00:00'),
      updatedAt: new Date('2026-03-14T14:00:00'),
    },
    {
      id: 'doc-3',
      name: 'Cahier des charges JULIA v3.0',
      ext: 'DOCX',
      extLabel: 'En cours',
      size: '3.8 MB',
      author: 'Marc Antoine',
      authorInitials: 'MA',
      authorColor: 'linear-gradient(135deg, #22c55e, #14b8a6)',
      tagColor: 'var(--blue)',
      tagBg: 'var(--blue-bg)',
      iconBg: 'var(--green-bg)',
      iconColor: 'var(--green)',
      folderId: 'folder-2',
      createdAt: new Date('2026-03-14T10:00:00'),
      updatedAt: new Date('2026-03-14T10:00:00'),
    },
    {
      id: 'doc-4',
      name: 'Fiches de poste — 15 recrutements',
      ext: 'PDF',
      extLabel: 'Final',
      size: '890 KB',
      author: 'Claire Fontaine',
      authorInitials: 'CF',
      authorColor: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      tagColor: 'var(--red)',
      tagBg: 'var(--red-bg)',
      iconBg: 'var(--purple-bg)',
      iconColor: 'var(--purple)',
      folderId: null,
      createdAt: new Date('2026-03-10T11:00:00'),
      updatedAt: new Date('2026-03-10T11:00:00'),
    },
    {
      id: 'doc-5',
      name: 'Budget S1 2026 — Ventilation',
      ext: 'XLSX',
      extLabel: 'Brouillon',
      size: '520 KB',
      author: 'Nicolas Blanc',
      authorInitials: 'NB',
      authorColor: 'linear-gradient(135deg, #f59e0b, #f97316)',
      tagColor: 'var(--green)',
      tagBg: 'var(--green-bg)',
      iconBg: 'var(--orange-bg)',
      iconColor: 'var(--orange)',
      folderId: null,
      createdAt: new Date('2026-03-09T16:00:00'),
      updatedAt: new Date('2026-03-09T16:00:00'),
    },
    {
      id: 'doc-6',
      name: 'Contrat Deepgram — Draft v2',
      ext: 'PDF',
      extLabel: 'En review',
      size: '1.6 MB',
      author: 'Julie Renard',
      authorInitials: 'JR',
      authorColor: 'linear-gradient(135deg, #14b8a6, #22c55e)',
      tagColor: 'var(--red)',
      tagBg: 'var(--red-bg)',
      iconBg: 'var(--teal-bg)',
      iconColor: 'var(--teal)',
      folderId: 'folder-3',
      createdAt: new Date('2026-03-08T09:30:00'),
      updatedAt: new Date('2026-03-08T09:30:00'),
    },
  ];

  for (const doc of SEED_DOCUMENTS) {
    const { folderId, ...docData } = doc;
    await prisma.document.upsert({
      where: { id: doc.id },
      update: { ...docData, ...(folderId ? { folder: { connect: { id: folderId } } } : {}) },
      create: { ...docData, ...(folderId ? { folder: { connect: { id: folderId } } } : {}) },
    });
  }
  console.log(`  ✓ ${SEED_DOCUMENTS.length} documents`);
  console.log('  Done folders & documents.\n');

  // 6. Seed recordings
  console.log('Seeding recordings...');

  const SEED_RECORDINGS = [
    {
      id: 'rec-001',
      title: 'Comité de Direction — Bilan T4 2025',
      meetingType: 'strategique',
      date: new Date('2026-03-12'),
      time: '09:00',
      location: 'Salle de conférence principale',
      objective: 'Bilan du quatrième trimestre 2025 et définition de la feuille de route pour le S1 2026.',
      template: 'Comité de Direction',
      language: 'fr',
      options: {
        transcription: true,
        diarization: true,
        decisionDetection: true,
        markers: true,
        confidential: false,
        video: true,
      },
      participants: [
        { name: 'Laurent Martin', role: 'CEO', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
        { name: 'Sophie Dubois', role: 'Dir. Commerciale', initials: 'SD', color: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
        { name: 'Marc Antoine', role: 'CTO', initials: 'MA', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
        { name: 'Claire Fontaine', role: 'DRH', initials: 'CF', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
      ],
      duration: 8040,
      fileUrl: '/audio/placeholder.webm',
      fileSize: '45.2 MB',
      status: 'completed' as const,
      // Transcript complet du CODIR
      transcript: {
        speakers: [
          { id: 'speaker_0', name: 'Laurent Martin', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
          { id: 'speaker_1', name: 'Sophie Dubois', initials: 'SD', color: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
          { id: 'speaker_2', name: 'Marc Antoine', initials: 'MA', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
          { id: 'speaker_3', name: 'Claire Fontaine', initials: 'CF', color: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
        ],
        utterances: [
          { id: 'utt-001', speakerId: 'speaker_0', text: "Bonjour à tous, merci d'être présents pour ce comité de direction. L'ordre du jour est chargé aujourd'hui : nous allons faire le bilan complet du T4 2025 et définir ensemble la feuille de route pour le premier semestre 2026.", start: 12.4, end: 28.7, confidence: 0.97 },
          { id: 'utt-002', speakerId: 'speaker_0', text: "Je propose qu'on commence par les résultats financiers. Sophie, tu veux bien nous présenter les chiffres clés du trimestre ?", start: 30.1, end: 38.2, confidence: 0.96 },
          { id: 'utt-003', speakerId: 'speaker_1', text: "Bien sûr Laurent. Les résultats du T4 sont très encourageants. Le chiffre d'affaires atteint 1,2 million d'euros, soit une progression de 23% par rapport au T3. Le taux de rétention client s'établit à 94%, ce qui est remarquable pour notre secteur.", start: 40.5, end: 62.3, confidence: 0.98 },
          { id: 'utt-004', speakerId: 'speaker_1', text: "Le MRR a progressé de 19% pour atteindre 2 047 euros. Ce qui est particulièrement positif, c'est que le coût d'acquisition client a baissé de 35% grâce à l'effet réseau et au bouche-à-oreille.", start: 63.8, end: 82.1, confidence: 0.95 },
          { id: 'utt-005', speakerId: 'speaker_0', text: "Excellent. Ces chiffres confirment qu'on a trouvé notre product-market fit. Le pipeline commercial n'a jamais été aussi solide. Marc, côté technique, où en sommes-nous sur la migration ?", start: 84.0, end: 98.5, confidence: 0.97 },
          { id: 'utt-006', speakerId: 'speaker_2', text: "La migration vers l'architecture microservices avance bien. On a déjà décomposé les modules Auth et Transcription. Le module CR Engine sera migré d'ici fin mars. L'infrastructure peut déjà supporter 10 fois le volume actuel.", start: 100.2, end: 120.8, confidence: 0.96 },
          { id: 'utt-007', speakerId: 'speaker_2', text: "Pour la v3.0, on a calé la beta privée au 1er mai avec 10 clients early-adopters, et le lancement officiel au 15 juin. L'équipe technique est confiante sur le planning.", start: 122.4, end: 138.6, confidence: 0.94 },
          { id: 'utt-008', speakerId: 'speaker_3', text: "Concernant le recrutement pour accompagner cette montée en charge, j'ai identifié 5 postes prioritaires : 2 développeurs backend, 2 ingénieurs ML et 1 DevOps. Les fiches de poste sont prêtes.", start: 141.0, end: 158.3, confidence: 0.97 },
          { id: 'utt-009', speakerId: 'speaker_0', text: "Très bien Claire. Est-ce qu'on peut ouvrir ces postes dès cette semaine ? Le calendrier est serré si on veut que les recrues soient opérationnelles pour le lancement.", start: 160.2, end: 172.5, confidence: 0.96 },
          { id: 'utt-010', speakerId: 'speaker_3', text: "Oui, on peut publier les offres dès lundi. J'ai déjà pré-sélectionné une dizaine de profils via notre réseau. Les premiers entretiens peuvent commencer la semaine prochaine.", start: 174.8, end: 189.2, confidence: 0.95 },
          { id: 'utt-011', speakerId: 'speaker_1', text: "Sur le volet commercial, je voudrais proposer une augmentation de 40% du budget marketing pour le Q2. C'est nécessaire pour accompagner le lancement de la v3.0 avec une campagne multi-canal.", start: 192.0, end: 210.4, confidence: 0.97 },
          { id: 'utt-012', speakerId: 'speaker_0', text: "40% d'augmentation, ça nous amène à combien en valeur absolue ?", start: 212.1, end: 217.3, confidence: 0.98 },
          { id: 'utt-013', speakerId: 'speaker_1', text: "On passerait de 60K à 85K pour le trimestre. C'est un investissement important mais les retours attendus sont significatifs, notamment avec le partenariat Orange Money qui ouvre un marché de 30 millions d'utilisateurs potentiels.", start: 218.8, end: 240.2, confidence: 0.96 },
          { id: 'utt-014', speakerId: 'speaker_2', text: "D'un point de vue technique, l'intégration Orange Money est réalisable. On a déjà l'API spec et notre architecture est prête pour ce type de partenariat.", start: 242.5, end: 256.1, confidence: 0.95 },
          { id: 'utt-015', speakerId: 'speaker_0', text: "Parfait. Je propose qu'on vote sur les décisions clés. Premièrement, le lancement v3.0 fixé au 15 juin avec beta privée dès le 1er mai. Qui est pour ?", start: 258.0, end: 272.4, confidence: 0.97 },
          { id: 'utt-016', speakerId: 'speaker_1', text: "Pour.", start: 273.8, end: 274.5, confidence: 0.99 },
          { id: 'utt-017', speakerId: 'speaker_2', text: "Pour. L'équipe est alignée sur ce calendrier.", start: 275.2, end: 278.4, confidence: 0.98 },
          { id: 'utt-018', speakerId: 'speaker_3', text: "Pour. Côté RH, on sera prêts à accompagner.", start: 279.1, end: 282.8, confidence: 0.97 },
          { id: 'utt-019', speakerId: 'speaker_0', text: "Unanimité. Deuxième décision : ouverture des 5 postes techniques avant fin mars. Même vote ?", start: 284.0, end: 292.6, confidence: 0.96 },
          { id: 'utt-020', speakerId: 'speaker_2', text: "Absolument pour. C'est critique pour le delivery.", start: 294.0, end: 297.8, confidence: 0.97 },
          { id: 'utt-021', speakerId: 'speaker_0', text: "Validé à l'unanimité également. Dernier point, le budget total S1 2026 à 340K euros, réparti R&D 60%, Marketing 25%, Ops 15%. Sophie, tu valides cette répartition ?", start: 300.0, end: 318.5, confidence: 0.96 },
          { id: 'utt-022', speakerId: 'speaker_1', text: "Oui, c'est cohérent avec nos projections. Les marges s'améliorent structurellement, on a la capacité financière pour cet investissement.", start: 320.2, end: 332.8, confidence: 0.95 },
          { id: 'utt-023', speakerId: 'speaker_0', text: "Parfait, je considère le budget validé. Merci à tous pour ce CODIR très productif. On se retrouve le mois prochain pour le suivi. Bonne journée.", start: 335.0, end: 348.7, confidence: 0.98 },
        ],
        language: 'fr',
        duration: 8040,
        wordCount: 587,
        confidence: 0.964,
        processedAt: '2026-03-12T11:14:00.000Z',
      },
      wordCount: 587,
      confidence: 0.964,
      processedAt: new Date('2026-03-12T11:14:00'),
      reportId: 'cr-001',
      createdBy: 'u1',
      createdAt: new Date('2026-03-12T09:00:00'),
      updatedAt: new Date('2026-03-12T11:14:00'),
    },
    {
      id: 'rec-002',
      title: 'Sprint Review — Itération 15',
      meetingType: 'operationnel',
      date: new Date('2026-03-15'),
      time: '14:00',
      location: 'Salle Agile',
      objective: 'Démo des fonctionnalités développées durant l\'itération 15.',
      template: 'Sprint Review',
      language: 'fr',
      options: {
        transcription: true,
        diarization: true,
        decisionDetection: true,
        markers: true,
        confidential: false,
        video: false,
      },
      participants: [
        { name: 'Laurent Martin', role: 'Product', initials: 'LM', color: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
        { name: 'Marc Antoine', role: 'CTO', initials: 'MA', color: 'linear-gradient(135deg, #22c55e, #14b8a6)' },
        { name: 'Nicolas Blanc', role: 'DAF', initials: 'NB', color: 'linear-gradient(135deg, #f59e0b, #f97316)' },
      ],
      status: 'draft' as const,
      createdBy: 'u1',
      createdAt: new Date('2026-03-15T13:45:00'),
      updatedAt: new Date('2026-03-15T13:45:00'),
    },
  ];

  for (const rec of SEED_RECORDINGS) {
    await prisma.recording.upsert({
      where: { id: rec.id },
      update: rec,
      create: rec,
    });
    console.log(`  ✓ ${rec.id}: ${rec.title.substring(0, 50)}`);
  }
  console.log(`  Seeded ${SEED_RECORDINGS.length} recordings.\n`);

  console.log('Done! Total: 5 users + 10 reports + 8 notifications + 4 folders + 6 documents + 2 recordings.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
