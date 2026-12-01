import crypto from 'crypto';
import { prisma } from './prisma';

// Shared PostgreSQL storage, with a transaction lock so concurrent instances
// cannot all pass the limit. No plaintext email addresses are stored.
export async function reserveLoginAttempt(email: string): Promise<boolean> {
  const key = crypto.createHash('sha256').update(email).digest('hex');
  return prisma.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))`;
    const where = { action: 'LOGIN_ATTEMPT', entityType: 'AUTH_THROTTLE', entityId: key,
      timestamp: { gt: new Date(Date.now() - 15 * 60 * 1000) } };
    if (await tx.auditLog.count({ where }) >= 5) return false;
    await tx.auditLog.create({ data: { action: 'LOGIN_ATTEMPT', entityType: 'AUTH_THROTTLE', entityId: key } });
    return true;
  });
}
