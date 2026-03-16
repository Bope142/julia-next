import type { DocFolder, DocFile } from '@/lib/types';

/**
 * Map a Prisma Folder (with _count) to the frontend DocFolder type.
 */
export function mapFolder(f: {
  id: string;
  name: string;
  iconBg: string;
  iconColor: string;
  _count: { documents: number };
}): DocFolder {
  return {
    id: f.id,
    name: f.name,
    count: f._count.documents,
    iconBg: f.iconBg,
    iconColor: f.iconColor,
  };
}

/**
 * Map a Prisma Document to the frontend DocFile type.
 */
export function mapDocument(d: {
  id: string;
  name: string;
  ext: string;
  extLabel: string;
  size: string;
  author: string;
  authorInitials: string;
  authorColor: string;
  tagColor: string;
  tagBg: string;
  iconBg: string;
  iconColor: string;
  createdAt: Date;
}): DocFile {
  return {
    id: d.id,
    name: d.name,
    ext: d.ext,
    extLabel: d.extLabel,
    subtitle: '',
    size: d.size,
    modified: formatModifiedDate(d.createdAt),
    author: d.author,
    authorInitials: d.authorInitials,
    authorColor: d.authorColor,
    tagColor: d.tagColor,
    tagBg: d.tagBg,
    iconBg: d.iconBg,
    iconColor: d.iconColor,
  };
}

/**
 * Format a date as a relative modified string in French.
 */
function formatModifiedDate(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays}j`;

  // Format: "10 mars"
  const day = date.getDate();
  const months = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  return `${day} ${months[date.getMonth()]}`;
}
