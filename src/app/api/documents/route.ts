import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapFolder, mapDocument } from '@/lib/services/documentMapper';

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const [folders, documents] = await Promise.all([
      prisma.folder.findMany({
        include: { _count: { select: { documents: true } } },
        orderBy: { name: 'asc' },
      }),
      prisma.document.findMany({
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return NextResponse.json({
      folders: folders.map(mapFolder),
      documents: documents.map(mapDocument),
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
