import type { CrDetail } from '@/lib/types/cr';
import type { TranscriptResult } from '@/lib/types/transcript';
import type { AgentReportContext } from './agentTypes';

/**
 * Construit un AgentReportContext sérialisable à partir d'un CrDetail
 * et optionnellement d'un TranscriptResult.
 */
export function buildReportContext(
  report: CrDetail,
  transcript?: TranscriptResult,
): AgentReportContext {
  return {
    title: report.title,
    type: report.type,
    date: report.date,
    duration: report.duration,
    summary: report.sections.find((s) => s.number === 1)?.content
      ? stripHtml(report.sections.find((s) => s.number === 1)!.content)
      : '',
    participants: report.participants.map((p) => ({
      name: p.name,
      role: p.role,
    })),
    sections: report.sections.map((s) => ({
      title: s.title,
      content: stripHtml(s.content),
    })),
    decisions: report.decisions.map((d) => ({
      label: d.label || '',
      text: d.text,
      owner: d.owner,
      status: d.status,
    })),
    tasks: report.tasks.map((t) => ({
      text: t.text,
      assignee: t.assignee,
      dueDate: t.dueDate,
      priority: t.priority,
      status: t.status,
    })),
    quotes: report.quotes.map((q) => ({
      text: q.text,
      author: q.author,
      time: q.time,
    })),
    kpis: report.kpis.map((k) => ({
      label: k.label,
      value: k.value,
      trend: k.trend,
    })),
    timeline: report.timeline.map((t) => ({
      time: t.time,
      title: t.title,
      description: t.description,
    })),
    observations: report.observations.map((o) => ({
      author: o.author,
      tag: o.tag,
      text: o.text,
    })),
    transcript: transcript ? formatTranscript(transcript) : undefined,
  };
}

/**
 * Sérialise un AgentReportContext en texte structuré pour le prompt Claude.
 */
export function serializeContextForPrompt(ctx: AgentReportContext): string {
  const lines: string[] = [];

  lines.push('# COMPTE RENDU DE RÉUNION');
  lines.push('');
  lines.push(`**Titre :** ${ctx.title}`);
  lines.push(`**Type :** ${ctx.type}`);
  lines.push(`**Date :** ${ctx.date}`);
  lines.push(`**Durée :** ${ctx.duration} minutes`);
  lines.push('');

  // Participants
  if (ctx.participants.length > 0) {
    lines.push('## Participants');
    for (const p of ctx.participants) {
      lines.push(`- ${p.name} — ${p.role}`);
    }
    lines.push('');
  }

  // Summary
  if (ctx.summary) {
    lines.push('## Résumé');
    lines.push(ctx.summary);
    lines.push('');
  }

  // Sections
  if (ctx.sections.length > 0) {
    lines.push('## Sections du compte rendu');
    for (const s of ctx.sections) {
      lines.push(`### ${s.title}`);
      lines.push(s.content);
      lines.push('');
    }
  }

  // Decisions
  if (ctx.decisions.length > 0) {
    lines.push('## Décisions');
    for (let i = 0; i < ctx.decisions.length; i++) {
      const d = ctx.decisions[i];
      lines.push(`${i + 1}. **${d.label || d.text}** — Responsable : ${d.owner} — Statut : ${d.status}`);
      if (d.label && d.text !== d.label) {
        lines.push(`   ${d.text}`);
      }
    }
    lines.push('');
  }

  // Tasks
  if (ctx.tasks.length > 0) {
    lines.push('## Tâches / Actions');
    for (let i = 0; i < ctx.tasks.length; i++) {
      const t = ctx.tasks[i];
      lines.push(`${i + 1}. ${t.text} — Assigné : ${t.assignee} — Échéance : ${t.dueDate} — Priorité : ${t.priority} — Statut : ${t.status}`);
    }
    lines.push('');
  }

  // Quotes
  if (ctx.quotes.length > 0) {
    lines.push('## Citations / Verbatims');
    for (const q of ctx.quotes) {
      lines.push(`> "${q.text}" — ${q.author} (${q.time})`);
    }
    lines.push('');
  }

  // KPIs
  if (ctx.kpis.length > 0) {
    lines.push('## KPIs / Indicateurs');
    for (const k of ctx.kpis) {
      const trend = k.trend ? ` (${k.trend})` : '';
      lines.push(`- ${k.label} : ${k.value}${trend}`);
    }
    lines.push('');
  }

  // Timeline
  if (ctx.timeline.length > 0) {
    lines.push('## Chronologie');
    for (const t of ctx.timeline) {
      const desc = t.description ? ` — ${t.description}` : '';
      lines.push(`- ${t.time} : ${t.title}${desc}`);
    }
    lines.push('');
  }

  // Observations
  if (ctx.observations.length > 0) {
    lines.push('## Observations');
    for (const o of ctx.observations) {
      lines.push(`- [${o.tag}] ${o.author} : ${o.text}`);
    }
    lines.push('');
  }

  // Transcript
  if (ctx.transcript) {
    lines.push('## Transcription');
    lines.push(ctx.transcript);
    lines.push('');
  }

  return lines.join('\n');
}

// ─── Helpers ─────────────────────────────────────────────

/** Supprime les balises HTML d'un texte */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

/** Formate un TranscriptResult en texte lisible */
function formatTranscript(transcript: TranscriptResult): string {
  const speakerMap = new Map<string, string>();
  for (const s of transcript.speakers) {
    speakerMap.set(s.id, s.name || s.initials || s.id);
  }

  return transcript.utterances
    .map((u) => {
      const speaker = speakerMap.get(u.speakerId) || u.speakerId;
      const minutes = Math.floor(u.start / 60);
      const seconds = Math.floor(u.start % 60);
      const time = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
      return `[${speaker}] ${time} — ${u.text}`;
    })
    .join('\n');
}
