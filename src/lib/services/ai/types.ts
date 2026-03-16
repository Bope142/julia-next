/**
 * Types pour la réponse structurée de l'IA lors de la génération du CR.
 * Ce type intermédiaire est transformé en données Prisma par le pipeline.
 */

/** Section du compte rendu */
export interface AiSection {
  number: number;
  title: string;
  content: string; // Peut contenir du HTML (<strong>, <em>)
}

/** Décision identifiée dans la réunion */
export interface AiDecision {
  label: string; // "Décision #1 — Thème"
  text: string;
  owner: string; // "Initiales — Nom Complet"
  ownerInitials: string;
  vote: string; // "Unanimité", "Majorité (X/Y)"
  status: 'pending' | 'approved' | 'rejected';
}

/** Action / tâche assignée */
export interface AiTask {
  text: string;
  assignee: string; // "Nom — Rôle"
  dueDate: string; // Date relative ("20 mars") ou ISO
  priority: 'low' | 'medium' | 'high';
}

/** Citation marquante */
export interface AiQuote {
  text: string;
  author: string; // "Nom — Rôle"
  authorInitials: string;
  time: string; // "HH:MM"
}

/** KPI mentionné */
export interface AiKpi {
  label: string;
  value: string;
  trend?: string;
  trendDirection?: 'up' | 'down';
}

/** Point de timeline */
export interface AiTimelineItem {
  time: string;
  title: string;
  description?: string;
}

/** Ligne de budget */
export interface AiBudgetRow {
  label: string;
  q4: string;
  s1: string;
  variation: string;
}

/** Observation / remarque de l'IA */
export interface AiObservation {
  author: string;
  authorInitials: string;
  tag: 'Suggestion' | 'Attention' | 'Validation' | 'Question';
  text: string;
}

/** Réponse brute de l'IA — convertie en données Prisma par buildReportData() */
export interface AiCrResponse {
  title: string;
  summary: string;
  sections: AiSection[];
  decisions: AiDecision[];
  tasks: AiTask[];
  quotes: AiQuote[];
  kpis: AiKpi[];
  timeline: AiTimelineItem[];
  budget: AiBudgetRow[];
  observations: AiObservation[];
}
