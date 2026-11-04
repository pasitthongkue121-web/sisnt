import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    const where: any = {};
    if (search) {
      where.OR = [
        { actorName: { contains: search } },
        { action: { contains: search } },
        { entityType: { contains: search } },
      ];
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ logs });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED' || error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึง Audit Logs' }, { status: 403 });
    }
    console.error('Fetch audit logs error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึง Audit Logs' }, { status: 500 });
  }
}
