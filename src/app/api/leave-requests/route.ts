import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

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

    const leaveRequests = await prisma.leaveRequest.findMany({
      where,
      include: {
        student: {
          select: { id: true, studentCode: true, firstName: true, lastName: true, departmentName: true },
        },
        assignment: {
          include: {
            company: { select: { id: true, companyName: true } },
            application: { select: { id: true, applicationNumber: true, programTrack: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ leaveRequests });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการโหลดข้อมูลใบลา' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['STUDENT']);
    const body = await request.json();
    const { assignmentId, leaveType, startDate, endDate, reason } = body;

    if (!['SICK', 'PERSONAL'].includes(leaveType)) {
      return NextResponse.json({ error: 'ประเภทการลาไม่ถูกต้อง (SICK หรือ PERSONAL)' }, { status: 400 });
    }
    if (!startDate || !endDate || !reason?.trim()) {
      return NextResponse.json({ error: 'กรุณากรอกวันที่ลาและเหตุผลการลาให้ครบถ้วน' }, { status: 400 });
    }

    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);
    if (isNaN(parsedStart.getTime()) || isNaN(parsedEnd.getTime()) || parsedStart > parsedEnd) {
      return NextResponse.json({ error: 'ช่วงวันที่ลาไม่ถูกต้อง (วันสิ้นสุดต้องไม่ก่อนวันเริ่มต้น)' }, { status: 400 });
    }

    const diffMs = parsedEnd.getTime() - parsedStart.getTime();
    const totalDays = Math.max(1, Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1);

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
        { error: 'ยังไม่พบข้อมูลการมอบหมายฝึกงาน/ฝึกสอน ไม่สามารถยื่นใบลาได้' },
        { status: 400 }
      );
    }

    const leave = await prisma.leaveRequest.create({
      data: {
        assignmentId: assignment.id,
        studentId: user.studentId!,
        leaveType,
        startDate: parsedStart,
        endDate: parsedEnd,
        totalDays,
        reason: reason.trim(),
        status: 'PENDING',
      },
    });

    if (assignment.supervisor?.user?.id) {
      await prisma.notification.create({
        data: {
          recipientUserId: assignment.supervisor.user.id,
          senderUserId: user.userId,
          type: 'APPLICATION',
          title: `คำขอ${leaveType === 'SICK' ? 'ลาป่วย' : 'ลากิจ'}ใหม่ (${totalDays} วัน)`,
          message: `${user.name} ยื่นใบลา: ${reason.trim()}`,
          link: '/supervisor/logbook',
        },
      });
    }

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'SUBMIT_LEAVE_REQUEST',
      entityType: 'LeaveRequest',
      entityId: leave.id,
      details: { leaveType, totalDays },
    });

    return NextResponse.json({ success: true, leaveRequest: leave, message: 'ส่งใบลาเรียบร้อยแล้ว' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'ไม่สามารถยื่นใบลาได้' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth(['SUPERVISOR', 'COMPANY', 'FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const { id, status, reviewComment } = body;

    if (!id || !['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'ข้อมูลการพิจารณาใบลาไม่ถูกต้อง' }, { status: 400 });
    }

    const existing = await prisma.leaveRequest.findUnique({
      where: { id },
      include: {
        assignment: true,
        student: { include: { user: true } },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลใบลา' }, { status: 404 });
    }

    if (user.role === 'SUPERVISOR' && existing.assignment.supervisorId !== user.supervisorId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์พิจารณาใบลาของนักศึกษานอกการดูแล' }, { status: 403 });
    }
    if (user.role === 'COMPANY' && existing.assignment.companyId !== user.companyId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์พิจารณาใบลาของนักศึกษาต่างสถานประกอบการ' }, { status: 403 });
    }

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: {
        status,
        approvedBy: user.name,
        reviewComment: reviewComment?.trim() || null,
      },
    });

    if (existing.student?.user?.id) {
      await prisma.notification.create({
        data: {
          recipientUserId: existing.student.user.id,
          senderUserId: user.userId,
          type: 'APPLICATION',
          title: status === 'APPROVED' ? 'ใบลาได้รับการอนุมัติแล้ว' : 'ใบลาไม่ได้รับการอนุมัติ',
          message: `เหตุผล: ${reviewComment || (status === 'APPROVED' ? 'อนุมัติตามเสนอ' : 'ไม่อนุมัติ')}`,
          link: '/student/logbook',
        },
      });
    }

    return NextResponse.json({ success: true, leaveRequest: updated, message: 'บันทึกผลการพิจารณาใบลาเรียบร้อยแล้ว' });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการพิจารณาใบลา' }, { status: 500 });
  }
}
