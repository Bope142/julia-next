'use client';

import { useState } from 'react';
import { MicrophoneIcon } from '@/icons';
import styles from './AudioPlayer.module.css';

interface Props {
  title: string;
  subtitle: string;
}

export function AudioPlayer({ title, subtitle }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className={styles.player}>
      <div className={styles.info}>
        <div className={styles.icon}>
          <MicrophoneIcon size={18} />
        </div>
        <div>
          <div className={styles.title}>{title}</div>
          <div className={styles.subtitle}>{subtitle}</div>
        </div>
      </div>

      <div className={styles.controls}>
        <button className={styles.btnSecondary}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 8h14M1 8l5-5M1 8l5 5" /></svg>
        </button>
        <button className={styles.btnPlay} onClick={() => setPlaying(!playing)}>
          {playing ? (
            <svg width="16" height="16" fill="currentColor"><rect x="3" y="2" width="4" height="12" rx="1" /><rect x="9" y="2" width="4" height="12" rx="1" /></svg>
          ) : (
            <svg width="16" height="16" fill="currentColor"><path d="M4 2l10 6-10 6z" /></svg>
          )}
        </button>
        <button className={styles.btnSecondary}>
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 8H1M15 8l-5-5M15 8l-5 5" /></svg>
        </button>
      </div>

      <div className={styles.progress}>
        <span className={styles.time}>0:00</span>
        <div className={styles.track}>
          <div className={styles.trackFill} />
        </div>
        <span className={styles.time}>2:14:00</span>
      </div>

      <button className={styles.speed}>1x</button>
      <button className={styles.transcribeBtn}>
        <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h10M2 7h7M2 11h10" /></svg>
        Transcription
      </button>
    </div>
  );
}
