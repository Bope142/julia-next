import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;

    const report = await prisma.report.findUnique({
      where: { id },
      select: { isFavorite: true },
    });

    if (!report) {
      return NextResponse.json({ error: 'Report introuvable' }, { status: 404 });
    }

    const updated = await prisma.report.update({
      where: { id },
      data: { isFavorite: !report.isFavorite },
      select: { id: true, isFavorite: true },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
