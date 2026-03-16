import type { AiCrResponse } from './types';
import type { TextExtractionResult } from './textExtractionService';
import { DOCUMENT_SYSTEM_PROMPT, buildDocumentUserPrompt } from './documentPrompts';
import { parseClaudeJsonResponse } from './validation';
import { getAnthropicClient } from './client';
import { generateMockCrFromDocument } from '@/lib/mock/cr-generation-document';

/**
 * Génère un CR structuré à partir d'un document.
 *
 * - Si ANTHROPIC_API_KEY est défini → appel Claude API
 * - Sinon → génère un mock réaliste
 */
export async function generateCrFromDocument(params: {
  recording: {
    title: string;
    meetingType: string;
    date: Date;
    participants: unknown; // JSON from Prisma
    template: string;
    language: string;
    sourceDocumentName: string | null;
    sourceDocumentExt: string | null;
  };
  extractionResult: TextExtractionResult;
}): Promise<AiCrResponse> {
  const { recording, extractionResult } = params;

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

  // Parse participants from Prisma JSON
  const participants = parseParticipants(recording.participants);

  // Date as string
  const dateStr = recording.date.toISOString().split('T')[0];

  if (hasApiKey) {
    return callClaudeApiForDocument({
      title: recording.title,
      meetingType: recording.meetingType,
      date: dateStr,
      documentName: recording.sourceDocumentName || 'document',
      documentExtension: recording.sourceDocumentExt || 'txt',
      participants,
      extractionResult,
    });
  }

  // Mode mock
  return generateMockCrFromDocument({
    title: recording.title,
    meetingType: recording.meetingType,
    date: dateStr,
    participants: participants.map((p) => ({
      ...p,
      color: p.color || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    })),
    documentName: recording.sourceDocumentName || 'document',
    wordCount: extractionResult.wordCount,
  });
}

/**
 * Appel réel à Claude API pour la génération du CR depuis un document.
 */
async function callClaudeApiForDocument(params: {
  title: string;
  meetingType: string;
  date: string;
  documentName: string;
  documentExtension: string;
  participants: Array<{ name: string; role: string; initials: string }>;
  extractionResult: TextExtractionResult;
}): Promise<AiCrResponse> {
  const client = getAnthropicClient();

  const userPrompt = buildDocumentUserPrompt({
    title: params.title,
    meetingType: params.meetingType,
    date: params.date,
    documentName: params.documentName,
    documentExtension: params.documentExtension,
    pageCount: params.extractionResult.pageCount,
    charCount: params.extractionResult.charCount,
    wordCount: params.extractionResult.wordCount,
    participants: params.participants,
    text: params.extractionResult.text,
  });

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 8192,
    system: DOCUMENT_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  // Extract text from response
  const textBlock = message.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Réponse Claude vide ou invalide');
  }

  return parseClaudeJsonResponse(textBlock.text);
}

/**
 * Parse participants JSON from Prisma.
 */
function parseParticipants(
  raw: unknown,
): Array<{ name: string; role: string; initials: string; color?: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (p) =>
        p &&
        typeof p === 'object' &&
        typeof p.name === 'string' &&
        typeof p.role === 'string' &&
        typeof p.initials === 'string',
    )
    .map((p) => ({
      name: p.name as string,
      role: p.role as string,
      initials: p.initials as string,
      color: (p.color as string) || undefined,
    }));
}
