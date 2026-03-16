import type { DocFolder, DocFile } from '@/lib/types';

export const MOCK_FOLDERS: DocFolder[] = [
  { id: 'f1', name: 'CODIR', count: 12, iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)' },
  { id: 'f2', name: 'Sprints', count: 24, iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)' },
  { id: 'f3', name: 'Clients', count: 8, iconBg: 'var(--green-bg)', iconColor: 'var(--green)' },
  { id: 'f4', name: 'Templates', count: 5, iconBg: 'var(--orange-bg)', iconColor: 'var(--orange)' },
];

export const MOCK_DOCUMENTS: DocFile[] = [
  {
    id: 'd1', name: 'Bilan T4 2025 — Export CR', ext: 'PDF', extLabel: 'Généré par Julia',
    subtitle: '', size: '2.4 MB', modified: "Aujourd'hui", author: 'Julia IA',
    authorInitials: 'JA', authorColor: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    tagColor: 'var(--red)', tagBg: 'var(--red-bg)',
    iconBg: 'var(--red-bg)', iconColor: 'var(--red)',
  },
  {
    id: 'd2', name: 'Plan Go-to-Market DE/ES', ext: 'DOCX', extLabel: 'Brouillon',
    subtitle: '', size: '1.1 MB', modified: 'Hier', author: 'Sophie Dubois',
    authorInitials: 'SD', authorColor: 'linear-gradient(135deg, #3b82f6, #06b6d4)',
    tagColor: 'var(--blue)', tagBg: 'var(--blue-bg)',
    iconBg: 'var(--blue-bg)', iconColor: 'var(--blue)',
  },
  {
    id: 'd3', name: 'Cahier des charges JULIA v3.0', ext: 'DOCX', extLabel: 'En cours',
    subtitle: '', size: '3.8 MB', modified: 'Hier', author: 'Marc Antoine',
    authorInitials: 'MA', authorColor: 'linear-gradient(135deg, #22c55e, #14b8a6)',
    tagColor: 'var(--blue)', tagBg: 'var(--blue-bg)',
    iconBg: 'var(--green-bg)', iconColor: 'var(--green)',
  },
  {
    id: 'd4', name: 'Fiches de poste — 15 recrutements', ext: 'PDF', extLabel: 'Final',
    subtitle: '', size: '890 KB', modified: '10 mars', author: 'Claire Fontaine',
    authorInitials: 'CF', authorColor: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    tagColor: 'var(--red)', tagBg: 'var(--red-bg)',
    iconBg: 'var(--purple-bg)', iconColor: 'var(--purple)',
  },
  {
    id: 'd5', name: 'Budget S1 2026 — Ventilation', ext: 'XLSX', extLabel: 'Brouillon',
    subtitle: '', size: '520 KB', modified: '9 mars', author: 'Nicolas Blanc',
    authorInitials: 'NB', authorColor: 'linear-gradient(135deg, #f59e0b, #f97316)',
    tagColor: 'var(--green)', tagBg: 'var(--green-bg)',
    iconBg: 'var(--orange-bg)', iconColor: 'var(--orange)',
  },
  {
    id: 'd6', name: 'Contrat Deepgram — Draft v2', ext: 'PDF', extLabel: 'En review',
    subtitle: '', size: '1.6 MB', modified: '8 mars', author: 'Julie Renard',
    authorInitials: 'JR', authorColor: 'linear-gradient(135deg, #14b8a6, #22c55e)',
    tagColor: 'var(--red)', tagBg: 'var(--red-bg)',
    iconBg: 'var(--teal-bg)', iconColor: 'var(--teal)',
  },
];
