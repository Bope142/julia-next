// ─── Transcription & Diarisation Types ──────────────────

export interface Speaker {
  id: string;         // "speaker_0", "speaker_1", etc.
  name?: string;      // Mapping optionnel vers un participant
  initials?: string;
  color?: string;
}

export interface Utterance {
  id: string;
  speakerId: string;     // Référence à Speaker.id
  text: string;
  start: number;         // Timestamp début en secondes
  end: number;           // Timestamp fin en secondes
  confidence: number;    // 0-1, score de confiance
}

export interface TranscriptResult {
  utterances: Utterance[];
  speakers: Speaker[];
  language: string;         // "fr", "en", etc.
  duration: number;         // Durée totale en secondes
  wordCount: number;
  confidence: number;       // Score de confiance moyen
  processedAt: string;      // ISO timestamp
}
