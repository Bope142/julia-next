export type CrType = 'strategique' | 'quotidien' | 'hebdo' | 'operationnel' | 'partenaire' | 'fondateur';

export type CrStatus = 'draft' | 'generated' | 'validated' | 'archived';

export interface CrParticipant {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}

export interface CrDecision {
  id: string;
  label?: string;
  text: string;
  owner: string;
  ownerInitials?: string;
  vote?: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface CrTask {
  id: string;
  text: string;
  assignee: string;
  assigneeColor?: string;
  dueDate: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
}

export interface CrQuote {
  id: string;
  text: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  time: string;
  borderColor: string;
}

export interface CrKpi {
  label: string;
  value: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
  valueColor?: string;
}

export interface CrTimelineItem {
  time: string;
  title: string;
  description?: string;
  dotColor: string;
}

export interface CrObservation {
  id: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  time: string;
  tag: string;
  tagColor: string;
  text: string;
}

export interface CrSection {
  id: string;
  number: number;
  title: string;
  content: string;
}

export interface CrSummaryCard {
  icon: string;
  iconBg: string;
  iconColor: string;
  value: string;
  label: string;
}

export interface CrValidator {
  name: string;
  role: string;
  initials: string;
  color: string;
  validated: boolean;
}

export interface BudgetRow {
  label: string;
  q4: string;
  s1: string;
  variation: string;
}

export interface CrDetail {
  id: string;
  title: string;
  type: CrType;
  status: CrStatus;
  date: string;
  validatedDate?: string;
  duration: number;
  participants: CrParticipant[];
  decisions: CrDecision[];
  tasks: CrTask[];
  quotes: CrQuote[];
  kpis: CrKpi[];
  timeline: CrTimelineItem[];
  observations: CrObservation[];
  sections: CrSection[];
  summaryCards: CrSummaryCard[];
  validators: CrValidator[];
  budget: BudgetRow[];
  momentsCles?: CrTimelineItem[];
  hasAudio: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
  wordCount: number;
  aiConfidence: number;
  sectionCount: number;
}

// Basic Cr type for list views
export interface Cr {
  id: string;
  title: string;
  type: CrType;
  status: CrStatus;
  date: string;
  duration: number;
  participants: CrParticipant[];
  decisions: CrDecision[];
  tasks: CrTask[];
  summary?: string;
  isUnread?: boolean;
  isFavorite?: boolean;
  hasAudio?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const CR_TYPE_LABELS: Record<CrType, string> = {
  strategique: 'Stratégique',
  quotidien: 'Quotidien',
  hebdo: 'Hebdo',
  operationnel: 'Opérationnel',
  partenaire: 'Partenaire',
  fondateur: 'Fondateur',
};

export const CR_TYPE_COLORS: Record<CrType, { bg: string; text: string; border?: string }> = {
  strategique: { bg: 'var(--purple-bg)', text: 'var(--purple)', border: 'rgba(168,85,247,0.2)' },
  quotidien: { bg: 'var(--blue-bg)', text: 'var(--blue)', border: 'rgba(59,130,246,0.2)' },
  hebdo: { bg: 'var(--teal-bg)', text: 'var(--teal)', border: 'rgba(20,184,166,0.2)' },
  operationnel: { bg: 'var(--orange-bg)', text: 'var(--orange)', border: 'rgba(245,158,11,0.2)' },
  partenaire: { bg: 'var(--green-bg)', text: 'var(--green)', border: 'rgba(34,197,94,0.2)' },
  fondateur: { bg: 'var(--pink-bg)', text: 'var(--pink)', border: 'rgba(236,72,153,0.2)' },
};

export const CR_STATUS_LABELS: Record<CrStatus, string> = {
  draft: 'Brouillon',
  generated: 'Publié',
  validated: 'Validé',
  archived: 'Archivé',
};
