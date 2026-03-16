import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';

/**
 * GET /api/admin/dashboard
 * Returns real admin analytics stats from the database.
 */
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }
    if (user.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    // ─── KPIs from real data ────────────────────────
    const [
      totalReports,
      totalUsers,
      totalRecordings,
      totalObservations,
      validatedReports,
      activeUsers,
    ] = await Promise.all([
      prisma.report.count(),
      prisma.user.count(),
      prisma.recording.count(),
      prisma.reportObservation.count(),
      prisma.report.count({ where: { status: 'validated' } }),
      prisma.user.count({ where: { status: 'active' } }),
    ]);

    const kpis = [
      { label: 'Comptes rendus', value: totalReports, change: '', changePositive: true },
      { label: 'Utilisateurs', value: totalUsers, change: '', changePositive: true },
      { label: 'Enregistrements', value: totalRecordings, change: '', changePositive: true },
      { label: 'Observations', value: totalObservations, change: '', changePositive: true },
    ];

    // ─── Report type distribution ───────────────────
    const reportsByType = await prisma.report.groupBy({
      by: ['type'],
      _count: true,
    });
    const typeDistribution = reportsByType.map((r) => ({
      label: r.type || 'Autre',
      count: r._count,
    }));

    // ─── Top users (by report count) ────────────────
    const topUsersRaw = await prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        initials: true,
        avatarColor: true,
      },
    });
    // Count reports per user via recordings
    const topUsers = topUsersRaw.map((u) => ({
      name: `${u.firstName} ${u.lastName}`,
      initials: u.initials,
      color: u.avatarColor,
      count: 0, // Will be enriched when reports have userId
    }));

    // ─── Recent activity (from notifications) ───────
    const recentNotifications = await prisma.notification.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
    });
    const activities = recentNotifications.map((n) => ({
      id: n.id,
      text: n.title,
      time: n.createdAt.toISOString(),
      iconType: 'check',
      iconBg: n.iconBg || 'var(--accent-glow)',
      iconColor: n.iconColor || 'var(--accent-light)',
    }));

    return NextResponse.json({
      kpis,
      typeDistribution,
      topUsers,
      activities,
      meta: { totalReports, totalUsers, validatedReports, activeUsers },
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
