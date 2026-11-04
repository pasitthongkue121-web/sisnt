import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import prisma from './prisma';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'sisnt-super-secure-production-ready-secret-key-2026-academics'
);

export const COOKIE_NAME = 'sisnt_session';

export interface UserSession {
  userId: string;
  email: string;
  name: string;
  role: string;
  studentId?: string;
  supervisorId?: string;
  companyId?: string;
}

export async function createSessionToken(payload: UserSession): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<UserSession | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserSession;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<UserSession | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  // Verify that the user still exists and is ACTIVE
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: {
      studentProfile: true,
      supervisorProfile: true,
      companyUsers: true,
    },
  });

  if (!user || user.status !== 'ACTIVE') {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    studentId: user.studentProfile?.id,
    supervisorId: user.supervisorProfile?.id,
    companyId: user.companyUsers?.[0]?.companyId,
  };
}

export async function requireAuth(allowedRoles?: string[]): Promise<UserSession> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    throw new Error('FORBIDDEN');
  }

  return user;
}
