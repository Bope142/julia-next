import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapRecording } from '@/lib/services/recordingMapper';

/**
 * GET /api/recordings?reportId=xxx
 * Récupère le recording associé à un report.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const reportId = request.nextUrl.searchParams.get('reportId');
    if (!reportId) {
      return NextResponse.json({ error: 'reportId requis' }, { status: 400 });
    }

    const recording = await prisma.recording.findUnique({
      where: { reportId },
    });

    if (!recording) {
      return NextResponse.json({ error: 'Recording introuvable' }, { status: 404 });
    }

    return NextResponse.json({ recording: mapRecording(recording) });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      meetingType,
      date,
      time,
      location,
      objective,
      template,
      language,
      options,
      participants,
    } = body;

    // Validate required fields
    if (!title || typeof title !== 'string') {
      return NextResponse.json({ error: 'Titre requis' }, { status: 400 });
    }
    if (!meetingType || typeof meetingType !== 'string') {
      return NextResponse.json({ error: 'Type de réunion requis' }, { status: 400 });
    }
    if (!date || typeof date !== 'string') {
      return NextResponse.json({ error: 'Date requise' }, { status: 400 });
    }
    if (!time || typeof time !== 'string') {
      return NextResponse.json({ error: 'Heure requise' }, { status: 400 });
    }
    if (!template || typeof template !== 'string') {
      return NextResponse.json({ error: 'Template requis' }, { status: 400 });
    }

    // Source type: 'audio' (default) or 'document'
    const sourceType = body.sourceType === 'document' ? 'document' : 'audio';

    const recording = await prisma.recording.create({
      data: {
        title,
        meetingType,
        date: new Date(date),
        time,
        location: location || null,
        objective: objective || null,
        template,
        language: language || 'fr',
        options: options || {},
        participants: participants || [],
        status: 'draft',
        sourceType,
        createdBy: user.id,
      },
    });

    return NextResponse.json({ recording: mapRecording(recording) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
