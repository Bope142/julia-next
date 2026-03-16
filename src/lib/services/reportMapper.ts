import type {
  Cr,
  CrDetail,
  CrParticipant,
  CrDecision,
  CrTask,
  CrQuote,
  CrKpi,
  CrTimelineItem,
  CrSummaryCard,
  CrSection,
  CrObservation,
  CrValidator,
  BudgetRow,
  CrType,
  CrStatus,
} from '@/lib/types';

/**
 * Map a Prisma Report (with participants) to the frontend Cr list type.
 */
export function mapReportToList(report: {
  id: string;
  title: string;
  type: string;
  status: string;
  date: Date;
  duration: number;
  summary: string | null;
  hasAudio: boolean;
  isFavorite: boolean;
  isUnread: boolean;
  decisions: unknown;
  tasks: unknown;
  createdAt: Date;
  updatedAt: Date;
  participants: Array<{
    id: string;
    name: string;
    role: string;
    initials: string;
    color: string;
  }>;
}): Cr {
  return {
    id: report.id,
    title: report.title,
    type: report.type as CrType,
    status: report.status as CrStatus,
    date: report.date.toISOString().split('T')[0],
    duration: report.duration,
    participants: report.participants.map(mapParticipant),
    decisions: (report.decisions as CrDecision[]) || [],
    tasks: (report.tasks as CrTask[]) || [],
    summary: report.summary ?? undefined,
    isUnread: report.isUnread,
    isFavorite: report.isFavorite,
    hasAudio: report.hasAudio,
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  };
}

/**
 * Map a Prisma Report (with all relations) to the frontend CrDetail type.
 */
export function mapReportToDetail(report: {
  id: string;
  title: string;
  type: string;
  status: string;
  date: Date;
  validatedDate: string | null;
  duration: number;
  hasAudio: boolean;
  isFavorite: boolean;
  wordCount: number;
  aiConfidence: number;
  sectionCount: number;
  decisions: unknown;
  tasks: unknown;
  quotes: unknown;
  kpis: unknown;
  timeline: unknown;
  summaryCards: unknown;
  budget: unknown;
  createdAt: Date;
  updatedAt: Date;
  participants: Array<{
    id: string;
    name: string;
    role: string;
    initials: string;
    color: string;
  }>;
  sections: Array<{
    id: string;
    number: number;
    title: string;
    content: string;
  }>;
  observations: Array<{
    id: string;
    author: string;
    authorInitials: string;
    authorColor: string;
    time: string;
    tag: string;
    tagColor: string;
    text: string;
  }>;
  validators: Array<{
    id: string;
    name: string;
    role: string;
    initials: string;
    color: string;
    validated: boolean;
  }>;
}): CrDetail {
  return {
    id: report.id,
    title: report.title,
    type: report.type as CrType,
    status: report.status as CrStatus,
    date: report.date.toISOString().split('T')[0],
    validatedDate: report.validatedDate ?? undefined,
    duration: report.duration,
    hasAudio: report.hasAudio,
    isFavorite: report.isFavorite,
    wordCount: report.wordCount,
    aiConfidence: report.aiConfidence,
    sectionCount: report.sectionCount,
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
    participants: report.participants.map(mapParticipant),
    decisions: (report.decisions as CrDecision[]) || [],
    tasks: (report.tasks as CrTask[]) || [],
    quotes: (report.quotes as CrQuote[]) || [],
    kpis: (report.kpis as CrKpi[]) || [],
    timeline: (report.timeline as CrTimelineItem[]) || [],
    summaryCards: (report.summaryCards as CrSummaryCard[]) || [],
    budget: (report.budget as BudgetRow[]) || [],
    sections: report.sections
      .sort((a, b) => a.number - b.number)
      .map(mapSection),
    observations: report.observations.map(mapObservation),
    validators: report.validators.map(mapValidator),
  };
}

function mapParticipant(p: {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
}): CrParticipant {
  return {
    id: p.id,
    name: p.name,
    role: p.role,
    initials: p.initials,
    color: p.color,
  };
}

function mapSection(s: {
  id: string;
  number: number;
  title: string;
  content: string;
}): CrSection {
  return {
    id: s.id,
    number: s.number,
    title: s.title,
    content: s.content,
  };
}

function mapObservation(o: {
  id: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  time: string;
  tag: string;
  tagColor: string;
  text: string;
}): CrObservation {
  return {
    id: o.id,
    author: o.author,
    authorInitials: o.authorInitials,
    authorColor: o.authorColor,
    time: o.time,
    tag: o.tag,
    tagColor: o.tagColor,
    text: o.text,
  };
}

function mapValidator(v: {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  validated: boolean;
}): CrValidator {
  return {
    name: v.name,
    role: v.role,
    initials: v.initials,
    color: v.color,
    validated: v.validated,
  };
}
