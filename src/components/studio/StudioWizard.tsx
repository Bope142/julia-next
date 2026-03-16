'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { createRecording } from '@/lib/services/recordingService';
import type { RecordingOptions } from '@/lib/types';
import styles from './StudioWizard.module.css';

const MEETING_TYPES = [
  { key: 'strategique', emoji: '\u{1F3AF}', name: 'Stratégique', hint: 'CODIR, Board, Vision' },
  { key: 'operationnel', emoji: '\u{2699}\u{FE0F}', name: 'Opérationnel', hint: 'Sprint, Standup, Revue' },
  { key: 'quotidien', emoji: '\u{1F4C5}', name: 'Quotidien', hint: 'Daily, Point rapide' },
  { key: 'hebdo', emoji: '\u{1F4CA}', name: 'Hebdomadaire', hint: 'Weekly, Bilan semaine' },
  { key: 'partenaire', emoji: '\u{1F91D}', name: 'Partenaire', hint: 'Client, Fournisseur' },
  { key: 'fondateur', emoji: '\u{1F680}', name: 'Fondateur', hint: 'Associés, Investisseurs' },
];

const GRADIENT_COLORS = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #3b82f6, #06b6d4)',
  'linear-gradient(135deg, #22c55e, #14b8a6)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #ec4899, #a855f7)',
  'linear-gradient(135deg, #14b8a6, #22c55e)',
  'linear-gradient(135deg, #f59e0b, #f97316)',
  'linear-gradient(135deg, #a855f7, #6366f1)',
];

function getInitials(name: string): string {
  return name.split(' ').map((w) => w[0]?.toUpperCase() || '').join('').slice(0, 2);
}

interface Participant {
  name: string;
  role: string;
  initials: string;
  color: string;
}

const TEMPLATES = [
  { name: 'Comité de Direction', desc: 'Structure complète avec décisions, KPIs et plan d\'action' },
  { name: 'Sprint Review', desc: 'Bilan sprint, démo, retrospective, backlog' },
  { name: 'Point Hebdomadaire', desc: 'Suivi rapide, blocages, prochaines étapes' },
  { name: 'Réunion Client', desc: 'Compte rendu formel, engagements, livrables' },
];

const TOGGLE_OPTIONS = [
  { label: 'Transcription automatique', hint: 'Deepgram Nova-2', defaultOn: true, key: 'transcription' as const },
  { label: 'Diarisation (identification des locuteurs)', hint: 'Basé sur les profils vocaux', defaultOn: true, key: 'diarization' as const },
  { label: 'Détection des décisions', hint: 'Analyse IA en temps réel', defaultOn: true, key: 'decisionDetection' as const },
  { label: 'Marqueurs automatiques', hint: 'Points clés, chiffres, actions', defaultOn: true, key: 'markers' as const },
  { label: 'Mode confidentiel', hint: 'Aucune donnée stockée sur serveur externe', defaultOn: false, key: 'confidential' as const },
  { label: 'Enregistrement vidéo', hint: 'Caméra + partage d\'écran', defaultOn: true, key: 'video' as const },
];

const LANGUAGES = ['Français', 'English', 'Détection automatique'];
const LANGUAGE_CODES: Record<string, string> = {
  'Français': 'fr',
  'English': 'en',
  'Détection automatique': 'auto',
};

const TOTAL_STEPS = 6;

export function StudioWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [toggles, setToggles] = useState(TOGGLE_OPTIONS.map((t) => t.defaultOn));
  const [selectedLanguage, setSelectedLanguage] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Today's date and time defaults
  const today = new Date().toISOString().split('T')[0];
  const now = new Date().toTimeString().slice(0, 5);

  // Form fields as state (not refs, so they persist across step changes)
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(today);
  const [time, setTime] = useState(now);
  const [location, setLocation] = useState('');
  const [objective, setObjective] = useState('');

  // Dynamic participants
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');
  const [newParticipantRole, setNewParticipantRole] = useState('');

  const handleToggle = (i: number) => setToggles((prev) => prev.map((v, idx) => (idx === i ? !v : v)));

  const handleAddParticipant = () => {
    const name = newParticipantName.trim();
    if (!name) return;
    const role = newParticipantRole.trim() || 'Participant';
    const initials = getInitials(name);
    const color = GRADIENT_COLORS[participants.length % GRADIENT_COLORS.length];
    setParticipants((prev) => [...prev, { name, role, initials, color }]);
    setNewParticipantName('');
    setNewParticipantRole('');
  };

  const handleRemoveParticipant = (index: number) => {
    setParticipants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddParticipant();
    }
  };

  const handleLaunch = async () => {
    if (isSubmitting) return;

    // Validate required fields
    if (!title.trim()) {
      alert('Veuillez saisir un titre pour la réunion.');
      setStep(2);
      return;
    }

    if (!date) {
      alert('Veuillez sélectionner une date.');
      setStep(2);
      return;
    }

    if (!time) {
      alert('Veuillez sélectionner une heure.');
      setStep(2);
      return;
    }

    if (participants.length === 0) {
      alert('Veuillez ajouter au moins un participant.');
      setStep(3);
      return;
    }

    setIsSubmitting(true);

    try {
      const options: RecordingOptions = {
        transcription: toggles[0],
        diarization: toggles[1],
        decisionDetection: toggles[2],
        markers: toggles[3],
        confidential: toggles[4],
        video: toggles[5],
      };

      const recording = await createRecording({
        title: title.trim(),
        meetingType: MEETING_TYPES[selectedType].key,
        date,
        time,
        location: location || undefined,
        objective: objective || undefined,
        template: TEMPLATES[selectedTemplate].name,
        language: LANGUAGE_CODES[LANGUAGES[selectedLanguage]] || 'fr',
        options,
        participants: participants.map((p) => ({
          name: p.name,
          role: p.role,
          initials: p.initials,
          color: p.color,
        })),
      });

      router.push(`/recorder?id=${recording.id}`);
    } catch (err) {
      console.error('Erreur création recording:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={() => router.push('/dashboard')}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 2L4 7l6 5" /></svg>
          Retour
        </button>
        <span className={styles.logo}>JULIA</span>
      </div>

      <div className={styles.wizard}>
        {/* Steps Bar */}
        <div className={styles.stepsBar}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <div className={cn(styles.stepDot, i + 1 === step && styles.active, i + 1 < step && styles.done)}>
                {i + 1 < step ? (
                  <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 7l3 3 5-5" /></svg>
                ) : (
                  i + 1
                )}
              </div>
              {i < TOTAL_STEPS - 1 && (
                <div className={cn(styles.stepLine, i + 1 < step && styles.done, i + 1 === step && styles.active)} />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className={styles.stepContent} key={step}>
          {step === 1 && (
            <>
              <div className={styles.stepLabel}>Étape 1 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Type de réunion</div>
              <div className={styles.stepDesc}>Sélectionnez le type de réunion pour adapter le modèle de compte rendu.</div>
              <div className={styles.typeGrid}>
                {MEETING_TYPES.map((t, i) => (
                  <div key={t.name} className={cn(styles.typeCard, selectedType === i && styles.selected)} onClick={() => setSelectedType(i)}>
                    <div className={styles.typeEmoji}>{t.emoji}</div>
                    <div className={styles.typeName}>{t.name}</div>
                    <div className={styles.typeHint}>{t.hint}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className={styles.stepLabel}>Étape 2 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Informations générales</div>
              <div className={styles.stepDesc}>Renseignez les informations de base de votre réunion.</div>
              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Titre de la réunion *</label>
                  <input className={styles.fieldInput} placeholder="Ex: Comité de Direction — Bilan Q1" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className={styles.formGrid2}>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Date *</label>
                    <input className={styles.fieldInput} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                  </div>
                  <div className={styles.fieldGroup}>
                    <label className={styles.fieldLabel}>Heure *</label>
                    <input className={styles.fieldInput} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
                  </div>
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Lieu</label>
                  <input className={styles.fieldInput} placeholder="Ex: Salle de conférence principale" value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Objectif</label>
                  <textarea className={styles.fieldTextarea} placeholder="Décrivez l'objectif principal de cette réunion..." value={objective} onChange={(e) => setObjective(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className={styles.stepLabel}>Étape 3 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Participants *</div>
              <div className={styles.stepDesc}>Ajoutez les participants de la réunion.</div>

              {/* Add participant form */}
              <div className={styles.formGrid2} style={{ marginBottom: 16 }}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Nom complet</label>
                  <input
                    className={styles.fieldInput}
                    placeholder="Ex: Francis Loambo"
                    value={newParticipantName}
                    onChange={(e) => setNewParticipantName(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Rôle</label>
                  <input
                    className={styles.fieldInput}
                    placeholder="Ex: CEO, CTO, Dev..."
                    value={newParticipantRole}
                    onChange={(e) => setNewParticipantRole(e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                </div>
              </div>
              <button
                className={styles.btnGhost}
                style={{ marginBottom: 20, width: '100%' }}
                onClick={handleAddParticipant}
                disabled={!newParticipantName.trim()}
              >
                + Ajouter le participant
              </button>

              {/* Participant list */}
              {participants.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0', fontSize: 14 }}>
                  Aucun participant ajouté. Saisissez un nom et un rôle ci-dessus.
                </div>
              ) : (
                <div className={styles.chips}>
                  {participants.map((p, i) => (
                    <div key={`${p.initials}-${i}`} className={styles.chip}>
                      <div className={styles.chipAvatar} style={{ background: p.color }}>{p.initials}</div>
                      <span className={styles.chipName}>{p.name}</span>
                      <span className={styles.chipRole}>{p.role}</span>
                      <button className={styles.chipRemove} onClick={() => handleRemoveParticipant(i)}>&times;</button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <div className={styles.stepLabel}>Étape 4 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Modèle de CR</div>
              <div className={styles.stepDesc}>Choisissez le modèle qui structurera votre compte rendu.</div>
              <div className={styles.templateGrid}>
                {TEMPLATES.map((t, i) => (
                  <div key={t.name} className={cn(styles.templateCard, selectedTemplate === i && styles.selected)} onClick={() => setSelectedTemplate(i)}>
                    <div className={styles.templateName}>{t.name}</div>
                    <div className={styles.templateDesc}>{t.desc}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 5 && (
            <>
              <div className={styles.stepLabel}>Étape 5 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Options d&apos;enregistrement</div>
              <div className={styles.stepDesc}>Configurez les paramètres d&apos;enregistrement et de transcription.</div>
              {TOGGLE_OPTIONS.map((opt, i) => (
                <div key={opt.label} className={styles.toggleRow}>
                  <div className={styles.toggleInfo}>
                    <div className={styles.toggleLabel}>{opt.label}</div>
                    <div className={styles.toggleHint}>{opt.hint}</div>
                  </div>
                  <div className={cn(styles.toggle, toggles[i] && styles.on)} onClick={() => handleToggle(i)}>
                    <div className={styles.toggleKnob} />
                  </div>
                </div>
              ))}
              <div className={styles.fieldGroup} style={{ marginTop: 20 }}>
                <label className={styles.fieldLabel}>Langue de transcription</label>
                <select
                  className={styles.fieldSelect}
                  value={LANGUAGES[selectedLanguage]}
                  onChange={(e) => setSelectedLanguage(LANGUAGES.indexOf(e.target.value))}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang}>{lang}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <div className={styles.stepLabel}>Étape 6 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Récapitulatif</div>
              <div className={styles.stepDesc}>Vérifiez les paramètres avant de lancer l&apos;enregistrement.</div>
              <div className={styles.reviewCards}>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Type</div>
                  <div className={styles.reviewValue}>{MEETING_TYPES[selectedType].emoji} {MEETING_TYPES[selectedType].name}</div>
                </div>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Titre</div>
                  <div className={styles.reviewValue}>{title || '(non renseigné)'}</div>
                </div>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Date</div>
                  <div className={styles.reviewValue}>{date || '(non renseignée)'} à {time || '--:--'}</div>
                </div>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Participants</div>
                  <div className={styles.reviewValue}>
                    {participants.length > 0
                      ? `${participants.length} participant${participants.length > 1 ? 's' : ''} : ${participants.map((p) => p.name).join(', ')}`
                      : '(aucun participant)'}
                  </div>
                </div>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Modèle</div>
                  <div className={styles.reviewValue}>{TEMPLATES[selectedTemplate].name}</div>
                </div>
                <div className={styles.reviewCard}>
                  <div className={styles.reviewLabel}>Options</div>
                  <div className={styles.reviewValue}>{toggles.filter(Boolean).length} options activées · {LANGUAGES[selectedLanguage]}</div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        {step > 1 && <button className={styles.btnGhost} onClick={() => setStep((s) => s - 1)}>Précédent</button>}
        <span className={styles.stepCounter}>{step} / {TOTAL_STEPS}</span>
        {step < TOTAL_STEPS ? (
          <button className={styles.btnPrimary} onClick={() => setStep((s) => s + 1)}>
            Suivant
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 2l6 5-6 5" /></svg>
          </button>
        ) : (
          <button className={styles.btnSuccess} onClick={handleLaunch} disabled={isSubmitting}>
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="8" cy="8" r="6" /><circle cx="8" cy="8" r="2.5" fill="currentColor" /></svg>
            {isSubmitting ? 'Création...' : 'Lancer l\u0027enregistrement'}
          </button>
        )}
      </div>
    </div>
  );
}
