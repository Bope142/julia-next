'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { getReportById } from '@/lib/services';
import { getRecordingByReportId } from '@/lib/services/recordingService';
import { CrTopbar } from '@/components/cr/CrTopbar';
import { CrHero } from '@/components/cr/CrHero';
import { CrSummaryCards } from '@/components/cr/CrSummaryCards';
import { CrStickyNav } from '@/components/cr/CrStickyNav';
import { CrSectionBlock, CrText } from '@/components/cr/CrSectionBlock';
import { DecisionGrid } from '@/components/cr/DecisionCard';
import { TaskList } from '@/components/cr/TaskItem';
import { QuoteBlock } from '@/components/cr/QuoteBlock';
import { Timeline } from '@/components/cr/Timeline';
import { KpiGrid } from '@/components/cr/KpiGrid';
import { DataTable } from '@/components/cr/DataTable';
import { ObservationsFeed } from '@/components/cr/ObservationsFeed';
import { ValidationPanel } from '@/components/cr/ValidationPanel';
import { AudioPlayer } from '@/components/cr/AudioPlayer';
import { TranscriptPanel } from '@/components/cr/TranscriptPanel';
import { formatDuration } from '@/lib/utils';
import type { CrDetail, TranscriptResult } from '@/lib/types';
import styles from './cr-view.module.css';

export default function CrViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [cr, setCr] = useState<CrDetail | null>(null);
  const [transcript, setTranscript] = useState<TranscriptResult | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    // Load report and associated recording transcript in parallel
    Promise.all([
      getReportById(id),
      getRecordingByReportId(id).catch(() => null),
    ]).then(([report, recording]) => {
      setCr(report);
      if (recording?.transcript) {
        setTranscript(recording.transcript);
      }
      if (report && report.sections.length > 0) {
        setActiveSection(report.sections[0].id);
      }
      setLoading(false);
    });
  }, [id]);

  const handleNavigate = useCallback((sectionId: string) => {
    setActiveSection(sectionId);
    const el = document.getElementById(`section-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  if (loading) {
    return (
      <div className={styles.page}>
        <div style={{ padding: '40px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Chargement du compte rendu...
        </div>
      </div>
    );
  }

  if (!cr) {
    return (
      <div className={styles.page}>
        <div style={{ padding: '40px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Compte rendu introuvable.
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <CrTopbar cr={cr} />

      <div className={styles.layout}>
        <div className={styles.main}>
          <CrHero cr={cr} />
          <CrSummaryCards cards={cr.summaryCards} />
          <CrStickyNav
            sections={cr.sections}
            activeSection={activeSection}
            onNavigate={handleNavigate}
          />

          <div className={styles.content}>
            {/* 1. Synthèse */}
            <CrSectionBlock id="synthese" number={1} title="Synthèse exécutive">
              <CrText html={cr.sections[0].content} />
            </CrSectionBlock>

            {/* 2. Décisions */}
            <CrSectionBlock id="decisions" number={2} title="Décisions">
              <DecisionGrid decisions={cr.decisions} />
            </CrSectionBlock>

            {/* 3. Actions */}
            <CrSectionBlock id="actions" number={3} title="Actions & Suivi">
              <TaskList tasks={cr.tasks} />
            </CrSectionBlock>

            {/* 4. Bilan T4 */}
            {cr.sections[3] && (
              <CrSectionBlock id="bilan" number={4} title="Bilan T4 2025">
                <CrText html={cr.sections[3].content} />
              </CrSectionBlock>
            )}

            {/* 5. Feuille de route */}
            <CrSectionBlock id="feuille-de-route" number={5} title="Feuille de route S1 2026">
              <Timeline items={cr.timeline} />
            </CrSectionBlock>

            {/* 6. Budget */}
            <CrSectionBlock id="budget" number={6} title="Budget & Investissements">
              <DataTable rows={cr.budget} />
            </CrSectionBlock>

            {/* 7. KPIs */}
            <CrSectionBlock id="kpis" number={7} title="KPIs clés">
              <KpiGrid kpis={cr.kpis} />
            </CrSectionBlock>

            {/* 8. Moments clés — affiché si des moments clés existent dans le CR */}
            {cr.momentsCles && cr.momentsCles.length > 0 && (
              <CrSectionBlock id="moments-cles" number={8} title="Moments clés">
                <Timeline items={cr.momentsCles} />
              </CrSectionBlock>
            )}

            {/* 9. Verbatims */}
            <CrSectionBlock id="verbatims" number={9} title="Verbatims">
              {cr.quotes.map((q) => (
                <QuoteBlock key={q.id} quote={q} />
              ))}
            </CrSectionBlock>

            {/* 10. Observations */}
            <CrSectionBlock id="observations" number={10} title="Observations">
              <ObservationsFeed
                observations={cr.observations}
                reportId={cr.id}
                onObservationAdded={(obs) => setCr((prev) => prev ? { ...prev, observations: [...prev.observations, obs] } : prev)}
                onObservationDeleted={(obsId) => setCr((prev) => prev ? { ...prev, observations: prev.observations.filter((o) => o.id !== obsId) } : prev)}
              />
            </CrSectionBlock>

            {/* 11. Transcription — affiché si disponible */}
            {transcript && (
              <CrSectionBlock id="transcription" number={11} title="Transcription">
                <TranscriptPanel transcript={transcript} />
              </CrSectionBlock>
            )}
          </div>
        </div>

        <ValidationPanel cr={cr} />
      </div>

      {cr.hasAudio && (
        <AudioPlayer
          title={cr.title.split('—')[0].trim()}
          subtitle={`${new Date(cr.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} · ${formatDuration(cr.duration)}`}
        />
      )}
    </div>
  );
}
