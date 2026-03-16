import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';
import { generateCrFromDocument } from '@/lib/services/ai/documentCrGenerationService';
import { buildReportData, parseParticipantsWithRoles } from '@/lib/services/reportBuilder';
import type { TextExtractionResult } from '@/lib/services/ai/textExtractionService';
import { indexReport, indexUploadedDocument } from '@/lib/services/memory';

/**
 * POST /api/recordings/[id]/process-document
 *
 * Pipeline document complet :
 * - Phase 1 : Génération CR (Claude API ou mock) à partir du texte extrait
 * - Phase 2 : Création Report en DB
 * - Phase 3 : Notification + mise à jour Recording
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.recording.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Recording introuvable' }, { status: 404 });
    }

    // Validate status and source type
    if (existing.status !== 'uploaded') {
      return NextResponse.json(
        { error: `Processing impossible : statut actuel "${existing.status}", attendu "uploaded"` },
        { status: 400 },
      );
    }

    if (existing.sourceType !== 'document') {
      return NextResponse.json(
        { error: 'Ce recording n\'est pas de type "document"' },
        { status: 400 },
      );
    }

    if (!existing.sourceText) {
      return NextResponse.json(
        { error: 'Aucun texte extrait trouvé. Veuillez re-uploader le document.' },
        { status: 400 },
      );
    }

    // ── Phase 1: Transition to 'processing' ──────────────
    await prisma.recording.update({
      where: { id },
      data: { status: 'processing' },
    });

    // ── Phase 2: Build extraction result from stored data ──
    const extractionResult: TextExtractionResult = {
      text: existing.sourceText,
      charCount: existing.sourceTextLength ?? existing.sourceText.length,
      wordCount: existing.sourceText.split(/\s+/).filter(Boolean).length,
    };

    // ── Phase 3: Generate CR from document ────────────────
    const aiResponse = await generateCrFromDocument({
      recording: {
        title: existing.title,
        meetingType: existing.meetingType,
        date: existing.date,
        participants: existing.participants,
        template: existing.template,
        language: existing.language,
        sourceDocumentName: existing.sourceDocumentName,
        sourceDocumentExt: existing.sourceDocumentExt,
      },
      extractionResult,
    });

    // ── Phase 4: Create Report in DB ─────────────────────
    const participants = parseParticipantsWithRoles(existing.participants);
    const reportData = buildReportData(
      aiResponse,
      {
        title: existing.title,
        meetingType: existing.meetingType,
        date: existing.date,
        duration: null, // No audio duration for documents
        language: existing.language,
        hasAudio: false,
      },
      {
        wordCount: extractionResult.wordCount,
        confidence: 0.95, // High confidence for text extraction
        duration: 0, // No audio duration
      },
      participants,
      user.id,
    );

    const report = await prisma.report.create({
      data: reportData,
    });

    // ── Phase 5: Create Notification ──────────────────────
    await prisma.notification.create({
      data: {
        type: 'generation',
        title: 'Compte rendu généré',
        description: `Le CR "${aiResponse.title || existing.title}" a été généré à partir du document.`,
        read: false,
        iconBg: 'var(--green-bg)',
        iconColor: 'var(--green)',
        actionLabel: 'Voir le CR',
        actionHref: `/cr/${report.id}`,
        userId: user.id,
      },
    });

    // ── Phase 6: Update recording ─────────────────────────
    const updated = await prisma.recording.update({
      where: { id },
      data: {
        status: 'completed',
        wordCount: extractionResult.wordCount,
        confidence: 0.95,
        processedAt: new Date(),
        reportId: report.id,
      },
    });

    // ── Phase 7: Auto-index in memory (non-blocking) ────
    indexReport(report.id).catch((e) => console.error('[Memory] Index report error:', e));
    indexUploadedDocument(id).catch((e) => console.error('[Memory] Index document error:', e));

    return NextResponse.json({ recording: mapRecording(updated) });
  } catch (err) {
    console.error('Process document error:', err);

    // Try to revert status to 'uploaded' on failure
    try {
      const { id } = await params;
      await prisma.recording.update({
        where: { id },
        data: { status: 'failed' },
      });
    } catch {
      // Ignore revert errors
    }

    const message = err instanceof Error ? err.message : 'Erreur serveur';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
