'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SearchIcon, FolderIcon, DocumentIcon } from '@/icons';
import { cn } from '@/lib/utils';
import type { DocFolder, DocFile } from '@/lib/types';
import styles from './DocumentsPage.module.css';

const FILTERS = ['Tous', 'PDF', 'Documents', 'Exports CR'];

interface Props {
  folders: DocFolder[];
  documents: DocFile[];
}

export function DocumentsPage({ folders, documents }: Props) {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState(0);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  return (
    <>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrap}>
          <SearchIcon size={16} className={styles.searchIcon} />
          <input className={styles.searchInput} placeholder="Rechercher un document..." />
        </div>
        {FILTERS.map((f, i) => (
          <button
            key={f}
            className={cn(styles.filterChip, activeFilter === i && styles.active)}
            onClick={() => setActiveFilter(i)}
          >
            {f}
          </button>
        ))}
        <div className={styles.viewToggle}>
          <button className={cn(styles.viewBtn, viewMode === 'list' && styles.active)} onClick={() => setViewMode('list')}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h10M2 7h10M2 11h10" /></svg>
          </button>
          <button className={cn(styles.viewBtn, viewMode === 'grid' && styles.active)} onClick={() => setViewMode('grid')}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="1" width="5" height="5" rx="1" /><rect x="8" y="1" width="5" height="5" rx="1" /><rect x="1" y="8" width="5" height="5" rx="1" /><rect x="8" y="8" width="5" height="5" rx="1" /></svg>
          </button>
        </div>
      </div>

      {/* Folders */}
      <div className={styles.sectionLabel}>
        Dossiers <span className={styles.sectionCount}>· {folders.length} dossiers</span>
      </div>
      <div className={styles.foldersRow}>
        {folders.map((folder) => (
          <div key={folder.id} className={styles.folderCard}>
            <div className={styles.folderIcon} style={{ background: folder.iconBg, color: folder.iconColor }}>
              <FolderIcon size={20} />
            </div>
            <div>
              <div className={styles.folderName}>{folder.name}</div>
              <div className={styles.folderCount}>{folder.count} fichiers</div>
            </div>
          </div>
        ))}
      </div>

      {/* Documents Table */}
      <div className={styles.sectionLabel}>
        Documents récents <span className={styles.sectionCount}>· {documents.length} documents</span>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Type</th>
            <th>Taille</th>
            <th>Modifié</th>
            <th>Créé par</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => (
            <tr key={doc.id}>
              <td>
                <div className={styles.docCell}>
                  <div className={styles.docIcon} style={{ background: doc.iconBg, color: doc.iconColor }}>
                    <DocumentIcon size={16} />
                  </div>
                  <div>
                    <div className={styles.docName}>{doc.name}</div>
                    <div className={styles.docSub}>{doc.ext} · {doc.extLabel}</div>
                  </div>
                </div>
              </td>
              <td>
                <span className={styles.docTag} style={{ background: doc.tagBg, color: doc.tagColor }}>
                  {doc.ext}
                </span>
              </td>
              <td style={{ color: 'var(--text-secondary)' }}>{doc.size}</td>
              <td style={{ color: 'var(--text-secondary)' }}>{doc.modified}</td>
              <td>
                <div className={styles.authorCell}>
                  <div className={styles.authorAvatar} style={{ background: doc.authorColor }}>{doc.authorInitials}</div>
                  {doc.author}
                </div>
              </td>
              <td>
                <div className={styles.docActions}>
                  <button className={styles.docActionBtn}>
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><path d="M8.5 1.5l2 2L4 10H2V8z" /></svg>
                  </button>
                  <button className={styles.docActionBtn}>
                    <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="7" cy="3" r="1" /><circle cx="7" cy="7" r="1" /><circle cx="7" cy="11" r="1" /></svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Upload Zone */}
      <div
        className={styles.uploadZone}
        onClick={() => router.push('/document-studio')}
        onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onDrop={(e) => { e.preventDefault(); e.stopPropagation(); router.push('/document-studio'); }}
        style={{ cursor: 'pointer' }}
      >
        <div className={styles.uploadIcon}>
          <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 28V12M14 18l6-6 6 6" /><path d="M6 28h28" /></svg>
        </div>
        <div className={styles.uploadTitle}>Glissez vos fichiers ici</div>
        <div className={styles.uploadDesc}>ou cliquez pour parcourir · PDF, DOCX, TXT</div>
      </div>
    </>
  );
}
