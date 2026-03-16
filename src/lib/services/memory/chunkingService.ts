/**
 * Service de découpage intelligent de texte en chunks pour l'indexation mémoire.
 *
 * Stratégie :
 * - Découpe par sections/paragraphes quand la structure est détectée
 * - Sinon, découpe par blocs de ~1000 mots avec chevauchement
 * - Chaque chunk contient assez de contexte pour être compris seul
 */

export interface TextChunk {
  content: string;
  section?: string;
  chunkIndex: number;
  tokenCount: number;
}

const TARGET_CHUNK_SIZE = 800; // ~800 mots par chunk
const OVERLAP_SIZE = 100; // ~100 mots de chevauchement
const MAX_CHUNK_SIZE = 1500; // Ne jamais dépasser 1500 mots

/**
 * Découpe un texte structuré (CR, document) en chunks intelligents.
 */
export function chunkText(text: string, sections?: Array<{ title: string; content: string }>): TextChunk[] {
  // Si on a des sections structurées, on les utilise
  if (sections && sections.length > 0) {
    return chunkBySections(sections);
  }

  // Sinon, découpe par paragraphes puis par taille
  return chunkByParagraphs(text);
}

/**
 * Découpe par sections (pour les CRs qui ont une structure claire).
 */
function chunkBySections(sections: Array<{ title: string; content: string }>): TextChunk[] {
  const chunks: TextChunk[] = [];
  let chunkIndex = 0;

  for (const section of sections) {
    const sectionText = `## ${section.title}\n\n${section.content}`;
    const wordCount = countWords(sectionText);

    if (wordCount <= MAX_CHUNK_SIZE) {
      // Section assez petite → un seul chunk
      chunks.push({
        content: sectionText,
        section: section.title,
        chunkIndex: chunkIndex++,
        tokenCount: estimateTokens(sectionText),
      });
    } else {
      // Section trop longue → découper en sous-chunks
      const subChunks = splitLargeText(sectionText, section.title);
      for (const sub of subChunks) {
        chunks.push({
          ...sub,
          chunkIndex: chunkIndex++,
        });
      }
    }
  }

  return chunks;
}

/**
 * Découpe par paragraphes pour les textes non structurés.
 */
function chunkByParagraphs(text: string): TextChunk[] {
  const paragraphs = text.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  const chunks: TextChunk[] = [];
  let currentChunk = '';
  let chunkIndex = 0;

  for (const para of paragraphs) {
    const combined = currentChunk ? `${currentChunk}\n\n${para}` : para;
    const wordCount = countWords(combined);

    if (wordCount > TARGET_CHUNK_SIZE && currentChunk) {
      // Sauvegarder le chunk courant
      chunks.push({
        content: currentChunk.trim(),
        chunkIndex: chunkIndex++,
        tokenCount: estimateTokens(currentChunk),
      });

      // Nouveau chunk avec chevauchement
      const overlapWords = getLastNWords(currentChunk, OVERLAP_SIZE);
      currentChunk = overlapWords ? `${overlapWords}\n\n${para}` : para;
    } else {
      currentChunk = combined;
    }
  }

  // Dernier chunk
  if (currentChunk.trim()) {
    chunks.push({
      content: currentChunk.trim(),
      chunkIndex: chunkIndex++,
      tokenCount: estimateTokens(currentChunk),
    });
  }

  return chunks;
}

/**
 * Découpe un texte trop long en morceaux de taille cible.
 */
function splitLargeText(text: string, section?: string): TextChunk[] {
  const words = text.split(/\s+/);
  const chunks: TextChunk[] = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + TARGET_CHUNK_SIZE, words.length);
    const chunkWords = words.slice(start, end);
    const content = chunkWords.join(' ');

    chunks.push({
      content,
      section,
      chunkIndex: 0, // Will be reassigned by caller
      tokenCount: estimateTokens(content),
    });

    start = end - OVERLAP_SIZE;
    if (start >= words.length - OVERLAP_SIZE) {
      start = words.length; // Prevent tiny last chunks
    }
  }

  return chunks;
}

/**
 * Sérialise un compte rendu complet en texte structuré pour indexation.
 */
export function serializeReportForMemory(report: {
  title: string;
  type: string;
  date: Date;
  duration: number;
  summary?: string | null;
  participants: Array<{ name: string; role: string }>;
  sections: Array<{ title: string; content: string }>;
  decisions: unknown[];
  tasks: unknown[];
}): { fullText: string; sections: Array<{ title: string; content: string }> } {
  const lines: string[] = [];

  // Header
  lines.push(`# ${report.title}`);
  lines.push(`Type: ${report.type} | Date: ${report.date.toISOString().split('T')[0]} | Durée: ${report.duration} min`);
  lines.push('');

  // Participants
  if (report.participants.length > 0) {
    lines.push('## Participants');
    for (const p of report.participants) {
      lines.push(`- ${p.name} (${p.role})`);
    }
    lines.push('');
  }

  // Summary
  if (report.summary) {
    lines.push('## Résumé');
    lines.push(stripHtml(report.summary));
    lines.push('');
  }

  // Structured sections for chunking
  const structuredSections: Array<{ title: string; content: string }> = [];

  // Report sections
  for (const s of report.sections) {
    const cleanContent = stripHtml(s.content);
    structuredSections.push({ title: s.title, content: cleanContent });
    lines.push(`## ${s.title}`);
    lines.push(cleanContent);
    lines.push('');
  }

  // Decisions
  if (Array.isArray(report.decisions) && report.decisions.length > 0) {
    const decisionLines: string[] = [];
    for (const d of report.decisions as Array<Record<string, string>>) {
      decisionLines.push(`- ${d.label || ''}: ${d.text} (Responsable: ${d.owner}, Statut: ${d.status})`);
    }
    const decisionContent = decisionLines.join('\n');
    structuredSections.push({ title: 'Décisions', content: decisionContent });
    lines.push('## Décisions');
    lines.push(decisionContent);
    lines.push('');
  }

  // Tasks
  if (Array.isArray(report.tasks) && report.tasks.length > 0) {
    const taskLines: string[] = [];
    for (const t of report.tasks as Array<Record<string, string>>) {
      taskLines.push(`- ${t.text} (Assigné: ${t.assignee}, Échéance: ${t.dueDate}, Priorité: ${t.priority}, Statut: ${t.status})`);
    }
    const taskContent = taskLines.join('\n');
    structuredSections.push({ title: 'Tâches / Actions', content: taskContent });
    lines.push('## Tâches / Actions');
    lines.push(taskContent);
    lines.push('');
  }

  return {
    fullText: lines.join('\n'),
    sections: structuredSections,
  };
}

// ─── Helpers ─────────────────────────────────────────────

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function estimateTokens(text: string): number {
  // Rough estimation: 1 token ≈ 4 chars for French
  return Math.ceil(text.length / 4);
}

function getLastNWords(text: string, n: number): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= n) return text;
  return words.slice(-n).join(' ');
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}
