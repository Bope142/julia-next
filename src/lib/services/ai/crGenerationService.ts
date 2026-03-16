import type { TranscriptResult } from '@/lib/types';
import type { AiCrResponse } from './types';
import { SYSTEM_PROMPT, buildUserPrompt } from './prompts';
import { parseClaudeJsonResponse } from './validation';
import { getAnthropicClient } from './client';
import { generateMockCr } from '@/lib/mock/cr-generation';

/**
 * Génère un CR structuré à partir d'une transcription.
 *
 * - Si ANTHROPIC_API_KEY est défini → appel Claude API
 * - Sinon → génère un mock réaliste
 */
export async function generateCrFromTranscript(params: {
  recording: {
    title: string;
    meetingType: string;
    date: Date;
    time: string;
    duration: number | null; // seconds
    participants: unknown; // JSON from Prisma
    template: string;
    language: string;
  };
  transcript: TranscriptResult;
}): Promise<AiCrResponse> {
  const { recording, transcript } = params;

  const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

  // Parse participants from Prisma JSON
  const participants = parseParticipants(recording.participants);

  // Duration in minutes
  const durationMinutes = recording.duration
    ? Math.round(recording.duration / 60)
    : Math.round(transcript.duration / 60);

  // Date as string
  const dateStr = recording.date.toISOString().split('T')[0];

  if (hasApiKey) {
    return callClaudeApi({
      title: recording.title,
      meetingType: recording.meetingType,
      date: dateStr,
      duration: durationMinutes,
      participants,
      transcript,
    });
  }

  // Mode mock
  return generateMockCr({
    title: recording.title,
    meetingType: recording.meetingType,
    date: dateStr,
    duration: durationMinutes,
    participants: participants.map((p) => ({
      ...p,
      color: p.color || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    })),
    transcript,
  });
}

/**
 * Appel réel à Claude API pour la génération du CR.
 */
async function callClaudeApi(params: {
  title: string;
  meetingType: string;
  date: string;
  duration: number;
  participants: Array<{ name: string; role: string; initials: string }>;
  transcript: TranscriptResult;
}): Promise<AiCrResponse> {
  const client = getAnthropicClient();

  const userPrompt = buildUserPrompt(params);

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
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
