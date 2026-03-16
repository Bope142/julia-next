'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { createRecording, uploadDocument } from '@/lib/services/recordingService';
import styles from './DocumentStudioWizard.module.css';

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

const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt'];
const MAX_FILE_SIZE_MB = 20;
const TOTAL_STEPS = 4;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function getFileIcon(ext: string): string {
  switch (ext) {
    case 'pdf': return '\u{1F4D5}';
    case 'docx': return '\u{1F4D8}';
    case 'txt': return '\u{1F4DD}';
    default: return '\u{1F4C4}';
  }
}

export function DocumentStudioWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Dynamic participants
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');
  const [newParticipantRole, setNewParticipantRole] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const today = new Date().toISOString().split('T')[0];

  // Form fields as state (persist across step changes)
  const [docTitle, setDocTitle] = useState('');
  const [docDate, setDocDate] = useState(today);
  const [docObjective, setDocObjective] = useState('');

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

  const handleParticipantKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddParticipant();
    }
  };

  const validateFile = useCallback((file: File): string | null => {
    const ext = '.' + (file.name.split('.').pop()?.toLowerCase() || '');
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return `Format non supporté : "${ext}". Formats acceptés : PDF, DOCX, TXT.`;
    }
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      return `Fichier trop volumineux (${formatFileSize(file.size)}). Maximum : ${MAX_FILE_SIZE_MB} Mo.`;
    }
    return null;
  }, []);

  const handleFileSelect = useCallback((file: File) => {
    const error = validateFile(file);
    if (error) {
      setUploadError(error);
      setSelectedFile(null);
      return;
    }
    setUploadError(null);
    setSelectedFile(file);
  }, [validateFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleLaunch = async () => {
    if (isSubmitting || !selectedFile) return;

    if (!docTitle.trim()) {
      setUploadError('Veuillez saisir un titre pour le document.');
      setStep(2);
      return;
    }

    setIsSubmitting(true);
    setUploadError(null);

    try {
      // 1. Create recording with sourceType: 'document'
      const recording = await createRecording({
        title: docTitle.trim(),
        meetingType: MEETING_TYPES[selectedType].key,
        date: docDate || today,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        template: 'Analyse de document',
        language: 'fr',
        options: {
          transcription: false,
          diarization: false,
          decisionDetection: true,
          markers: true,
          confidential: false,
          video: false,
        },
        participants: participants.map((p) => ({
          name: p.name,
          role: p.role,
          initials: p.initials,
          color: p.color,
        })),
        sourceType: 'document',
      });

      // 2. Upload document
      await uploadDocument(recording.id, selectedFile);

      // 3. Redirect to generating page
      router.push(`/cr-generating?id=${recording.id}&source=document`);
    } catch (err) {
      console.error('Erreur import document:', err);
      setUploadError(err instanceof Error ? err.message : "Erreur lors de l'import du document");
      setIsSubmitting(false);
    }
  };

  const fileExt = selectedFile?.name.split('.').pop()?.toLowerCase() || '';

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
              <div className={styles.stepLabel}>{'É'}tape 1 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Type de document</div>
              <div className={styles.stepDesc}>Sélectionnez le type de réunion ou de document pour adapter le modèle de compte rendu.</div>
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
              <div className={styles.stepLabel}>{'É'}tape 2 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Informations générales</div>
              <div className={styles.stepDesc}>Renseignez les informations de base pour le compte rendu.</div>
              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Titre du compte rendu</label>
                  <input className={styles.fieldInput} placeholder="Ex: Analyse rapport Q4, CR réunion produit..." value={docTitle} onChange={(e) => setDocTitle(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Date</label>
                  <input className={styles.fieldInput} type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Objectif / Contexte</label>
                  <textarea className={styles.fieldTextarea} placeholder="Décrivez le contexte du document ou l'objectif de l'analyse..." value={docObjective} onChange={(e) => setDocObjective(e.target.value)} />
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className={styles.stepLabel}>{'É'}tape 3 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Participants</div>
              <div className={styles.stepDesc}>Ajoutez les personnes concernées par ce document (optionnel).</div>

              {/* Add participant form */}
              <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                <input
                  className={styles.fieldInput}
                  placeholder="Nom du participant"
                  value={newParticipantName}
                  onChange={(e) => setNewParticipantName(e.target.value)}
                  onKeyDown={handleParticipantKeyDown}
                  style={{ flex: 2 }}
                />
                <input
                  className={styles.fieldInput}
                  placeholder="Rôle (optionnel)"
                  value={newParticipantRole}
                  onChange={(e) => setNewParticipantRole(e.target.value)}
                  onKeyDown={handleParticipantKeyDown}
                  style={{ flex: 1 }}
                />
                <button
                  className={styles.btnPrimary}
                  onClick={handleAddParticipant}
                  disabled={!newParticipantName.trim()}
                  style={{ padding: '0 16px', whiteSpace: 'nowrap' }}
                >
                  + Ajouter
                </button>
              </div>

              {/* Participants list */}
              {participants.length > 0 ? (
                <div className={styles.chips}>
                  {participants.map((p, i) => (
                    <div key={i} className={styles.chip}>
                      <div className={styles.chipAvatar} style={{ background: p.color }}>{p.initials}</div>
                      <span className={styles.chipName}>{p.name}</span>
                      <span className={styles.chipRole}>{p.role}</span>
                      <button className={styles.chipRemove} onClick={() => handleRemoveParticipant(i)}>&times;</button>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: 14 }}>
                  Aucun participant ajouté. Vous pouvez continuer sans participants.
                </div>
              )}
            </>
          )}

          {step === 4 && (
            <>
              <div className={styles.stepLabel}>{'É'}tape 4 sur {TOTAL_STEPS}</div>
              <div className={styles.stepTitle}>Import du document</div>
              <div className={styles.stepDesc}>Glissez-déposez ou sélectionnez votre document (PDF, DOCX, TXT).</div>

              {/* Drop zone */}
              <div
                className={cn(styles.dropZone, isDragOver && styles.dragOver, selectedFile && styles.hasFile)}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className={styles.fileInput}
                  onChange={handleFileInputChange}
                />

                {selectedFile ? (
                  <div className={styles.filePreview}>
                    <div className={styles.fileIcon}>{getFileIcon(fileExt)}</div>
                    <div className={styles.fileInfo}>
                      <div className={styles.fileName}>{selectedFile.name}</div>
                      <div className={styles.fileMeta}>
                        {fileExt.toUpperCase()} &middot; {formatFileSize(selectedFile.size)}
                      </div>
                    </div>
                    <button
                      className={styles.fileRemove}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFile(null);
                        setUploadError(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4l8 8M12 4l-8 8" /></svg>
                    </button>
                  </div>
                ) : (
                  <div className={styles.dropContent}>
                    <div className={styles.dropIcon}>
                      <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                        <path d="M12 16V4m0 0L8 8m4-4l4 4" />
                        <path d="M20 16.7V19a2 2 0 01-2 2H6a2 2 0 01-2-2v-2.3" />
                      </svg>
                    </div>
                    <div className={styles.dropText}>
                      Glissez votre fichier ici ou <span className={styles.dropLink}>parcourir</span>
                    </div>
                    <div className={styles.dropHint}>PDF, DOCX ou TXT &middot; 20 Mo maximum</div>
                  </div>
                )}
              </div>

              {uploadError && (
                <div className={styles.errorBox}>
                  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4m0 4h.01" />
                  </svg>
                  {uploadError}
                </div>
              )}

              {/* Formats info */}
              <div className={styles.formatsInfo}>
                <div className={styles.formatItem}>
                  <span className={styles.formatIcon}>{'\u{1F4D5}'}</span>
                  <span className={styles.formatLabel}>PDF</span>
                  <span className={styles.formatDesc}>Documents, rapports, présentations</span>
                </div>
                <div className={styles.formatItem}>
                  <span className={styles.formatIcon}>{'\u{1F4D8}'}</span>
                  <span className={styles.formatLabel}>DOCX</span>
                  <span className={styles.formatDesc}>Documents Word, notes de réunion</span>
                </div>
                <div className={styles.formatItem}>
                  <span className={styles.formatIcon}>{'\u{1F4DD}'}</span>
                  <span className={styles.formatLabel}>TXT</span>
                  <span className={styles.formatDesc}>Texte brut, transcriptions manuelles</span>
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
          <button
            className={styles.btnSuccess}
            onClick={handleLaunch}
            disabled={isSubmitting || !selectedFile}
          >
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="10" />
            </svg>
            {isSubmitting ? 'Analyse en cours...' : "Lancer l'analyse"}
          </button>
        )}
      </div>
    </div>
  );
}
