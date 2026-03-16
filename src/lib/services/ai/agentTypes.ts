// ─── Agent Chat Types ─────────────────────────────────────

/** Requête envoyée au service agent */
export interface AgentChatRequest {
  message: string;
  context: {
    type: 'GLOBAL' | 'REPORT';
    reportId?: string;
  };
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
}

/** Réponse du service agent */
export interface AgentChatResponse {
  content: string;
  cards?: Array<{
    title: string;
    color: string;
    borderColor?: string;
    items: string[];
  }>;
  suggestions?: string[];
}

/** Contexte sérialisé d'un report pour le prompt Claude */
export interface AgentReportContext {
  title: string;
  type: string;
  date: string;
  duration: number;
  summary: string;
  participants: Array<{ name: string; role: string }>;
  sections: Array<{ title: string; content: string }>;
  decisions: Array<{ label: string; text: string; owner: string; status: string }>;
  tasks: Array<{ text: string; assignee: string; dueDate: string; priority: string; status: string }>;
  quotes: Array<{ text: string; author: string; time: string }>;
  kpis: Array<{ label: string; value: string; trend?: string }>;
  timeline: Array<{ time: string; title: string; description?: string }>;
  observations: Array<{ author: string; tag: string; text: string }>;
  transcript?: string;
}
