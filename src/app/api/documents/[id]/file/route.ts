import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// Streams an uploaded document from the database, with the same access rules
// as the documents list: students see their own, companies see their
// applicants', supervisors see their assigned students', faculty see all.
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireAuth();

    const doc = await prisma.document.findUnique({
      where: { id: params.id },
      include: {
        file: true,
        application: { select: { companyId: true } },
      },
    });

    if (!doc) {
      return NextResponse.json({ error: 'ไม่พบเอกสาร' }, { status: 404 });
    }

    let allowed = false;
    if (user.role === 'FACULTY' || user.role === 'SUPER_ADMIN') {
      allowed = true;
    } else if (user.role === 'STUDENT') {
      allowed = !!user.studentId && doc.studentId === user.studentId;
    } else if (user.role === 'COMPANY') {
      allowed = !!user.companyId && doc.application?.companyId === user.companyId;
    } else if (user.role === 'SUPERVISOR' && user.supervisorId) {
      const assignment = await prisma.assignment.findFirst({
        where: { supervisorId: user.supervisorId, studentId: doc.studentId },
        select: { id: true },
      });
      allowed = !!assignment;
    }

    if (!allowed) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงเอกสารนี้' }, { status: 403 });
    }

    if (!doc.file) {
      return NextResponse.json({ error: 'ไม่พบไฟล์ของเอกสารนี้ในระบบ' }, { status: 404 });
    }

    const safeName = encodeURIComponent(doc.originalName);
    return new NextResponse(Buffer.from(doc.file.data), {
      headers: {
        'Content-Type': doc.mimeType,
        'Content-Length': String(doc.file.data.length),
        'Content-Disposition': `inline; filename*=UTF-8''${safeName}`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Download document error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการเปิดเอกสาร' }, { status: 500 });
  }
}
