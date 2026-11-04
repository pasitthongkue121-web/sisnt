import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['SUPERVISOR', 'FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const {
      scheduleId,
      assignmentId,
      actualDate,
      progressEvaluation,
      issuesFound,
      recommendations,
      studentStrengths,
      studentImprovements,
      nextFollowUpDate,
    } = body;

    if (!assignmentId || !progressEvaluation) {
      return NextResponse.json(
        { error: 'กรุณากรอกผลการติดตามความก้าวหน้าและการประเมิน' },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        student: { include: { user: true } },
        supervisor: { include: { user: true } },
        company: true,
        application: true,
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลการมอบหมาย' }, { status: 404 });
    }

    if (user.role === 'SUPERVISOR' && assignment.supervisorId !== user.supervisorId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์บันทึกผลนิเทศของนักศึกษาที่ไม่ได้ดูแล' }, { status: 403 });
    }

    const record = await prisma.supervisionRecord.create({
      data: {
        scheduleId: scheduleId || null,
        assignmentId,
        studentId: assignment.studentId,
        supervisorId: assignment.supervisorId,
        actualDate: actualDate ? new Date(actualDate) : new Date(),
        progressEvaluation,
        issuesFound,
        recommendations,
        studentStrengths,
        studentImprovements,
        nextFollowUpDate: nextFollowUpDate ? new Date(nextFollowUpDate) : null,
        status: 'FINALIZED',
      },
    });

    // If there is a schedule, mark it as COMPLETED (only for this assignment)
    if (scheduleId) {
      const schedule = await prisma.supervisionSchedule.findFirst({
        where: { id: scheduleId, assignmentId },
      });
      if (schedule) {
        await prisma.supervisionSchedule.update({
          where: { id: scheduleId },
          data: { status: 'COMPLETED' },
        });
      }
    }

    // Update application status to SUPERVISION_COMPLETED
    await prisma.application.update({
      where: { id: assignment.applicationId },
      data: { status: 'SUPERVISION_COMPLETED' },
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        recipientUserId: assignment.student.user.id,
        senderUserId: user.userId,
        type: 'SUPERVISION',
        title: 'อาจารย์นิเทศบันทึกผลการนิเทศแล้ว',
        message: 'ท่านสามารถดูผลการนิเทศและข้อเสนอแนะเพื่อนำไปพัฒนาการปฏิบัติงานได้ในระบบ',
        link: '/student/supervision',
      },
    });

    // Audit log
    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'RECORD_SUPERVISION_RESULT',
      entityType: 'SupervisionRecord',
      entityId: record.id,
      details: {
        student: assignment.student.firstName,
        company: assignment.company.companyName,
      },
    });

    return NextResponse.json({
      success: true,
      record,
      message: 'บันทึกผลการนิเทศและข้อเสนอแนะเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Supervision record error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการบันทึกผลการนิเทศ' }, { status: 500 });
  }
}
