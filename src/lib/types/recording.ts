import type { TranscriptResult } from './transcript';

export type RecordingStatus = 'draft' | 'recording' | 'uploaded' | 'processing' | 'completed' | 'failed';

export type SourceType = 'audio' | 'document';

export interface RecordingParticipant {
  name: string;
  role: string;
  initials: string;
  color: string;
}

export interface RecordingOptions {
  transcription: boolean;
  diarization: boolean;
  decisionDetection: boolean;
  markers: boolean;
  confidential: boolean;
  video: boolean;
}

export const DEFAULT_RECORDING_OPTIONS: RecordingOptions = {
  transcription: true,
  diarization: true,
  decisionDetection: true,
  markers: true,
  confidential: false,
  video: true,
};

export interface Recording {
  id: string;
  title: string;
  meetingType: string;
  date: string;
  time: string;
  location?: string;
  objective?: string;
  template: string;
  language: string;
  options: RecordingOptions;
  participants: RecordingParticipant[];
  duration?: number;
  fileUrl?: string;
  fileSize?: string;
  status: RecordingStatus;
  reportId?: string;

  // Source type
  sourceType?: SourceType;
  sourceDocumentName?: string;
  sourceDocumentExt?: string;
  sourceDocumentUrl?: string;
  sourceTextLength?: number;

  // Transcription & Diarisation results
  transcript?: TranscriptResult;
  wordCount?: number;
  confidence?: number;
  processedAt?: string;

  createdAt: string;
  updatedAt: string;
}

export interface CreateRecordingInput {
  title: string;
  meetingType: string;
  date: string;
  time: string;
  location?: string;
  objective?: string;
  template: string;
  language: string;
  options: RecordingOptions;
  participants: RecordingParticipant[];
  sourceType?: SourceType;
}

export interface UploadAudioInput {
  duration: number;
  fileSize: string;
}
