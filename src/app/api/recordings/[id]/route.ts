import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';

// Valid status transitions
const VALID_TRANSITIONS: Record<string, string[]> = {
  draft: ['recording', 'uploaded'], // 'uploaded' for document source (skip 'recording')
  recording: ['uploaded'],
  uploaded: ['processing'],
  processing: ['completed', 'failed'],
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;

    const recording = await prisma.recording.findUnique({
      where: { id },
    });

    if (!recording) {
      return NextResponse.json({ error: 'Recording introuvable' }, { status: 404 });
    }

    return NextResponse.json({ recording: mapRecording(recording) });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(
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

    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    // Status transition validation
    if (body.status && typeof body.status === 'string') {
      const allowed = VALID_TRANSITIONS[existing.status] || [];
      if (!allowed.includes(body.status)) {
        return NextResponse.json(
          { error: `Transition invalide : ${existing.status} → ${body.status}` },
          { status: 400 },
        );
      }
      updateData.status = body.status;
    }

    // Optional fields
    if (typeof body.duration === 'number') {
      updateData.duration = body.duration;
    }
    if (typeof body.fileUrl === 'string') {
      updateData.fileUrl = body.fileUrl;
    }
    if (typeof body.fileSize === 'string') {
      updateData.fileSize = body.fileSize;
    }
    if (typeof body.reportId === 'string') {
      updateData.reportId = body.reportId;
    }

    const updated = await prisma.recording.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ recording: mapRecording(updated) });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
