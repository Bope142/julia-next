import { NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';

/**
 * GET /api/dashboard
 * Returns real dashboard stats + recent activity from the database.
 */
export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    // ─── Stats from real data ────────────────────────
    const [
      totalReports,
      unreadReports,
      validatedReports,
      totalObservations,
      totalUsers,
      totalRecordings,
    ] = await Promise.all([
      prisma.report.count(),
      prisma.report.count({ where: { isUnread: true } }),
      prisma.report.count({ where: { status: 'validated' } }),
      prisma.reportObservation.count(),
      prisma.user.count(),
      prisma.recording.count(),
    ]);

    const stats = {
      totalCr: {
        label: 'Comptes rendus',
        value: totalReports,
        icon: '📄',
        iconBg: 'var(--accent-glow)',
        iconColor: 'var(--accent-light)',
      },
      thisWeek: {
        label: 'Non lus',
        value: unreadReports,
        icon: '🔔',
        iconBg: 'var(--orange-bg)',
        iconColor: 'var(--orange)',
      },
      pendingTasks: {
        label: 'Validés',
        value: validatedReports,
        icon: '✓',
        iconBg: 'var(--green-bg)',
        iconColor: 'var(--green)',
      },
      hoursRecorded: {
        label: 'Observations',
        value: totalObservations,
        icon: '💬',
        iconBg: 'var(--blue-bg)',
        iconColor: 'var(--blue)',
      },
    };

    // ─── Recent reports ──────────────────────────────
    const recentReports = await prisma.report.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        participants: true,
      },
    });

    const reports = recentReports.map((r) => ({
      id: r.id,
      title: r.title,
      type: r.type,
      status: r.status,
      date: r.date.toISOString(),
      duration: r.duration,
      participants: r.participants.map((p) => ({
        name: p.name,
        role: p.role,
        initials: p.initials,
        color: p.color,
      })),
      isUnread: r.isUnread,
      isFavorite: r.isFavorite,
    }));

    // ─── Recent activity (from notifications) ────────
    const recentNotifications = await prisma.notification.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      where: { userId: user.id },
    });

    const activities = recentNotifications.map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      description: n.description,
      timestamp: n.createdAt.toISOString(),
      iconBg: n.iconBg,
      iconColor: n.iconColor,
      actionLabel: n.actionLabel,
      actionHref: n.actionHref,
    }));

    return NextResponse.json({
      stats,
      reports,
      activities,
      meta: { totalUsers, totalRecordings },
    });
  } catch (err) {
    console.error('GET /api/dashboard error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
