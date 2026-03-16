import type {
  Recording,
  RecordingOptions,
  RecordingParticipant,
  RecordingStatus,
  SourceType,
  TranscriptResult,
  Speaker,
  Utterance,
} from '@/lib/types';

const DEFAULT_OPTIONS: RecordingOptions = {
  transcription: true,
  diarization: true,
  decisionDetection: true,
  markers: true,
  confidential: false,
  video: true,
};

function parseOptions(raw: unknown): RecordingOptions {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const obj = raw as Record<string, unknown>;
    return {
      transcription: typeof obj.transcription === 'boolean' ? obj.transcription : DEFAULT_OPTIONS.transcription,
      diarization: typeof obj.diarization === 'boolean' ? obj.diarization : DEFAULT_OPTIONS.diarization,
      decisionDetection: typeof obj.decisionDetection === 'boolean' ? obj.decisionDetection : DEFAULT_OPTIONS.decisionDetection,
      markers: typeof obj.markers === 'boolean' ? obj.markers : DEFAULT_OPTIONS.markers,
      confidential: typeof obj.confidential === 'boolean' ? obj.confidential : DEFAULT_OPTIONS.confidential,
      video: typeof obj.video === 'boolean' ? obj.video : DEFAULT_OPTIONS.video,
    };
  }
  return { ...DEFAULT_OPTIONS };
}

function parseParticipants(raw: unknown): RecordingParticipant[] {
  if (Array.isArray(raw)) {
    return raw.filter(
      (p): p is RecordingParticipant =>
        p && typeof p === 'object' &&
        typeof p.name === 'string' &&
        typeof p.initials === 'string'
    );
  }
  return [];
}

/**
 * Parse et valide un JSON Prisma vers TranscriptResult.
 * Retourne undefined si null ou invalide.
 */
export function parseTranscript(raw: unknown): TranscriptResult | undefined {
  if (!raw || typeof raw !== 'object') return undefined;

  const obj = raw as Record<string, unknown>;

  // Validate speakers array
  if (!Array.isArray(obj.speakers)) return undefined;
  const speakers: Speaker[] = obj.speakers.filter(
    (s): s is Speaker =>
      s && typeof s === 'object' &&
      typeof (s as Record<string, unknown>).id === 'string'
  );
  if (speakers.length === 0) return undefined;

  // Validate utterances array
  if (!Array.isArray(obj.utterances)) return undefined;
  const utterances: Utterance[] = obj.utterances.filter(
    (u): u is Utterance =>
      u && typeof u === 'object' &&
      typeof (u as Record<string, unknown>).id === 'string' &&
      typeof (u as Record<string, unknown>).speakerId === 'string' &&
      typeof (u as Record<string, unknown>).text === 'string' &&
      typeof (u as Record<string, unknown>).start === 'number' &&
      typeof (u as Record<string, unknown>).end === 'number'
  );
  if (utterances.length === 0) return undefined;

  return {
    speakers,
    utterances,
    language: typeof obj.language === 'string' ? obj.language : 'fr',
    duration: typeof obj.duration === 'number' ? obj.duration : 0,
    wordCount: typeof obj.wordCount === 'number' ? obj.wordCount : 0,
    confidence: typeof obj.confidence === 'number' ? obj.confidence : 0,
    processedAt: typeof obj.processedAt === 'string' ? obj.processedAt : new Date().toISOString(),
  };
}

/**
 * Map a Prisma Recording to the frontend Recording type.
 */
export function mapRecording(r: {
  id: string;
  title: string;
  meetingType: string;
  date: Date;
  time: string;
  location: string | null;
  objective: string | null;
  template: string;
  language: string;
  options: unknown;
  participants: unknown;
  duration: number | null;
  fileUrl: string | null;
  fileSize: string | null;
  status: string;
  transcript: unknown;
  wordCount: number | null;
  confidence: number | null;
  processedAt: Date | null;
  reportId: string | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  // Document source fields (optional — absent on older rows)
  sourceType?: string;
  sourceDocumentName?: string | null;
  sourceDocumentExt?: string | null;
  sourceDocumentUrl?: string | null;
  sourceTextLength?: number | null;
}): Recording {
  return {
    id: r.id,
    title: r.title,
    meetingType: r.meetingType,
    date: r.date.toISOString().split('T')[0],
    time: r.time,
    location: r.location ?? undefined,
    objective: r.objective ?? undefined,
    template: r.template,
    language: r.language,
    options: parseOptions(r.options),
    participants: parseParticipants(r.participants),
    duration: r.duration ?? undefined,
    fileUrl: r.fileUrl ?? undefined,
    fileSize: r.fileSize ?? undefined,
    status: r.status as RecordingStatus,
    reportId: r.reportId ?? undefined,
    // Source type
    sourceType: (r.sourceType as SourceType) ?? 'audio',
    sourceDocumentName: r.sourceDocumentName ?? undefined,
    sourceDocumentExt: r.sourceDocumentExt ?? undefined,
    sourceDocumentUrl: r.sourceDocumentUrl ?? undefined,
    sourceTextLength: r.sourceTextLength ?? undefined,
    // Transcription fields
    transcript: parseTranscript(r.transcript),
    wordCount: r.wordCount ?? undefined,
    confidence: r.confidence ?? undefined,
    processedAt: r.processedAt?.toISOString() ?? undefined,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}
