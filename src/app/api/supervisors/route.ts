import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const department = searchParams.get('department');

    const where: any = { status: 'ACTIVE' };
    if (department && department !== 'ALL') {
      where.departmentName = department;
    }

    const supervisors = await prisma.supervisor.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            assignments: true,
            supervisionSchedules: true,
          },
        },
      },
      orderBy: { firstName: 'asc' },
    });

    return NextResponse.json({ supervisors });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch supervisors error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลอาจารย์นิเทศ' }, { status: 500 });
  }
}
