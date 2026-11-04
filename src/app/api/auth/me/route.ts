import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    const unreadNotifications = await prisma.notification.count({
      where: {
        recipientUserId: session.userId,
        readAt: null,
      },
    });

    return NextResponse.json({
      authenticated: true,
      user: session,
      unreadNotifications,
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
