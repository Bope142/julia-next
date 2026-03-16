import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';
import { extractTextFromDocument } from '@/lib/services/ai/textExtractionService';
import { saveFile } from '@/lib/storage';

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB
const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'txt'];

/**
 * POST /api/recordings/[id]/upload-document
 *
 * Upload un document (PDF, DOCX, TXT), extrait son texte,
 * et met à jour le recording avec les informations du document.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;

    // Fetch recording
    const existing = await prisma.recording.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Recording introuvable' }, { status: 404 });
    }

    // Validate status and source type
    if (existing.status !== 'draft') {
      return NextResponse.json(
        { error: `Upload impossible : statut actuel "${existing.status}", attendu "draft"` },
        { status: 400 },
      );
    }

    if (existing.sourceType !== 'document') {
      return NextResponse.json(
        { error: 'Ce recording n\'est pas de type "document"' },
        { status: 400 },
      );
    }

    // Parse FormData
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Fichier trop volumineux (${Math.round(file.size / 1024 / 1024)}MB). Maximum : 20MB.` },
        { status: 400 },
      );
    }

    // Get file extension
    const originalName = file.name || 'document';
    const ext = originalName.split('.').pop()?.toLowerCase() || '';

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { error: `Format non supporté : "${ext}". Formats acceptés : PDF, DOCX, TXT.` },
        { status: 400 },
      );
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save file to storage
    const filePath = await saveFile('documents', id, `document.${ext}`, buffer);

    // Extract text
    const extractionResult = await extractTextFromDocument(buffer, ext);

    // Update recording in DB
    const updated = await prisma.recording.update({
      where: { id },
      data: {
        status: 'uploaded',
        sourceDocumentName: originalName,
        sourceDocumentExt: ext,
        sourceDocumentUrl: filePath,
        sourceText: extractionResult.text,
        sourceTextLength: extractionResult.charCount,
      },
    });

    return NextResponse.json({
      recording: mapRecording(updated),
      extraction: {
        charCount: extractionResult.charCount,
        wordCount: extractionResult.wordCount,
        pageCount: extractionResult.pageCount,
      },
    });
  } catch (err) {
    console.error('Upload document error:', err);
    const message = err instanceof Error ? err.message : 'Erreur serveur';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
