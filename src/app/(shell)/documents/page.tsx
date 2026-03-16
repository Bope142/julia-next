'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Topbar } from '@/components/shell/Topbar';
import { DocumentsPage } from '@/components/documents/DocumentsPage';
import { getFoldersAndDocuments } from '@/lib/services';
import type { DocFolder, DocFile } from '@/lib/types';
import styles from './documents.module.css';

export default function DocumentsPageRoute() {
  const router = useRouter();
  const [folders, setFolders] = useState<DocFolder[]>([]);
  const [documents, setDocuments] = useState<DocFile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getFoldersAndDocuments().then((data) => {
      setFolders(data.folders);
      setDocuments(data.documents);
      setLoading(false);
    });
  }, []);

  return (
    <>
      <Topbar
        title="Documents"
        actions={
          <>
            <button className={styles.topbarBtn} onClick={() => router.push('/document-studio')}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 12v3h12v-3M9 3v9m-4-4l4 4 4-4" />
              </svg>
              Importer
            </button>
            <button className={styles.topbarBtnPrimary} onClick={() => router.push('/document-studio')}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M7 2v10M2 7h10" />
              </svg>
              Nouveau
            </button>
          </>
        }
      />
      {loading ? (
        <div style={{ padding: '40px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Chargement...
        </div>
      ) : (
        <DocumentsPage folders={folders} documents={documents} />
      )}
    </>
  );
}
