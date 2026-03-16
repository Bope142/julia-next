import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser, prisma } from '@/lib/auth';

/**
 * GET /api/admin/users
 * List all users. Admin only.
 */
export async function GET() {
  try {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });

    // Compute stats
    const total = users.length;
    const active = users.filter((u) => u.status === 'active').length;
    const pending = users.filter((u) => u.status === 'pending').length;
    const admins = users.filter((u) => u.role === 'admin').length;

    return NextResponse.json({ users, stats: { total, active, pending, admins } });
  } catch (err) {
    console.error('GET /api/admin/users error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

/**
 * POST /api/admin/users
 * Create a new user. Admin only.
 */
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getAuthenticatedUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }
    if (currentUser.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await request.json();
    const { firstName, lastName, email, role, title, status } = body;

    // Validation
    if (!firstName || !lastName || !email) {
      return NextResponse.json({ error: 'Prénom, nom et email sont requis' }, { status: 400 });
    }

    // Check email uniqueness
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ error: 'Un utilisateur avec cet email existe déjà' }, { status: 409 });
    }

    // Generate initials and avatar color
    const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#a855f7'];
    const avatarColor = colors[Math.floor(Math.random() * colors.length)];

    const user = await prisma.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.toLowerCase().trim(),
        role: role || 'member',
        status: status || 'active',
        title: title || null,
        initials,
        avatarColor,
      },
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/users error:', err);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
