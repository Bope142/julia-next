import type { CrType } from '@/lib/types';

export const COVER_GRADIENTS: Record<CrType, string> = {
  strategique: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(168,85,247,0.15))',
  quotidien: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(14,184,166,0.15))',
  hebdo: 'linear-gradient(135deg, rgba(14,184,166,0.2), rgba(59,130,246,0.15))',
  operationnel: 'linear-gradient(135deg, rgba(245,158,11,0.2), rgba(239,68,68,0.15))',
  partenaire: 'linear-gradient(135deg, rgba(34,197,94,0.2), rgba(20,184,166,0.15))',
  fondateur: 'linear-gradient(135deg, rgba(236,72,153,0.2), rgba(168,85,247,0.15))',
};

export const TYPE_EMOJIS: Record<CrType, string> = {
  strategique: '📊',
  quotidien: '📋',
  hebdo: '📊',
  operationnel: '⚙️',
  partenaire: '🤝',
  fondateur: '🚀',
};

export const TAG_COLORS: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'var(--blue-bg)', text: 'var(--blue)' },
  orange: { bg: 'var(--orange-bg)', text: 'var(--orange)' },
  green: { bg: 'var(--green-bg)', text: 'var(--green)' },
  purple: { bg: 'var(--purple-bg)', text: 'var(--purple)' },
};
