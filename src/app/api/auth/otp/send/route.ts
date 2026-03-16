import { NextResponse } from 'next/server';
import { prisma, generateOtp, storeOtp, checkRateLimit, sendOtp } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    // Validate email format
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Email invalide' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check rate limit
    const allowed = await checkRateLimit(normalizedEmail);
    if (!allowed) {
      // Always return success to avoid leaking info
      return NextResponse.json({ success: true });
    }

    // Check if user exists and is active
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (user && user.status === 'active') {
      const otp = generateOtp();
      await storeOtp(normalizedEmail, otp);
      await sendOtp(normalizedEmail, otp);
    }

    // Always return success (don't leak user existence)
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('OTP send error:', err);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}
