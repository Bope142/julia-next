import { getFile } from '@/lib/storage';
import type { TranscriptResult, Utterance, Speaker } from '@/lib/types';

const DEEPGRAM_API_URL = 'https://api.deepgram.com/v1/listen';

/**
 * Transcribes an audio file using DeepGram Nova-2 with diarization.
 * Uses the REST API directly for maximum compatibility.
 *
 * @param recordingId - The recording ID (used to find the audio file)
 * @param participants - List of expected participants for speaker labeling
 * @param language - Language code (default: 'fr')
 */
export async function transcribeWithDeepgram(
  recordingId: string,
  participants: Array<{ name: string; initials: string; color: string }>,
  language: string = 'fr',
): Promise<TranscriptResult> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY non configuré');
  }

  // Read the audio file from storage
  let audioBuffer: Buffer | undefined;
  let contentType = 'audio/webm';
  const formats: Array<{ file: string; mime: string }> = [
    { file: 'audio.webm', mime: 'audio/webm' },
    { file: 'audio.wav', mime: 'audio/wav' },
    { file: 'audio.mp3', mime: 'audio/mpeg' },
    { file: 'audio.m4a', mime: 'audio/mp4' },
    { file: 'audio.ogg', mime: 'audio/ogg' },
  ];

  for (const fmt of formats) {
    try {
      audioBuffer = await getFile('audio', recordingId, fmt.file);
      contentType = fmt.mime;
      break;
    } catch {
      continue;
    }
  }
  if (!audioBuffer) {
    throw new Error('Fichier audio introuvable dans le stockage');
  }

  // Build query params
  const params = new URLSearchParams({
    model: 'nova-2',
    language,
    smart_format: 'true',
    diarize: 'true',
    punctuate: 'true',
    paragraphs: 'true',
    utterances: 'true',
  });

  // Call DeepGram REST API
  const response = await fetch(`${DEEPGRAM_API_URL}?${params.toString()}`, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': contentType,
    },
    body: audioBuffer as unknown as BodyInit,
  });

  if (!response.ok) {
    const errBody = await response.text().catch(() => 'Unknown error');
    throw new Error(`Erreur DeepGram (${response.status}) : ${errBody}`);
  }

  const result = await response.json();
  return mapDeepgramResponse(result, participants, language);
}

/**
 * Maps DeepGram response to our TranscriptResult format.
 */
function mapDeepgramResponse(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: any,
  participants: Array<{ name: string; initials: string; color: string }>,
  language: string,
): TranscriptResult {
  const channel = response.results?.channels?.[0];
  const alternatives = channel?.alternatives?.[0];

  if (!alternatives) {
    throw new Error('Aucune transcription trouvée dans la réponse DeepGram');
  }

  // Full transcript text
  const fullText = alternatives.transcript || '';
  const confidence = alternatives.confidence || 0;

  // Build speakers from diarization
  const speakerSet = new Set<number>();
  if (response.results?.utterances) {
    for (const utt of response.results.utterances) {
      speakerSet.add(utt.speaker ?? 0);
    }
  }

  const speakers: Speaker[] = Array.from(speakerSet).sort().map((speakerIdx) => {
    const participant = participants[speakerIdx];
    return {
      id: `speaker_${speakerIdx}`,
      name: participant?.name || `Intervenant ${speakerIdx + 1}`,
      initials: participant?.initials || `I${speakerIdx + 1}`,
      color: participant?.color || 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    };
  });

  // Map utterances with speaker diarization
  const utterances: Utterance[] = [];
  let uttCounter = 0;

  if (response.results?.utterances) {
    for (const utt of response.results.utterances) {
      const speakerIndex = utt.speaker ?? 0;
      uttCounter++;
      utterances.push({
        id: `utt_${uttCounter}`,
        speakerId: `speaker_${speakerIndex}`,
        text: utt.transcript,
        start: utt.start,
        end: utt.end,
        confidence: utt.confidence,
      });
    }
  }

  // Duration from metadata
  const duration = response.metadata?.duration
    ? Math.round(response.metadata.duration)
    : utterances.length > 0
      ? Math.round(utterances[utterances.length - 1].end)
      : 0;

  // Word count
  const wordCount = fullText.split(/\s+/).filter(Boolean).length;

  return {
    utterances,
    speakers,
    language,
    wordCount,
    confidence,
    duration,
    processedAt: new Date().toISOString(),
  };
}
