import type { AiCrResponse } from './ai/types';

// ─── Color constants ──────────────────────────────────────

const BORDER_COLORS = ['var(--accent)', 'var(--green)', 'var(--purple)', 'var(--orange)', 'var(--blue)', 'var(--pink)'];
const ASSIGNEE_COLORS = ['var(--blue)', 'var(--red)', 'var(--orange)', 'var(--pink)', 'var(--teal)', 'var(--green)', 'var(--purple)'];
const TAG_COLORS: Record<string, string> = {
  Suggestion: 'blue',
  Attention: 'orange',
  Validation: 'green',
  Question: 'purple',
};
const TIMELINE_DOT_COLORS = ['var(--accent)', 'var(--green)', 'var(--orange)', 'var(--accent)'];

// ─── Participant parsers ──────────────────────────────────

export function parseParticipantsFromJson(
  raw: unknown,
): Array<{ name: string; initials: string; color: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof p.name === 'string' &&
        typeof p.initials === 'string',
    )
    .map((p) => ({
      name: p.name as string,
      initials: p.initials as string,
      color: (p.color as string) || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    }));
}

export function parseParticipantsWithRoles(
  raw: unknown,
): Array<{ name: string; role: string; initials: string; color: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof p.name === 'string' &&
        typeof p.initials === 'string',
    )
    .map((p) => ({
      name: p.name as string,
      role: (p.role as string) || 'Membre',
      initials: p.initials as string,
      color: (p.color as string) || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    }));
}

/**
 * Maps recording meetingType to Prisma ReportType enum.
 */
export function mapMeetingTypeToReportType(
  meetingType: string,
): 'strategique' | 'quotidien' | 'hebdo' | 'operationnel' | 'partenaire' | 'fondateur' {
  const validTypes = ['strategique', 'quotidien', 'hebdo', 'operationnel', 'partenaire', 'fondateur'] as const;
  if (validTypes.includes(meetingType as typeof validTypes[number])) {
    return meetingType as typeof validTypes[number];
  }
  return 'operationnel';
}

// ─── Main builder ─────────────────────────────────────────

/**
 * Transforms AI response + metadata into Prisma ReportCreateInput.
 * Used by both audio and document processing pipelines.
 */
export function buildReportData(
  aiResponse: AiCrResponse,
  metadata: {
    title: string;
    meetingType: string;
    date: Date;
    duration: number | null; // seconds for audio, null for documents
    language: string;
    hasAudio: boolean;
  },
  contentStats: {
    wordCount: number;
    confidence: number; // 0-1
    duration: number; // seconds, fallback for duration calculation
  },
  participants: Array<{ name: string; role: string; initials: string; color: string }>,
  userId: string,
) {
  const durationMinutes = metadata.duration
    ? Math.round(metadata.duration / 60)
    : contentStats.duration > 0
      ? Math.round(contentStats.duration / 60)
      : Math.round(contentStats.wordCount / 200); // ~200 wpm reading time fallback

  // Calculate wordCount from section content + decisions + content stats
  const sectionWords = aiResponse.sections
    .map((s) => s.content.replace(/<[^>]*>/g, ''))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  const decisionWords = aiResponse.decisions.map((d) => d.text).join(' ').split(/\s+/).filter(Boolean).length;
  const wordCount = Math.max(sectionWords + decisionWords + contentStats.wordCount, contentStats.wordCount);

  // AI confidence: scaled to 0-100
  const aiConfidence = Math.round(contentStats.confidence * 100);

  // Build summary cards
  const durationDisplay = durationMinutes >= 60
    ? `${Math.floor(durationMinutes / 60)}h${durationMinutes % 60 > 0 ? String(durationMinutes % 60).padStart(2, '0') : ''}`
    : metadata.hasAudio
      ? `${durationMinutes} min`
      : `~${durationMinutes} min lecture`;

  const summaryCards = [
    {
      icon: metadata.hasAudio ? 'clock' : 'document',
      iconBg: 'var(--blue-bg)',
      iconColor: 'var(--blue)',
      value: durationDisplay,
      label: metadata.hasAudio ? 'Durée totale' : 'Temps de lecture',
    },
    {
      icon: 'check',
      iconBg: 'var(--green-bg)',
      iconColor: 'var(--green)',
      value: String(aiResponse.decisions.length),
      label: 'Décisions prises',
    },
    {
      icon: 'task',
      iconBg: 'var(--orange-bg)',
      iconColor: 'var(--orange)',
      value: String(aiResponse.tasks.length),
      label: 'Actions assignées',
    },
    {
      icon: 'chat',
      iconBg: 'var(--purple-bg)',
      iconColor: 'var(--purple)',
      value: String(participants.length),
      label: 'Participants',
    },
  ];

  // Map decisions with IDs
  const decisions = aiResponse.decisions.map((d, i) => ({
    id: `d${i + 1}`,
    label: d.label,
    text: d.text,
    owner: d.owner,
    ownerInitials: d.ownerInitials,
    vote: d.vote,
    status: d.status,
  }));

  // Map tasks with IDs and colors
  const tasks = aiResponse.tasks.map((t, i) => ({
    id: `t${i + 1}`,
    text: t.text,
    assignee: t.assignee,
    assigneeColor: ASSIGNEE_COLORS[i % ASSIGNEE_COLORS.length],
    dueDate: t.dueDate,
    status: 'todo' as const,
    priority: t.priority,
  }));

  // Map quotes with IDs, colors, and author colors
  const quotes = aiResponse.quotes.map((q, i) => {
    const participant = participants.find(
      (p) => q.authorInitials === p.initials || q.author.includes(p.name),
    );
    return {
      id: `q${i + 1}`,
      text: q.text,
      author: q.author,
      authorInitials: q.authorInitials,
      authorColor: participant?.color || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      time: q.time,
      borderColor: BORDER_COLORS[i % BORDER_COLORS.length],
    };
  });

  // Map KPIs
  const kpis = aiResponse.kpis.map((k) => ({
    label: k.label,
    value: k.value,
    trend: k.trend,
    trendDirection: k.trendDirection,
  }));

  // Map timeline with dot colors
  const timeline = aiResponse.timeline.map((t, i) => ({
    time: t.time,
    title: t.title,
    description: t.description,
    dotColor: TIMELINE_DOT_COLORS[i % TIMELINE_DOT_COLORS.length],
  }));

  // Budget
  const budget = aiResponse.budget;

  // Map meeting type to report type
  const reportType = mapMeetingTypeToReportType(metadata.meetingType);

  return {
    title: aiResponse.title || metadata.title,
    type: reportType,
    status: 'generated' as const,
    date: metadata.date,
    duration: durationMinutes,
    summary: aiResponse.summary,
    hasAudio: metadata.hasAudio,
    isFavorite: false,
    isUnread: true,
    wordCount,
    aiConfidence,
    sectionCount: aiResponse.sections.length,
    decisions: JSON.parse(JSON.stringify(decisions)),
    tasks: JSON.parse(JSON.stringify(tasks)),
    quotes: JSON.parse(JSON.stringify(quotes)),
    kpis: JSON.parse(JSON.stringify(kpis)),
    timeline: JSON.parse(JSON.stringify(timeline)),
    summaryCards: JSON.parse(JSON.stringify(summaryCards)),
    budget: JSON.parse(JSON.stringify(budget)),
    createdBy: userId,
    participants: {
      create: participants.map((p) => ({
        name: p.name,
        role: p.role,
        initials: p.initials,
        color: p.color,
      })),
    },
    sections: {
      create: aiResponse.sections.map((s) => ({
        number: s.number,
        title: s.title,
        content: s.content,
      })),
    },
    observations: {
      create: aiResponse.observations.map((o) => {
        const participant = participants.find(
          (p) => o.authorInitials === p.initials || o.author.includes(p.name),
        );
        return {
          author: o.author,
          authorInitials: o.authorInitials,
          authorColor: participant?.color || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          time: 'À l\'instant',
          tag: o.tag,
          tagColor: TAG_COLORS[o.tag] || 'blue',
          text: o.text,
        };
      }),
    },
    validators: {
      create: participants.map((p) => ({
        name: p.name,
        role: p.role,
        initials: p.initials,
        color: p.color,
        validated: false,
      })),
    },
  };
}
