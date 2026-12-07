import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const studentId = searchParams.get('studentId');

    const where: any = {};

    if (user.role === 'STUDENT') {
      where.studentId = user.studentId;
    } else if (user.role === 'SUPERVISOR') {
      where.assignment = { supervisorId: user.supervisorId };
    } else if (user.role === 'COMPANY') {
      where.assignment = { companyId: user.companyId };
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (studentId && user.role !== 'STUDENT') {
      where.studentId = studentId;
    }

    const workLogs = await prisma.workLog.findMany({
      where,
      include: {
        student: {
          select: { id: true, studentCode: true, firstName: true, lastName: true, departmentName: true },
        },
        assignment: {
          include: {
            company: { select: { id: true, companyName: true, institutionType: true } },
            application: { select: { id: true, applicationNumber: true, programTrack: true, practicumCourse: true } },
          },
        },
      },
      orderBy: [{ logDate: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ workLogs });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการโหลดสมุดบันทึก' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['STUDENT']);
    const body = await request.json();
    const { assignmentId, logDate, weekNumber, workTitle, workDetail, hoursWorked, learningOutcome } = body;

    if (!workTitle?.trim() || !workDetail?.trim()) {
      return NextResponse.json({ error: 'กรุณากรอกหัวข้องานและรายละเอียดการปฏิบัติงาน' }, { status: 400 });
    }

    const parsedHours = Number(hoursWorked);
    if (isNaN(parsedHours) || parsedHours <= 0 || parsedHours > 24) {
      return NextResponse.json({ error: 'จำนวนชั่วโมงปฏิบัติงานต้องอยู่ระหว่าง 0.5 - 24 ชั่วโมง' }, { status: 400 });
    }

    // Find student's active assignment (if assignmentId omitted, find latest active assignment)
    const assignment = assignmentId
      ? await prisma.assignment.findFirst({
          where: { id: assignmentId, studentId: user.studentId },
          include: { supervisor: { include: { user: true } } },
        })
      : await prisma.assignment.findFirst({
          where: { studentId: user.studentId },
          orderBy: { createdAt: 'desc' },
          include: { supervisor: { include: { user: true } } },
        });

    if (!assignment) {
      return NextResponse.json(
        { error: 'ยังไม่พบข้อมูลการมอบหมายฝึกงาน/ฝึกสอน กรุณารอคณะอนุมัติและมอบหมายอาจารย์นิเทศ' },
        { status: 400 }
      );
    }

    const log = await prisma.workLog.create({
      data: {
        assignmentId: assignment.id,
        studentId: user.studentId!,
        logDate: logDate ? new Date(logDate) : new Date(),
        weekNumber: Number(weekNumber) || 1,
        workTitle: workTitle.trim(),
        workDetail: workDetail.trim(),
        hoursWorked: parsedHours,
        learningOutcome: learningOutcome?.trim() || null,
        status: 'PENDING',
      },
    });

    if (assignment.supervisor?.user?.id) {
      await prisma.notification.create({
        data: {
          recipientUserId: assignment.supervisor.user.id,
          senderUserId: user.userId,
          type: 'DOCUMENT',
          title: 'มีบันทึกการปฏิบัติงานใหม่รอตรวจสอบ',
          message: `${user.name} บันทึกสมุดปฏิบัติงานสัปดาห์ที่ ${log.weekNumber}: ${log.workTitle}`,
          link: '/supervisor/logbook',
        },
      });
    }

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'CREATE_WORK_LOG',
      entityType: 'WorkLog',
      entityId: log.id,
      details: { weekNumber: log.weekNumber, workTitle: log.workTitle },
    });

    return NextResponse.json({ success: true, workLog: log, message: 'บันทึกสมุดปฏิบัติงานเรียบร้อยแล้ว' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'ไม่สามารถบันทึกสมุดปฏิบัติงานได้' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth(['SUPERVISOR', 'COMPANY', 'FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const { id, status, supervisorNote, companyMentorNote } = body;

    if (!id) {
      return NextResponse.json({ error: 'กรุณาระบุรหัสบันทึก' }, { status: 400 });
    }

    const existing = await prisma.workLog.findUnique({
      where: { id },
      include: {
        assignment: true,
        student: { include: { user: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลสมุดบันทึก' }, { status: 404 });
    }

    if (user.role === 'SUPERVISOR' && existing.assignment.supervisorId !== user.supervisorId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ตรวจบันทึกของนักศึกษานอกการดูแล' }, { status: 403 });
    }
    if (user.role === 'COMPANY' && existing.assignment.companyId !== user.companyId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ตรวจบันทึกของนักศึกษาต่างสถานประกอบการ' }, { status: 403 });
    }

    const updateData: any = {};
    if (status && ['PENDING', 'APPROVED', 'REVISION_REQUIRED'].includes(status)) {
      updateData.status = status;
    }
    if (supervisorNote !== undefined) updateData.supervisorNote = supervisorNote;
    if (companyMentorNote !== undefined) updateData.companyMentorNote = companyMentorNote;

    const updated = await prisma.workLog.update({
      where: { id },
      data: updateData,
    });

    if (existing.student?.user?.id) {
      await prisma.notification.create({
        data: {
          recipientUserId: existing.student.user.id,
          senderUserId: user.userId,
          type: 'DOCUMENT',
          title:
            updated.status === 'APPROVED'
              ? 'สมุดบันทึกการปฏิบัติงานได้รับการรับรองแล้ว'
              : 'สมุดบันทึกการปฏิบัติงานมีข้อเสนอแนะเพิ่มเติม',
          message: `สัปดาห์ที่ ${existing.weekNumber}: ${existing.workTitle}`,
          link: '/student/logbook',
        },
      });
    }

    return NextResponse.json({ success: true, workLog: updated, message: 'อัปเดตผลการตรวจบันทึกเรียบร้อยแล้ว' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปเดตสมุดบันทึก' }, { status: 500 });
  }
}
