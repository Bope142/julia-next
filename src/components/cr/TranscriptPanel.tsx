'use client';

import type { TranscriptResult } from '@/lib/types';
import styles from './TranscriptPanel.module.css';

interface TranscriptPanelProps {
  transcript: TranscriptResult;
}

function formatTimestamp(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function TranscriptPanel({ transcript }: TranscriptPanelProps) {
  const { utterances, speakers } = transcript;

  // Build speaker lookup map
  const speakerMap = new Map(speakers.map((s) => [s.id, s]));

  return (
    <div className={styles.panel}>
      {/* Header stats */}
      <div className={styles.header}>
        <div className={styles.headerTitle}>Transcription</div>
        <div className={styles.headerStats}>
          <span className={styles.stat}>
            <span className={styles.statValue}>{transcript.wordCount.toLocaleString('fr-FR')}</span> mots
          </span>
          <span className={styles.statDot} />
          <span className={styles.stat}>
            <span className={styles.statValue}>{speakers.length}</span> locuteurs
          </span>
          <span className={styles.statDot} />
          <span className={styles.stat}>
            Confiance : <span className={styles.statValue} style={{ color: 'var(--green)' }}>{(transcript.confidence * 100).toFixed(1)}%</span>
          </span>
        </div>
      </div>

      {/* Speaker legend */}
      <div className={styles.speakerLegend}>
        {speakers.map((speaker) => (
          <div key={speaker.id} className={styles.speakerChip}>
            <div
              className={styles.speakerDot}
              style={{ background: speaker.color || 'var(--accent)' }}
            />
            <span className={styles.speakerName}>{speaker.name || speaker.id}</span>
          </div>
        ))}
      </div>

      {/* Utterances */}
      <div className={styles.utterances}>
        {utterances.map((utterance, index) => {
          const speaker = speakerMap.get(utterance.speakerId);
          const prevUtterance = index > 0 ? utterances[index - 1] : null;
          const isSameSpeaker = prevUtterance?.speakerId === utterance.speakerId;

          return (
            <div
              key={utterance.id}
              className={`${styles.utterance} ${isSameSpeaker ? styles.continuation : ''}`}
            >
              {!isSameSpeaker && (
                <div className={styles.utteranceHeader}>
                  <div
                    className={styles.avatar}
                    style={{ background: speaker?.color || 'var(--accent)' }}
                  >
                    {speaker?.initials || '?'}
                  </div>
                  <span className={styles.speakerLabel}>{speaker?.name || utterance.speakerId}</span>
                  <span className={styles.timestamp}>{formatTimestamp(utterance.start)}</span>
                </div>
              )}
              <div className={`${styles.utteranceText} ${isSameSpeaker ? styles.indented : ''}`}>
                {utterance.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
