'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { getRecording, updateRecordingStatus, uploadAudio } from '@/lib/services/recordingService';
import type { Recording } from '@/lib/types';
import styles from './RecorderPage.module.css';

const BAR_COLORS = ['var(--green)', 'var(--accent)', 'var(--blue)', 'var(--orange)', 'var(--purple)', 'var(--pink)'];

export function RecorderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const recordingId = searchParams.get('id');

  const [recording, setRecording] = useState<Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [barHeights, setBarHeights] = useState<number[]>(Array(32).fill(8));

  // Redirect to studio wizard if no recording ID
  useEffect(() => {
    if (!recordingId) {
      router.replace('/studio');
    }
  }, [recordingId, router]);

  // Load recording metadata
  useEffect(() => {
    if (!recordingId) return;
    getRecording(recordingId).then((r) => {
      if (r) setRecording(r);
    });
  }, [recordingId]);

  // Build participants list from recording data
  const displayParticipants = recording?.participants?.length
    ? (recording.participants as Array<{ name: string; role: string; initials: string; color: string }>).map((p, i) => ({
        ...p,
        status: isRecording ? (i === 0 ? 'Parle' : 'Écoute') : 'En attente',
        pct: isRecording ? Math.max(10, Math.round(100 / recording.participants.length - (i * 5))) : 0,
        barColor: BAR_COLORS[i % BAR_COLORS.length],
        speaking: isRecording && i === 0,
      }))
    : [];

  const meetingTitle = recording?.title || 'Nouvelle réunion';
  const meetingType = recording?.meetingType || 'strategique';
  const meetingTypeLabel: Record<string, string> = {
    strategique: 'Stratégique',
    operationnel: 'Opérationnel',
    quotidien: 'Quotidien',
    hebdo: 'Hebdomadaire',
    partenaire: 'Partenaire',
    fondateur: 'Fondateur',
  };
  const participantCount = recording?.participants?.length || 0;
  const meetingLocation = recording?.location || '';

  const handleStartRecording = useCallback(async () => {
    setIsRecording(true);
    if (recordingId) {
      await updateRecordingStatus(recordingId, 'recording');
    }
  }, [recordingId]);

  const handleStopRecording = useCallback(async () => {
    if (isStopping) return;
    setIsStopping(true);
    setIsRecording(false);

    if (recordingId) {
      const duration = Math.max(seconds, 5);
      const estimatedSize = `${(duration * 0.08).toFixed(1)} MB`;
      await uploadAudio(recordingId, { duration, fileSize: estimatedSize });
      router.push(`/cr-generating?id=${recordingId}`);
    } else {
      router.push('/dashboard');
    }
  }, [recordingId, seconds, isStopping, router]);

  const handleToggleRecording = useCallback(() => {
    if (isRecording) {
      handleStopRecording();
    } else {
      handleStartRecording();
    }
  }, [isRecording, handleStartRecording, handleStopRecording]);

  // Timer
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  // Animate bars
  useEffect(() => {
    if (!isRecording) {
      setBarHeights(Array(32).fill(8));
      return;
    }
    const interval = setInterval(() => {
      setBarHeights(Array(32).fill(0).map((_, i) => {
        const base = Math.sin(Date.now() / 300 + i * 0.3) * 25;
        const noise = Math.random() * 15;
        return Math.max(8, Math.min(58, base + noise + 30));
      }));
    }, 100);
    return () => clearInterval(interval);
  }, [isRecording]);

  const formatTime = (s: number) => {
    const h = String(Math.floor(s / 3600)).padStart(2, '0');
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
    const sec = String(s % 60).padStart(2, '0');
    return `${h}:${m}:${sec}`;
  };

  return (
    <div className={styles.layout}>
      <div className={cn(styles.recZone, isRecording && styles.recording)}>
        {/* Ambient */}
        <div className={styles.ambient}>
          <div className={cn(styles.orb, styles.orb1)} />
          <div className={cn(styles.orb, styles.orb2)} />
          <div className={cn(styles.orb, styles.orb3)} />
        </div>

        {/* Header */}
        <div className={styles.recHeader}>
          <span className={styles.logo}>JULIA</span>
          <Link href="/dashboard" className={styles.exitBtn}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 2L4 7l6 5" /></svg>
            Quitter
          </Link>
        </div>

        {/* Meeting Info */}
        <div className={styles.meetingInfo}>
          <div className={styles.meetingBadge}>
            <svg width="10" height="10" fill="currentColor"><polygon points="5,0 6.5,3.5 10,4 7.5,6.5 8,10 5,8 2,10 2.5,6.5 0,4 3.5,3.5" /></svg>
            {meetingTypeLabel[meetingType] || meetingType}
          </div>
          <div className={styles.meetingTitle}>{meetingTitle}</div>
          <div className={styles.meetingMeta}>
            {participantCount > 0 ? `${participantCount} participant${participantCount > 1 ? 's' : ''}` : 'Aucun participant'}
            {meetingLocation ? ` · ${meetingLocation}` : ''}
          </div>
        </div>

        {/* Visualizer */}
        <div className={styles.recCenter}>
          <div className={styles.vizContainer}>
            <div className={cn(styles.vizRing)} />
            <div className={cn(styles.vizRing, styles.r2)} />
            <div className={cn(styles.vizRing, styles.r3)} />
            <div className={styles.vizBars}>
              {barHeights.map((h, i) => (
                <div key={i} className={styles.vizBar} style={{ height: h }} />
              ))}
            </div>
            <button className={cn(styles.recBtn, isRecording && styles.active)} onClick={handleToggleRecording} disabled={isStopping}>
              {isRecording ? (
                <svg width="28" height="28" fill="currentColor"><rect x="4" y="4" width="20" height="20" rx="4" /></svg>
              ) : (
                <svg width="36" height="36" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6a5 5 0 0 0-5 5v7a5 5 0 0 0 10 0v-7a5 5 0 0 0-5-5z" />
                  <path d="M8 18a10 10 0 0 0 20 0" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Timer */}
        <div className={cn(styles.timer, isRecording && styles.active)}>{formatTime(seconds)}</div>
        <div className={styles.recStatus}>
          <span className={styles.statusDot} />
          {isStopping ? 'Sauvegarde en cours...' : isRecording ? 'Enregistrement en cours...' : 'Prêt à enregistrer'}
        </div>

        {/* Controls */}
        <div className={styles.recControls}>
          <button className={styles.controlBtn}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="4" width="3" height="10" rx="1" /><rect x="10" y="4" width="3" height="10" rx="1" /></svg>
          </button>
          <button className={styles.controlBtn}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="9,2 11.5,7.5 17,8.5 13,12.5 14,18 9,15 4,18 5,12.5 1,8.5 6.5,7.5" /></svg>
          </button>
          <button className={cn(styles.controlBtn, styles.danger)}>
            <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 5h12M5 5V3a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M7 8v6M11 8v6" /></svg>
          </button>
        </div>
      </div>

      {/* Live Panel */}
      <div className={styles.livePanel}>
        <div className={styles.liveTabs}>
          {['Transcription', 'Participants'].map((tab, i) => (
            <button key={tab} className={cn(styles.liveTab, activeTab === i && styles.active)} onClick={() => setActiveTab(i)}>
              {tab}
            </button>
          ))}
        </div>
        <div className={styles.liveContent}>
          {activeTab === 0 && (
            <>
              {!isRecording && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px 20px', fontSize: 14 }}>
                  <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.3, display: 'block', margin: '0 auto 12px' }}>
                    <path d="M20 6a6 6 0 0 0-6 6v8a6 6 0 0 0 12 0v-8a6 6 0 0 0-6-6z" />
                    <path d="M8 22a12 12 0 0 0 24 0" />
                    <line x1="20" y1="34" x2="20" y2="38" />
                  </svg>
                  Cliquez sur le bouton pour démarrer l&apos;enregistrement.
                  <br />
                  La transcription apparaîtra ici en temps réel.
                </div>
              )}
              {isRecording && (
                <div style={{ textAlign: 'center', color: 'var(--accent-light)', padding: '60px 20px', fontSize: 14 }}>
                  <div style={{ width: 24, height: 24, border: '3px solid var(--accent)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
                  Enregistrement en cours...
                  <br />
                  <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    La transcription sera générée automatiquement à la fin de l&apos;enregistrement.
                  </span>
                </div>
              )}
            </>
          )}
          {activeTab === 1 && (
            <>
              {displayParticipants.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '60px 20px', fontSize: 14 }}>
                  Aucun participant enregistré pour cette réunion.
                </div>
              ) : (
                displayParticipants.map((p, i) => (
                  <div key={`${p.initials}-${i}`} className={styles.partRow}>
                    <div className={styles.partAvatarWrap}>
                      <div className={styles.partAvatar} style={{ background: p.color }}>{p.initials}</div>
                      {p.speaking && <div className={styles.speakingRing} />}
                    </div>
                    <div className={styles.partInfo}>
                      <div className={styles.partName}>{p.name}</div>
                      <div className={styles.partRole}>{p.role}</div>
                    </div>
                    <span className={styles.partStatus} style={{ color: p.speaking ? 'var(--green)' : 'var(--text-muted)' }}>{p.status}</span>
                    {isRecording && (
                      <div className={styles.partBar}>
                        <div className={styles.partBarFill} style={{ width: `${p.pct}%`, background: p.barColor }} />
                      </div>
                    )}
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
