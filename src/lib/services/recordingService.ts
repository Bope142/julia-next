import { MOCK_RECORDINGS } from '@/lib/mock/recordings';
import { MOCK_TRANSCRIPT_REC001 } from '@/lib/mock/transcript';
import type {
  Recording,
  RecordingStatus,
  CreateRecordingInput,
  UploadAudioInput,
} from '@/lib/types';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

// In-memory mock state for mutations when USE_API=false
let mockRecordings = [...MOCK_RECORDINGS];

export async function createRecording(data: CreateRecordingInput): Promise<Recording> {
  if (USE_API) {
    const res = await fetch('/api/recordings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      throw new Error('Erreur lors de la création du recording');
    }
    const json = await res.json();
    return json.recording;
  }

  // Mock: create a fake recording
  const now = new Date().toISOString();
  const mock: Recording = {
    id: `rec-mock-${Date.now()}`,
    ...data,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  };
  mockRecordings = [mock, ...mockRecordings];
  return mock;
}

export async function getRecording(id: string): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings/${id}`);
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  return mockRecordings.find((r) => r.id === id) ?? null;
}

/**
 * Récupère le recording associé à un report via reportId.
 */
export async function getRecordingByReportId(reportId: string): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings?reportId=${encodeURIComponent(reportId)}`);
    if (res.status === 404) return null;
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  // Mock: find recording linked to this report
  const recording = mockRecordings.find((r) => r.reportId === reportId);
  if (!recording) return null;

  // Ensure mock rec-001 has transcript data
  if (recording.id === 'rec-001' && !recording.transcript) {
    return {
      ...recording,
      transcript: MOCK_TRANSCRIPT_REC001,
      wordCount: MOCK_TRANSCRIPT_REC001.wordCount,
      confidence: MOCK_TRANSCRIPT_REC001.confidence,
      processedAt: MOCK_TRANSCRIPT_REC001.processedAt,
    };
  }

  return recording;
}

export async function updateRecordingStatus(
  id: string,
  status: RecordingStatus,
  extra?: { reportId?: string },
): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, ...extra }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  // Mock: update in-memory
  const idx = mockRecordings.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  mockRecordings[idx] = {
    ...mockRecordings[idx],
    status,
    ...(extra?.reportId ? { reportId: extra.reportId } : {}),
    updatedAt: new Date().toISOString(),
  };
  return mockRecordings[idx];
}

export async function uploadAudio(
  id: string,
  data: UploadAudioInput,
): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings/${id}/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  // Mock: update in-memory
  const idx = mockRecordings.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  mockRecordings[idx] = {
    ...mockRecordings[idx],
    status: 'uploaded',
    duration: data.duration,
    fileSize: data.fileSize,
    fileUrl: '/audio/placeholder.webm',
    updatedAt: new Date().toISOString(),
  };
  return mockRecordings[idx];
}

/**
 * Lance le pipeline de transcription + diarisation.
 * En mode API : POST /api/recordings/[id]/process
 * En mode mock : simule le processing et retourne le recording avec transcript.
 */
export async function processRecording(id: string): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings/${id}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  // Mock: simulate processing pipeline
  const idx = mockRecordings.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  mockRecordings[idx] = {
    ...mockRecordings[idx],
    status: 'completed',
    transcript: MOCK_TRANSCRIPT_REC001,
    wordCount: MOCK_TRANSCRIPT_REC001.wordCount,
    confidence: MOCK_TRANSCRIPT_REC001.confidence,
    processedAt: now,
    reportId: 'cr-001',
    updatedAt: now,
  };
  return mockRecordings[idx];
}

// ─── Document-specific functions ────────────────────────

/**
 * Upload un document (PDF, DOCX, TXT) pour un recording de type 'document'.
 * En mode API : POST /api/recordings/[id]/upload-document (multipart/form-data)
 * En mode mock : simule l'upload et l'extraction de texte.
 */
export async function uploadDocument(id: string, file: File): Promise<Recording | null> {
  if (USE_API) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`/api/recordings/${id}/upload-document`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur upload' }));
      throw new Error(err.error || 'Erreur lors de l\'upload du document');
    }
    const json = await res.json();
    return json.recording;
  }

  // Mock: simulate document upload + text extraction
  const idx = mockRecordings.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const ext = file.name.split('.').pop()?.toLowerCase() || 'txt';
  mockRecordings[idx] = {
    ...mockRecordings[idx],
    status: 'uploaded',
    sourceType: 'document',
    sourceDocumentName: file.name,
    sourceDocumentExt: ext,
    sourceTextLength: 15000, // simulated
    updatedAt: new Date().toISOString(),
  };
  return mockRecordings[idx];
}

/**
 * Lance le pipeline de génération CR à partir d'un document.
 * En mode API : POST /api/recordings/[id]/process-document
 * En mode mock : simule le processing et retourne le recording avec un reportId mock.
 */
export async function processDocument(id: string): Promise<Recording | null> {
  if (USE_API) {
    const res = await fetch(`/api/recordings/${id}/process-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json.recording;
  }

  // Mock: simulate document processing pipeline
  const idx = mockRecordings.findIndex((r) => r.id === id);
  if (idx === -1) return null;

  const now = new Date().toISOString();
  mockRecordings[idx] = {
    ...mockRecordings[idx],
    status: 'completed',
    wordCount: 3200,
    confidence: 0.95,
    processedAt: now,
    reportId: 'cr-001', // In mock mode, link to the existing mock CR
    updatedAt: now,
  };
  return mockRecordings[idx];
}
