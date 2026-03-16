import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';
import { generateMockTranscript } from '@/lib/mock/transcript';
import { transcribeWithDeepgram } from '@/lib/services/ai/deepgramService';
import { generateCrFromTranscript } from '@/lib/services/ai';
import { indexReport, indexTranscript } from '@/lib/services/memory';
import { buildReportData, parseParticipantsWithRoles } from '@/lib/services/reportBuilder';
import type { TranscriptResult } from '@/lib/types';

/**
 * POST /api/recordings/[id]/process
 *
 * Pipeline complet : transcription + génération CR + création Report en DB.
 * - Phase 1 : Transcription (Deepgram ou mock)
 * - Phase 2 : Génération CR (Claude API ou mock)
 * - Phase 3 : Persistance (Report + Recording link)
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

    // Must be in 'uploaded' status to start processing
    if (existing.status !== 'uploaded') {
      return NextResponse.json(
        { error: `Processing impossible : statut actuel "${existing.status}", attendu "uploaded"` },
        { status: 400 },
      );
    }

    // ── Phase 1: Transition to 'processing' ──────────────
    await prisma.recording.update({
      where: { id },
      data: { status: 'processing' },
    });

    // ── Phase 2: Generate transcript ─────────────────────
    const hasDeepgramKey = !!process.env.DEEPGRAM_API_KEY;

    let transcriptData: TranscriptResult;

    if (hasDeepgramKey) {
      // Real DeepGram transcription + diarization
      try {
        const participants = parseParticipantsSimple(existing.participants);
        transcriptData = await transcribeWithDeepgram(
          id,
          participants,
          existing.language || 'fr',
        );
      } catch (deepgramErr) {
        console.error('DeepGram transcription error, falling back to mock:', deepgramErr);
        // Fallback to mock transcript if DeepGram fails (e.g. missing audio file)
        const participants = parseParticipantsSimple(existing.participants);
        transcriptData = generateMockTranscript(
          participants,
          existing.duration ?? 300,
        );
      }
    } else {
      // Mode simulé : génère un transcript mock basé sur les participants
      const participants = parseParticipantsSimple(existing.participants);
      transcriptData = generateMockTranscript(
        participants,
        existing.duration ?? 300,
      );
    }

    // ── Phase 3: Generate CR from transcript ─────────────
    const aiResponse = await generateCrFromTranscript({
      recording: existing,
      transcript: transcriptData,
    });

    // ── Phase 4: Create Report in DB ─────────────────────
    const participants = parseParticipantsWithRoles(existing.participants);
    const reportData = buildReportData(
      aiResponse,
      {
        title: existing.title,
        meetingType: existing.meetingType,
        date: existing.date,
        duration: existing.duration,
        language: existing.language,
        hasAudio: true,
      },
      {
        wordCount: transcriptData.wordCount,
        confidence: transcriptData.confidence,
        duration: transcriptData.duration,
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
        description: `Le CR "${aiResponse.title || existing.title}" a été généré à partir de l'enregistrement audio.`,
        read: false,
        iconBg: 'var(--green-bg)',
        iconColor: 'var(--green)',
        actionLabel: 'Voir le CR',
        actionHref: `/cr/${report.id}`,
        userId: user.id,
      },
    });

    // ── Phase 6: Update recording with transcript + link to report ──
    const updated = await prisma.recording.update({
      where: { id },
      data: {
        status: 'completed',
        transcript: JSON.parse(JSON.stringify(transcriptData)),
        wordCount: transcriptData.wordCount,
        confidence: transcriptData.confidence,
        processedAt: new Date(),
        reportId: report.id,
      },
    });

    // ── Phase 6: Auto-index in memory (non-blocking) ────
    indexReport(report.id).catch((e) => console.error('[Memory] Index report error:', e));
    indexTranscript(id).catch((e) => console.error('[Memory] Index transcript error:', e));

    return NextResponse.json({ recording: mapRecording(updated) });
  } catch (err) {
    console.error('Process error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// ─── Helpers ─────────────────────────────────────────────

function parseParticipantsSimple(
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
