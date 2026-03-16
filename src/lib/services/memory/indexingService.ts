/**
 * Service d'indexation mémoire.
 *
 * Indexe les contenus (reports, documents, transcriptions) dans la table
 * MemoryDocument/MemoryChunk pour la recherche RAG.
 */

import { prisma } from '@/lib/auth/prisma';
import { createHash } from 'crypto';
import { chunkText, serializeReportForMemory } from './chunkingService';
import type { MemorySourceType } from '@prisma/client';

/**
 * Indexe un report (compte rendu) dans la mémoire.
 * Appelé automatiquement après la génération d'un CR.
 */
export async function indexReport(reportId: string): Promise<void> {
  const report = await prisma.report.findUnique({
    where: { id: reportId },
    include: {
      participants: true,
      sections: true,
    },
  });

  if (!report) {
    console.warn(`[Memory] Report ${reportId} not found, skipping indexation`);
    return;
  }

  // Serialize report to text
  const { fullText, sections } = serializeReportForMemory({
    title: report.title,
    type: report.type,
    date: report.date,
    duration: report.duration,
    summary: report.summary,
    participants: report.participants.map((p) => ({ name: p.name, role: p.role })),
    sections: report.sections.map((s) => ({ title: s.title, content: s.content })),
    decisions: report.decisions as Array<Record<string, string>>,
    tasks: report.tasks as Array<Record<string, string>>,
  });

  // Check if already indexed with same content
  const contentHash = hashContent(fullText);
  const existing = await prisma.memoryDocument.findUnique({
    where: { sourceType_sourceId: { sourceType: 'report', sourceId: reportId } },
  });

  if (existing?.contentHash === contentHash) {
    return; // Already indexed, no changes
  }

  // Chunk the text
  const chunks = chunkText(fullText, sections);

  // Build summary from first section or decisions
  const summary = report.summary
    || report.sections[0]?.content?.replace(/<[^>]*>/g, '').slice(0, 200)
    || `CR ${report.type} du ${report.date.toISOString().split('T')[0]}`;

  // Upsert document + chunks in a transaction
  await upsertMemoryDocument({
    sourceType: 'report',
    sourceId: reportId,
    title: report.title,
    summary,
    contentHash,
    date: report.date,
    author: report.createdBy || undefined,
    wordCount: report.wordCount,
    language: 'fr',
    chunks,
  });

  console.log(`[Memory] Indexed report "${report.title}" (${chunks.length} chunks)`);
}

/**
 * Indexe une transcription dans la mémoire.
 * Appelé après le processing d'un recording.
 */
export async function indexTranscript(recordingId: string): Promise<void> {
  const recording = await prisma.recording.findUnique({
    where: { id: recordingId },
  });

  if (!recording || !recording.transcript) {
    return;
  }

  // Extract transcript text
  const transcript = recording.transcript as {
    utterances?: Array<{ text: string; speakerId?: string }>;
    speakers?: Array<{ id: string; name?: string }>;
  };

  if (!transcript.utterances?.length) return;

  const speakerMap = new Map<string, string>();
  for (const s of (transcript.speakers || [])) {
    speakerMap.set(s.id, s.name || s.id);
  }

  const fullText = transcript.utterances
    .map((u) => {
      const speaker = speakerMap.get(u.speakerId || '') || 'Inconnu';
      return `[${speaker}] ${u.text}`;
    })
    .join('\n');

  const contentHash = hashContent(fullText);
  const existing = await prisma.memoryDocument.findUnique({
    where: { sourceType_sourceId: { sourceType: 'transcript', sourceId: recordingId } },
  });

  if (existing?.contentHash === contentHash) return;

  const chunks = chunkText(fullText);
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;

  await upsertMemoryDocument({
    sourceType: 'transcript',
    sourceId: recordingId,
    title: `Transcription — ${recording.title}`,
    summary: `Transcription de ${recording.title} (${transcript.utterances.length} interventions)`,
    contentHash,
    date: recording.date,
    author: recording.createdBy || undefined,
    wordCount,
    language: recording.language,
    chunks,
  });

  console.log(`[Memory] Indexed transcript "${recording.title}" (${chunks.length} chunks)`);
}

/**
 * Indexe un document uploadé dans la mémoire.
 * Appelé après l'upload et l'extraction de texte d'un document.
 */
export async function indexUploadedDocument(recordingId: string): Promise<void> {
  const recording = await prisma.recording.findUnique({
    where: { id: recordingId },
  });

  if (!recording || !recording.sourceText) return;

  const contentHash = hashContent(recording.sourceText);
  const existing = await prisma.memoryDocument.findUnique({
    where: { sourceType_sourceId: { sourceType: 'upload', sourceId: recordingId } },
  });

  if (existing?.contentHash === contentHash) return;

  const chunks = chunkText(recording.sourceText);
  const wordCount = recording.sourceText.split(/\s+/).filter(Boolean).length;

  await upsertMemoryDocument({
    sourceType: 'upload',
    sourceId: recordingId,
    title: recording.sourceDocumentName || recording.title,
    summary: `Document ${recording.sourceDocumentExt?.toUpperCase() || ''} — ${recording.title} (${wordCount} mots)`,
    contentHash,
    date: recording.date,
    author: recording.createdBy || undefined,
    wordCount,
    language: recording.language,
    chunks,
  });

  console.log(`[Memory] Indexed document "${recording.sourceDocumentName}" (${chunks.length} chunks)`);
}

/**
 * Indexe tous les contenus existants dans la base (bulk indexation initiale).
 */
export async function indexAllExisting(): Promise<{ reports: number; transcripts: number; documents: number }> {
  let reports = 0;
  let transcripts = 0;
  let documents = 0;

  // Index all reports
  const allReports = await prisma.report.findMany({ select: { id: true } });
  for (const r of allReports) {
    try {
      await indexReport(r.id);
      reports++;
    } catch (err) {
      console.error(`[Memory] Failed to index report ${r.id}:`, err);
    }
  }

  // Index all recordings (transcripts + uploaded documents)
  const allRecordings = await prisma.recording.findMany({
    where: { status: 'completed' },
    select: { id: true, sourceType: true, transcript: true, sourceText: true },
  });

  for (const rec of allRecordings) {
    try {
      if (rec.transcript) {
        await indexTranscript(rec.id);
        transcripts++;
      }
      if (rec.sourceText) {
        await indexUploadedDocument(rec.id);
        documents++;
      }
    } catch (err) {
      console.error(`[Memory] Failed to index recording ${rec.id}:`, err);
    }
  }

  return { reports, transcripts, documents };
}

// ─── Internal helpers ─────────────────────────────────────

interface UpsertMemoryInput {
  sourceType: MemorySourceType;
  sourceId: string;
  title: string;
  summary: string;
  contentHash: string;
  date?: Date;
  author?: string;
  wordCount: number;
  language: string;
  chunks: Array<{ content: string; section?: string; chunkIndex: number; tokenCount: number }>;
}

async function upsertMemoryDocument(input: UpsertMemoryInput): Promise<void> {
  const { sourceType, sourceId, title, summary, contentHash, date, author, wordCount, language, chunks } = input;

  await prisma.$transaction(async (tx) => {
    // Delete existing chunks if updating
    const existing = await tx.memoryDocument.findUnique({
      where: { sourceType_sourceId: { sourceType, sourceId } },
    });

    if (existing) {
      await tx.memoryChunk.deleteMany({ where: { memoryDocumentId: existing.id } });
    }

    // Upsert the document
    const doc = await tx.memoryDocument.upsert({
      where: { sourceType_sourceId: { sourceType, sourceId } },
      create: {
        sourceType,
        sourceId,
        title,
        summary,
        contentHash,
        date,
        author,
        wordCount,
        chunkCount: chunks.length,
        language,
      },
      update: {
        title,
        summary,
        contentHash,
        date,
        author,
        wordCount,
        chunkCount: chunks.length,
        language,
      },
    });

    // Create chunks
    if (chunks.length > 0) {
      await tx.memoryChunk.createMany({
        data: chunks.map((c) => ({
          content: c.content,
          chunkIndex: c.chunkIndex,
          section: c.section,
          tokenCount: c.tokenCount,
          memoryDocumentId: doc.id,
          sourceType,
          sourceId,
        })),
      });
    }

    // Update full-text search vectors (raw SQL)
    await tx.$executeRawUnsafe(`
      UPDATE "MemoryChunk"
      SET search_vector = to_tsvector('french', content)
      WHERE "memoryDocumentId" = $1
    `, doc.id);

    await tx.$executeRawUnsafe(`
      UPDATE "MemoryDocument"
      SET search_vector = to_tsvector('french', title || ' ' || COALESCE(summary, ''))
      WHERE id = $1
    `, doc.id);
  });
}

function hashContent(content: string): string {
  return createHash('sha256').update(content).digest('hex').slice(0, 16);
}
