import { describe, it, expect, afterEach } from 'vitest';
import { saveFile, getFile, deleteFile, getFileSize } from '../storage';
import { unlink, rmdir } from 'fs/promises';
import path from 'path';

const TEST_CATEGORY = 'documents' as const;
const TEST_RECORDING_ID = 'test-recording-123';
const TEST_FILENAME = 'test-document.txt';
const TEST_CONTENT = Buffer.from('Hello, Julia! This is a test document.');

// Cleanup helper
const uploadDir = process.env.UPLOAD_DIR || '/tmp/julia-uploads';

afterEach(async () => {
  try {
    const filePath = path.join(uploadDir, TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME);
    await unlink(filePath).catch(() => {});
    await rmdir(path.join(uploadDir, TEST_CATEGORY, TEST_RECORDING_ID)).catch(() => {});
  } catch {
    // ignore cleanup errors
  }
});

describe('Storage Service', () => {
  it('saves and reads a file', async () => {
    const filePath = await saveFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME, TEST_CONTENT);
    expect(filePath).toContain(TEST_FILENAME);

    const content = await getFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME);
    expect(content.toString()).toBe(TEST_CONTENT.toString());
  });

  it('returns correct file size', async () => {
    await saveFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME, TEST_CONTENT);
    const size = await getFileSize(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME);
    expect(size).toBe(TEST_CONTENT.length);
  });

  it('deletes a file without error', async () => {
    await saveFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME, TEST_CONTENT);
    await deleteFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME);

    // Reading after delete should throw
    await expect(
      getFile(TEST_CATEGORY, TEST_RECORDING_ID, TEST_FILENAME),
    ).rejects.toThrow();
  });

  it('deleteFile does not throw for non-existent file', async () => {
    await expect(
      deleteFile(TEST_CATEGORY, 'nonexistent-id', 'nonexistent.txt'),
    ).resolves.not.toThrow();
  });
});
