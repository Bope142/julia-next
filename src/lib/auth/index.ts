import { prisma } from './prisma';
import { getSessionToken, getSession } from './session';

export { prisma } from './prisma';
export { redis } from './redis';
export { generateOtp, storeOtp, verifyOtp, checkRateLimit, sendOtp } from './otp';
export {
  createSession,
  getSession,
  deleteSession,
  setSessionCookie,
  clearSessionCookie,
  getSessionToken,
} from './session';

/**
 * Get the authenticated user from the session cookie.
 * Returns null if not authenticated.
 */
export async function getAuthenticatedUser() {
  const token = await getSessionToken();
  if (!token) return null;

  const userId = await getSession(token);
  if (!userId) return null;

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  return user;
}
