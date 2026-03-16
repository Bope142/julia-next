import { MOCK_FOLDERS, MOCK_DOCUMENTS } from '@/lib/mock/documents';
import type { DocFolder, DocFile } from '@/lib/types';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export async function getFolders(): Promise<DocFolder[]> {
  if (USE_API) {
    const res = await fetch('/api/documents');
    if (!res.ok) return [];
    const data = await res.json();
    return data.folders;
  }
  return MOCK_FOLDERS;
}

export async function getDocuments(): Promise<DocFile[]> {
  if (USE_API) {
    const res = await fetch('/api/documents');
    if (!res.ok) return [];
    const data = await res.json();
    return data.documents;
  }
  return MOCK_DOCUMENTS;
}

export async function getFoldersAndDocuments(): Promise<{ folders: DocFolder[]; documents: DocFile[] }> {
  if (USE_API) {
    const res = await fetch('/api/documents');
    if (!res.ok) return { folders: [], documents: [] };
    return res.json();
  }
  return { folders: MOCK_FOLDERS, documents: MOCK_DOCUMENTS };
}
