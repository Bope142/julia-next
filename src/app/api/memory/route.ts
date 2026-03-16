import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';
import { getMemoryStats } from '@/lib/services/memory';
import { indexAllExisting } from '@/lib/services/memory';

/**
 * GET /api/memory — Stats de la mémoire documentaire
 */
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const stats = await getMemoryStats();
    return NextResponse.json(stats);
  } catch (err) {
    console.error('Memory stats error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * POST /api/memory — Réindexer toute la mémoire
 */
export async function POST() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const result = await indexAllExisting();
    return NextResponse.json({
      message: 'Indexation terminée',
      indexed: result,
    });
  } catch (err) {
    console.error('Memory reindex error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
