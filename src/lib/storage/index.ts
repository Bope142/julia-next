import { mkdir, writeFile } from 'fs/promises';
import path from 'path';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');

/**
 * Saves a file to local storage.
 * In production, this should be replaced with S3/GCS.
 */
export async function saveFile(
  category: string,
  entityId: string,
  filename: string,
  buffer: Buffer,
): Promise<string> {
  const dir = path.join(UPLOAD_DIR, category, entityId);
  await mkdir(dir, { recursive: true });

  const filePath = path.join(dir, filename);
  await writeFile(filePath, buffer);

  // Return relative path for DB storage
  return `/uploads/${category}/${entityId}/${filename}`;
}

/**
 * Get the absolute path for a stored file.
 */
export function getFilePath(relativePath: string): string {
  return path.join(process.cwd(), relativePath);
}
