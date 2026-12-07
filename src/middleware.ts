import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'sisnt-super-secure-production-ready-secret-key-2026-academics'
);

const COOKIE_NAME = 'sisnt_session';

interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: string;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Protected route prefixes
  const protectedPrefixes = ['/student', '/supervisor', '/company', '/faculty', '/forms'];
  const matchedPrefix = protectedPrefixes.find((p) => pathname.startsWith(p));

  if (!matchedPrefix) {
    return NextResponse.next();
  }

  const token = request.cookies.get(COOKIE_NAME)?.value;

  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const user = payload as unknown as SessionPayload;

    // Check role matches prefix
    if (pathname.startsWith('/student') && user.role !== 'STUDENT') {
      return getRoleRedirect(user.role, request);
    }

    if (pathname.startsWith('/supervisor') && user.role !== 'SUPERVISOR') {
      return getRoleRedirect(user.role, request);
    }

    if (pathname.startsWith('/company') && user.role !== 'COMPANY') {
      return getRoleRedirect(user.role, request);
    }

    if (
      pathname.startsWith('/faculty') &&
      user.role !== 'FACULTY' &&
      user.role !== 'SUPER_ADMIN'
    ) {
      return getRoleRedirect(user.role, request);
    }

    return NextResponse.next();
  } catch (err) {
    // Invalid/expired token
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'session_expired');
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(COOKIE_NAME);
    return response;
  }
}

function getRoleRedirect(role: string, request: NextRequest) {
  switch (role) {
    case 'STUDENT':
      return NextResponse.redirect(new URL('/student/dashboard', request.url));
    case 'SUPERVISOR':
      return NextResponse.redirect(new URL('/supervisor/dashboard', request.url));
    case 'COMPANY':
      return NextResponse.redirect(new URL('/company/dashboard', request.url));
    case 'FACULTY':
    case 'SUPER_ADMIN':
      return NextResponse.redirect(new URL('/faculty/dashboard', request.url));
    default:
      return NextResponse.redirect(new URL('/login', request.url));
  }
}

export const config = {
  matcher: ['/student/:path*', '/supervisor/:path*', '/company/:path*', '/faculty/:path*'],
};
