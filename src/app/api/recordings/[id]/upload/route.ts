import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';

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

    const existing = await prisma.recording.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Recording introuvable' }, { status: 404 });
    }

    // Must be in 'recording' status to upload
    if (existing.status !== 'recording') {
      return NextResponse.json(
        { error: `Upload impossible : statut actuel "${existing.status}", attendu "recording"` },
        { status: 400 },
      );
    }

    const body = await request.json();
    const { duration, fileSize } = body;

    if (typeof duration !== 'number' || duration <= 0) {
      return NextResponse.json({ error: 'Durée invalide' }, { status: 400 });
    }

    const updated = await prisma.recording.update({
      where: { id },
      data: {
        status: 'uploaded',
        duration,
        fileSize: typeof fileSize === 'string' ? fileSize : `${Math.round(duration * 0.08)} MB`,
        fileUrl: '/audio/placeholder.webm',
      },
    });

    return NextResponse.json({ recording: mapRecording(updated) });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
