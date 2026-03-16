import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';

/**
 * GET /api/reports/[id]/observations
 * Returns all observations for a report.
 */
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

    const observations = await prisma.reportObservation.findMany({
      where: { reportId: id },
      orderBy: { id: 'asc' },
    });

    return NextResponse.json({ observations });
  } catch (err) {
    console.error('GET observations error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * POST /api/reports/[id]/observations
 * Adds a new observation to a report.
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

    // Verify report exists
    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      return NextResponse.json({ error: 'Rapport introuvable' }, { status: 404 });
    }

    const body = await request.json();
    const { text, tag } = body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json({ error: 'Le texte est requis' }, { status: 400 });
    }

    // Validate tag
    const validTags = ['Suggestion', 'Attention', 'Validation', 'Question'];
    const finalTag = validTags.includes(tag) ? tag : 'Suggestion';
    const tagColorMap: Record<string, string> = {
      Suggestion: 'blue',
      Attention: 'orange',
      Validation: 'green',
      Question: 'purple',
    };

    const observation = await prisma.reportObservation.create({
      data: {
        author: `${user.firstName} ${user.lastName}`,
        authorInitials: user.initials,
        authorColor: user.avatarColor,
        time: 'À l\'instant',
        tag: finalTag,
        tagColor: tagColorMap[finalTag] || 'blue',
        text: text.trim(),
        reportId: id,
      },
    });

    return NextResponse.json({ observation }, { status: 201 });
  } catch (err) {
    console.error('POST observation error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * DELETE /api/reports/[id]/observations
 * Deletes an observation by obsId in query param.
 */
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;
    const url = new URL(request.url);
    const obsId = url.searchParams.get('obsId');

    if (!obsId) {
      return NextResponse.json({ error: 'obsId requis' }, { status: 400 });
    }

    // Verify observation belongs to this report
    const obs = await prisma.reportObservation.findFirst({
      where: { id: obsId, reportId: id },
    });
    if (!obs) {
      return NextResponse.json({ error: 'Observation introuvable' }, { status: 404 });
    }

    await prisma.reportObservation.delete({ where: { id: obsId } });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE observation error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
