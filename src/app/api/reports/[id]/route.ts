import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';
import { mapReportToDetail } from '@/lib/services/reportMapper';

export async function GET(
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
      include: {
        participants: true,
        sections: { orderBy: { number: 'asc' } },
        observations: true,
        validators: true,
      },
    });

    if (!report) {
      return NextResponse.json({ error: 'Report introuvable' }, { status: 404 });
    }

    return NextResponse.json({
      report: mapReportToDetail(report),
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Only allow specific fields to be updated
    const allowedFields = ['isFavorite', 'isUnread', 'status'];
    const updateData: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (field in body) {
        updateData[field] = body[field];
      }
    }

    const report = await prisma.report.update({
      where: { id },
      data: updateData,
      include: {
        participants: true,
        sections: { orderBy: { number: 'asc' } },
        observations: true,
        validators: true,
      },
    });

    return NextResponse.json({
      report: mapReportToDetail(report),
    });
  } catch {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
