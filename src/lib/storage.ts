import { writeFile, mkdir, readFile, unlink, stat } from 'fs/promises';
import path from 'path';

/**
 * Local file storage service.
 * Files are stored under UPLOAD_DIR (default: /tmp/julia-uploads).
 *
 * In production, replace this module with an S3-compatible implementation
 * (same interface: saveFile, getFile, deleteFile, getFileUrl).
 */
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/tmp/julia-uploads';

export type StorageCategory = 'audio' | 'documents';

function getFilePath(category: StorageCategory, recordingId: string, filename: string): string {
  return path.join(UPLOAD_DIR, category, recordingId, filename);
}

/**
 * Save a file to local storage. Returns the relative path.
 */
export async function saveFile(
  category: StorageCategory,
  recordingId: string,
  filename: string,
  data: Buffer,
): Promise<string> {
  const dir = path.join(UPLOAD_DIR, category, recordingId);
  await mkdir(dir, { recursive: true });
  const filePath = getFilePath(category, recordingId, filename);
  await writeFile(filePath, data);
  return filePath;
}

/**
 * Read a file from local storage.
 */
export async function getFile(
  category: StorageCategory,
  recordingId: string,
  filename: string,
): Promise<Buffer> {
  const filePath = getFilePath(category, recordingId, filename);
  return readFile(filePath);
}

/**
 * Delete a file from local storage.
 */
export async function deleteFile(
  category: StorageCategory,
  recordingId: string,
  filename: string,
): Promise<void> {
  const filePath = getFilePath(category, recordingId, filename);
  try {
    await unlink(filePath);
  } catch {
    // Ignore if file doesn't exist
  }
}

/**
 * Get file info (size in bytes).
 */
export async function getFileSize(
  category: StorageCategory,
  recordingId: string,
  filename: string,
): Promise<number> {
  const filePath = getFilePath(category, recordingId, filename);
  const stats = await stat(filePath);
  return stats.size;
}

/**
 * Get the local URL/path for a file (for serving or download).
 */
export function getFileUrl(
  category: StorageCategory,
  recordingId: string,
  filename: string,
): string {
  return getFilePath(category, recordingId, filename);
}
