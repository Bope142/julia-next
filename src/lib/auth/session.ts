import { randomUUID } from 'crypto';
import { cookies } from 'next/headers';
import { redis } from './redis';

const SESSION_TTL = parseInt(process.env.SESSION_TTL_SECONDS || '604800', 10); // 7 days
const COOKIE_NAME = 'julia_session';

/**
 * Create a new session for a user. Stores token in Redis.
 */
export async function createSession(userId: string): Promise<string> {
  const token = randomUUID();
  await redis.set(`session:${token}`, userId, 'EX', SESSION_TTL);
  return token;
}

/**
 * Get the userId associated with a session token.
 */
export async function getSession(token: string): Promise<string | null> {
  return redis.get(`session:${token}`);
}

/**
 * Delete a session from Redis.
 */
export async function deleteSession(token: string): Promise<void> {
  await redis.del(`session:${token}`);
}

/**
 * Set the session cookie on the response.
 */
export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL,
    secure: process.env.NODE_ENV === 'production',
  });
}

/**
 * Clear the session cookie.
 */
export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Get the session token from the request cookie.
 */
export async function getSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}
