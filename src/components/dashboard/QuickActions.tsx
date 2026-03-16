import Link from 'next/link';
import { MicrophoneIcon, DocumentIcon, FolderIcon, AgentIcon } from '@/icons';
import styles from './QuickActions.module.css';

const actions = [
  {
    label: 'Enregistrer une reunion',
    desc: 'Demarrer un enregistrement audio avec transcription en direct.',
    href: '/recorder',
    icon: <MicrophoneIcon size={18} />,
    iconBg: 'var(--blue-bg)',
    iconColor: 'var(--blue)',
  },
  {
    label: 'Importer un document',
    desc: 'Generer un CR a partir d\'un PDF, DOCX ou fichier texte.',
    href: '/document-studio',
    icon: <DocumentIcon size={18} />,
    iconBg: 'var(--purple-bg)',
    iconColor: 'var(--purple)',
  },
  {
    label: 'Gerer les documents',
    desc: 'Organiser, analyser et consulter vos dossiers.',
    href: '/documents',
    icon: <FolderIcon size={18} />,
    iconBg: 'var(--green-bg)',
    iconColor: 'var(--green)',
  },
  {
    label: 'Parler a Julia',
    desc: 'Posez une question a l\'agent intelligent sur vos reunions et documents.',
    href: '/agent',
    icon: <AgentIcon size={18} />,
    iconBg: 'var(--accent-glow)',
    iconColor: 'var(--accent-light)',
  },
];

export function QuickActions() {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div className={styles.title}>Actions rapides</div>
      </div>
      <div className={styles.grid}>
        {actions.map((action) => (
          <Link key={action.href} href={action.href} className={styles.action}>
            <div
              className={styles.actionIcon}
              style={{ background: action.iconBg, color: action.iconColor }}
            >
              {action.icon}
            </div>
            <div className={styles.label}>{action.label}</div>
            <div className={styles.desc}>{action.desc}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
