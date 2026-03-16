import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapReportToDetail } from '@/lib/services/reportMapper';
import { processAgentChat } from '@/lib/services/ai/agentChatService';
import { buildReportContext } from '@/lib/services/ai/agentContextBuilder';
import { searchMemory } from '@/lib/services/memory';
import type { AgentChatRequest } from '@/lib/services/ai/agentTypes';
import type { TranscriptResult } from '@/lib/types';
import type { MemorySearchResult } from '@/lib/services/memory';

/**
 * POST /api/agent/chat
 *
 * Endpoint pour le chat agent Julia.
 * - Mode REPORT: charge le contexte du CR spécifique
 * - Mode GLOBAL: recherche dans la mémoire documentaire complète
 */
export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const body = await request.json();

    // Validate request
    if (!body.message || typeof body.message !== 'string') {
      return NextResponse.json({ error: 'Message requis' }, { status: 400 });
    }

    const chatRequest: AgentChatRequest = {
      message: body.message,
      context: {
        type: body.context?.type || 'GLOBAL',
        reportId: body.context?.reportId,
      },
      history: Array.isArray(body.history) ? body.history : [],
    };

    // ── Build context ────────────────────────────────
    let reportContext = undefined;
    let memoryResults: MemorySearchResult[] | undefined;

    if (chatRequest.context.type === 'REPORT' && chatRequest.context.reportId) {
      // Mode REPORT: load specific report
      const reportId = chatRequest.context.reportId;
      const report = await prisma.report.findUnique({
        where: { id: reportId },
        include: {
          participants: true,
          sections: true,
          observations: true,
          validators: true,
        },
      });

      if (report) {
        const crDetail = mapReportToDetail(report);
        const recording = await prisma.recording.findFirst({
          where: { reportId },
        });
        const transcript = recording?.transcript
          ? (recording.transcript as unknown as TranscriptResult)
          : undefined;
        reportContext = buildReportContext(crDetail, transcript);
      }
    } else {
      // Mode GLOBAL: search entire memory
      try {
        memoryResults = await searchMemory(chatRequest.message, 5, 3);
        console.log(`[Agent] Memory search: "${chatRequest.message.slice(0, 50)}" -> ${memoryResults.length} results`);
      } catch (err) {
        console.error('[Agent] Memory search error:', err);
        memoryResults = [];
      }
    }

    // ── Process chat message ─────────────────────────
    const response = await processAgentChat(chatRequest, reportContext, memoryResults);

    return NextResponse.json(response);
  } catch (err) {
    console.error('Agent chat error:', err);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 },
    );
  }
}
