'use server';

import { z } from 'zod';
import { reserveLoginAttempt } from '@/lib/login-throttle';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { credentialVersion, ADMIN_COOKIE_NAME, verifyPassword, signSession, type AdminSession } from '@/lib/auth';

const LoginSchema = z.object({
  email: z.string().max(320).email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(1024),
});

export type LoginState = {
  success?: boolean;
  requires2FA?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
};

export async function loginAdminAction(
  prevState: LoginState,
  formData: FormData
): Promise<LoginState> {
  // Configuration failure must not become an unhandled server-action exception.
  if (!process.env.NEXTAUTH_SECRET || !process.env.NEXTAUTH_SECRET.trim()) {
    console.error('[AUTH_CONFIG] NEXTAUTH_SECRET must be configured.');
    return {
      success: false,
      message: 'Sign-in is temporarily unavailable because server authentication is not configured. Please contact the site administrator.',
    };
  }

  const rawEmail = String(formData.get('email') || '').trim();
  const rawPassword = String(formData.get('password') || '');

  // 1. Zod Validation
  const validated = LoginSchema.safeParse({ email: rawEmail, password: rawPassword });
  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
      message: 'Please review your input credentials.',
    };
  }

  const email = rawEmail.toLowerCase();
  const password = rawPassword;

  let authenticatedUser: {
    credentialVersion: string;
    id: string;
    name: string;
    email: string;
    role: 'ADMIN' | 'EDITOR' | 'VIEWER';
  } | null = null;

  // 2. Authenticate against the saved account without masking a database outage.
  try {
    if (!await reserveLoginAttempt(email)) return { success: false, message: 'Too many sign-in attempts. Try again in 15 minutes.' };
    const dbUser = await prisma.user.findUnique({
      where: { email },
    });

    if (dbUser) {
      // Check against stored database hash
      let isMatch = await verifyPassword(password, dbUser.passwordHash);

      // Check the password hash is a real bcrypt hash (not an INVITE: placeholder)
      const isActivated = !dbUser.passwordHash.startsWith('INVITE:');

      if (isMatch && isActivated) {
        authenticatedUser = {
          credentialVersion: credentialVersion(dbUser.passwordHash),
          id: dbUser.id,
          name: dbUser.name || 'Team Member',
          email: dbUser.email,
          role: dbUser.role as 'ADMIN' | 'EDITOR' | 'VIEWER',
        };
      } else if (isMatch && !isActivated) {
        return {
          success: false,
          message: 'Your invitation is pending. Please check your email for the invitation link to activate your account.',
        };
      }
    }
  } catch {
    console.error('[AUTH] Database authentication unavailable.');
    return {
      success: false,
      message: 'Sign-in is temporarily unavailable because we could not verify your account. Please try again shortly. If this continues, contact the site administrator.',
    };
  }


  // 4. If credentials did not authenticate
  if (!authenticatedUser) {
    return {
      success: false,
      message: 'Invalid email or password. Please verify your credentials and try again.',
    };
  }

  // 5. Create HMAC-signed session cookie (edge and server safe)
  const sessionData: AdminSession = {
    credentialVersion: authenticatedUser.credentialVersion,
    id: authenticatedUser.id,
    name: authenticatedUser.name,
    email: authenticatedUser.email,
    role: authenticatedUser.role,
    twoFAVerified: false,
    loginTime: new Date().toISOString(),
  };

  const signedCookie = signSession(sessionData);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, signedCookie, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  });

  // 6. Non-blocking audit log
  try {
    await prisma.auditLog.create({
      data: {
        userId: authenticatedUser.id === 'founder-admin-harsimran' ? null : authenticatedUser.id,
        action: 'LOGIN',
        entityType: 'ADMIN_SESSION',
        details: `Successful admin login for ${authenticatedUser.email}`,
      },
    });
  } catch {
    // Non-blocking
  }

  return {
    success: true,
    message: 'Authenticated successfully. Redirecting to Admin Dashboard...',
  };
}

export async function logoutAdminAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE_NAME);
  redirect('/admin/login');
}
