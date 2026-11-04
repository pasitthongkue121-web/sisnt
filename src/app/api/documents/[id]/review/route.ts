import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth(['FACULTY', 'SUPERVISOR', 'SUPER_ADMIN']);
    const { id } = params;
    const body = await request.json();
    const { status, reviewComment } = body;

    if (!['APPROVED', 'REJECTED', 'REVISION_REQUESTED'].includes(status)) {
      return NextResponse.json({ error: 'สถานะการตรวจเอกสารไม่ถูกต้อง' }, { status: 400 });
    }

    const doc = await prisma.document.findUnique({
      where: { id },
      include: {
        student: { include: { user: true } },
        application: true,
      },
    });

    if (!doc) {
      return NextResponse.json({ error: 'ไม่พบเอกสาร' }, { status: 404 });
    }

    // Role-based Access Control: Supervisor can only review documents for their assigned students
    if (user.role === 'SUPERVISOR') {
      const assignment = await prisma.assignment.findFirst({
        where: {
          supervisorId: user.supervisorId,
          studentId: doc.studentId,
        },
      });

      if (!assignment) {
        return NextResponse.json(
          { error: 'ไม่มีสิทธิ์ตรวจเอกสารของนักศึกษานอกการดูแล' },
          { status: 403 }
        );
      }
    }

    const updatedDoc = await prisma.document.update({
      where: { id },
      data: {
        status,
        reviewedBy: user.name,
        reviewComment: reviewComment || null,
        reviewedAt: new Date(),
      },
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        recipientUserId: doc.student.user.id,
        senderUserId: user.userId,
        type: 'DOCUMENT',
        title:
          status === 'APPROVED'
            ? 'เอกสารถูกต้องและได้รับการอนุมัติแล้ว'
            : status === 'REVISION_REQUESTED'
            ? 'เอกสารต้องได้รับการแก้ไข'
            : 'เอกสารไม่ผ่านการตรวจสอบ',
        message: `${doc.originalName}: ${reviewComment || status}`,
        link: '/student/documents',
      },
    });

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'REVIEW_DOCUMENT',
      entityType: 'Document',
      entityId: id,
      details: { status, reviewComment },
    });

    return NextResponse.json({
      success: true,
      document: updatedDoc,
      message: 'บันทึกผลการตรวจสอบเอกสารเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Review document error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการตรวจสอบเอกสาร' }, { status: 500 });
  }
}
