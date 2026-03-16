import { randomInt } from 'crypto';
import https from 'https';
import { redis } from './redis';

const OTP_LENGTH = parseInt(process.env.OTP_LENGTH || '6', 10);
const OTP_TTL = parseInt(process.env.OTP_TTL_SECONDS || '300', 10);
const MAX_ATTEMPTS = 5;

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || 'Julia <onboarding@resend.dev>';

/**
 * Generate a random OTP code (6 digits by default)
 */
export function generateOtp(): string {
  const min = Math.pow(10, OTP_LENGTH - 1);
  const max = Math.pow(10, OTP_LENGTH) - 1;
  return randomInt(min, max + 1).toString();
}

/**
 * Store OTP in Redis with TTL
 */
export async function storeOtp(email: string, otp: string): Promise<void> {
  const key = `otp:${email.toLowerCase()}`;
  await redis.set(key, otp, 'EX', OTP_TTL);
}

/**
 * Verify OTP against stored value. Deletes on success.
 */
export async function verifyOtp(email: string, otp: string): Promise<boolean> {
  const key = `otp:${email.toLowerCase()}`;
  const stored = await redis.get(key);

  if (!stored || stored !== otp) {
    // Increment attempt counter
    const attemptKey = `otp_attempts:${email.toLowerCase()}`;
    await redis.incr(attemptKey);
    await redis.expire(attemptKey, OTP_TTL);
    return false;
  }

  // OTP valid — clean up
  await redis.del(key);
  await redis.del(`otp_attempts:${email.toLowerCase()}`);
  return true;
}

/**
 * Check if email has exceeded max OTP verification attempts
 */
export async function checkRateLimit(email: string): Promise<boolean> {
  const attemptKey = `otp_attempts:${email.toLowerCase()}`;
  const attempts = await redis.get(attemptKey);
  return !attempts || parseInt(attempts, 10) < MAX_ATTEMPTS;
}

/**
 * Send OTP to user via Resend (or console.log in dev if no API key).
 */
export async function sendOtp(email: string, otp: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.log(`\n📧 OTP pour ${email}: ${otp}\n`);
    return;
  }

  // Use Node.js https with IPv4 forced (avoids IPv6 ETIMEDOUT on some networks)
  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 400px; margin: 0 auto; padding: 40px 24px;">
      <div style="font-size: 20px; font-weight: 700; color: #18181b; margin-bottom: 8px;">JULIA</div>
      <p style="color: #52525b; font-size: 15px; line-height: 1.6;">Voici votre code de connexion :</p>
      <div style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #18181b; background: #f4f4f5; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0;">
        ${otp}
      </div>
      <p style="color: #a1a1aa; font-size: 13px;">Ce code expire dans ${Math.floor(OTP_TTL / 60)} minutes. Si vous n'avez pas demand&eacute; ce code, ignorez cet email.</p>
    </div>
  `;

  const payload = JSON.stringify({
    from: FROM_EMAIL,
    to: email,
    subject: `Votre code Julia : ${otp}`,
    html: htmlBody,
  });

  const result = await new Promise<{ ok: boolean; status: number; body: string }>((resolve, reject) => {
    const req = https.request({
      hostname: 'api.resend.com',
      path: '/emails',
      method: 'POST',
      family: 4, // Force IPv4
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
      },
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => resolve({ ok: res.statusCode === 200, status: res.statusCode ?? 0, body }));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });

  if (!result.ok) {
    console.error('Resend error:', result.status, result.body);
    throw new Error('Impossible d\'envoyer le code de vérification');
  }

  console.log(`📧 OTP envoyé à ${email} via Resend`);
}
