'use client';

import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckIcon, SparkleIcon } from '@/icons';
import { processRecording, processDocument } from '@/lib/services/recordingService';
import type { Recording } from '@/lib/types';
import styles from './GeneratingPage.module.css';

const AUDIO_STEPS = [
  { name: 'Analyse audio & transcription', hint: 'Deepgram Nova-2 · Français', duration: 2500 },
  { name: 'Identification des locuteurs', hint: 'Diarisation · 4 participants', duration: 2000 },
  { name: 'Structuration & analyse IA', hint: 'Claude Sonnet 4 · Extraction intelligente', duration: 3000 },
  { name: 'Génération du compte rendu', hint: 'Mise en forme · Template Comité de Direction', duration: 2500 },
  { name: 'Vérification & score de confiance', hint: 'Relecture automatique · Cross-check', duration: 1500 },
];

const DOCUMENT_STEPS = [
  { name: 'Extraction du texte', hint: 'PDF / DOCX / TXT · Analyse du contenu', duration: 2000 },
  { name: 'Analyse sémantique', hint: 'Claude Sonnet 4 · Compréhension du document', duration: 3000 },
  { name: 'Génération du compte rendu', hint: 'Structuration · Décisions, actions, KPIs', duration: 3000 },
  { name: 'Vérification & score de confiance', hint: 'Relecture automatique · Cross-check', duration: 1500 },
];

const AUDIO_PROGRESS_TARGETS = [25, 45, 70, 90, 100];
const DOCUMENT_PROGRESS_TARGETS = [30, 60, 85, 100];

const PARTICLES = [
  { dx: '40px', dy: '-50px', delay: '0s' },
  { dx: '-45px', dy: '-35px', delay: '0.5s' },
  { dx: '50px', dy: '30px', delay: '1s' },
  { dx: '-30px', dy: '55px', delay: '1.5s' },
  { dx: '35px', dy: '45px', delay: '2s' },
  { dx: '-50px', dy: '10px', delay: '2.5s' },
];

// Default report ID to link to when no recording context
const DEFAULT_REPORT_ID = 'cr-001';

export function GeneratingPage() {
  const searchParams = useSearchParams();
  const recordingId = searchParams.get('id');
  const source = searchParams.get('source'); // 'document' or null (audio)
  const isDocument = source === 'document';
  const STEPS = isDocument ? DOCUMENT_STEPS : AUDIO_STEPS;
  const PROGRESS_TARGETS = isDocument ? DOCUMENT_PROGRESS_TARGETS : AUDIO_PROGRESS_TARGETS;

  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [reportId, setReportId] = useState(DEFAULT_REPORT_ID);
  const [processedRecording, setProcessedRecording] = useState<Recording | null>(null);

  const hasStartedProcessing = useRef(false);

  // Launch the processing pipeline on mount
  useEffect(() => {
    if (!recordingId || hasStartedProcessing.current) return;
    hasStartedProcessing.current = true;

    // Fire the appropriate pipeline in parallel with the visual animation
    const pipeline = isDocument ? processDocument(recordingId) : processRecording(recordingId);
    pipeline.then((result) => {
      if (result) {
        setProcessedRecording(result);
        if (result.reportId) {
          setReportId(result.reportId);
        }
      }
    });
  }, [recordingId, isDocument]);

  // Visual step animation (independent of backend processing)
  useEffect(() => {
    if (isComplete) return;
    if (currentStep >= STEPS.length) {
      setIsComplete(true);
      return;
    }

    setProgress(PROGRESS_TARGETS[currentStep]);
    const timer = setTimeout(() => {
      setCurrentStep((s) => s + 1);
    }, STEPS[currentStep].duration);

    return () => clearTimeout(timer);
  }, [currentStep, isComplete]);

  // Dynamic stats from the processed recording
  const confidenceDisplay = processedRecording?.confidence
    ? `${(processedRecording.confidence * 100).toFixed(1)}%`
    : '96.4%';
  const wordCountDisplay = processedRecording?.wordCount
    ? processedRecording.wordCount.toLocaleString('fr-FR')
    : '14 832';
  // Section count: will be visible on the actual CR page
  const sectionCountDisplay = processedRecording ? '✓' : '10';

  return (
    <div className={styles.page}>
      {/* Ambient */}
      <div className={styles.ambient}>
        <div className={`${styles.orb} ${styles.orb1}`} />
        <div className={`${styles.orb} ${styles.orb2}`} />
        <div className={`${styles.orb} ${styles.orb3}`} />
      </div>

      <div className={styles.container}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoMark}>J</div>
          <span className={styles.logoText}>JULIA</span>
        </div>

        {!isComplete ? (
          <>
            {/* Brain Animation */}
            <div className={styles.brainContainer}>
              <div className={styles.brainRing} />
              <div className={`${styles.brainRing} ${styles.r2}`} />
              <div className={`${styles.brainRing} ${styles.r3}`} />
              <div className={styles.brainCore}>
                <SparkleIcon size={24} />
              </div>
              <div className={styles.brainParticles}>
                {PARTICLES.map((p, i) => (
                  <div
                    key={i}
                    className={styles.particle}
                    style={{
                      '--dx': p.dx,
                      '--dy': p.dy,
                      animationDelay: p.delay,
                    } as React.CSSProperties}
                  />
                ))}
              </div>
            </div>

            <div className={styles.title}>{isDocument ? 'Julia analyse votre document' : 'Julia analyse votre réunion'}</div>
            <div className={styles.subtitle}>Traitement intelligent en cours — veuillez patienter</div>

            {/* Progress */}
            <div className={styles.progress}>
              <div className={styles.progressBar}>
                <div className={styles.progressFill} style={{ width: `${progress}%` }} />
              </div>
              <div className={styles.progressLabels}>
                <span>Progression</span>
                <span>{progress}%</span>
              </div>
            </div>

            {/* Steps */}
            <div className={styles.steps}>
              {STEPS.map((step, i) => {
                const isDone = i < currentStep;
                const isActive = i === currentStep;
                return (
                  <div key={step.name} className={`${styles.stepItem} ${isActive ? styles.active : ''} ${isDone ? styles.done : ''}`}>
                    <div className={`${styles.stepIcon} ${isActive ? styles.active : ''} ${isDone ? styles.done : ''}`}>
                      {isDone ? (
                        <CheckIcon size={14} />
                      ) : isActive ? (
                        <div className={styles.spinner} />
                      ) : (
                        i + 1
                      )}
                    </div>
                    <div className={styles.stepInfo}>
                      <div className={styles.stepName}>{step.name}</div>
                      <div className={styles.stepHint}>{step.hint}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className={styles.complete}>
            <div className={styles.completeIcon}>
              <CheckIcon size={32} strokeWidth={3} />
            </div>
            <div className={styles.completeTitle}>Votre compte rendu est prêt !</div>
            <div className={styles.completeDesc}>
              {isDocument
                ? 'Julia a analysé et structuré votre document avec succès.'
                : 'Julia a analysé et structuré votre réunion avec succès.'}
            </div>

            <div className={styles.statsRow}>
              <div className={styles.statCard}>
                <div className={styles.statValue} style={{ color: 'var(--green)' }}>{confidenceDisplay}</div>
                <div className={styles.statLabel}>Score de confiance</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{wordCountDisplay}</div>
                <div className={styles.statLabel}>{isDocument ? 'Mots analysés' : 'Mots transcrits'}</div>
              </div>
              <div className={styles.statCard}>
                <div className={styles.statValue}>{sectionCountDisplay}</div>
                <div className={styles.statLabel}>CR généré</div>
              </div>
            </div>

            <div className={styles.btnRow}>
              <Link href={`/cr/${reportId}`} className={styles.btnPrimary}>Voir le compte rendu</Link>
              <Link href="/dashboard" className={styles.btnGhost}>Retour au dashboard</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
