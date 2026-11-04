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

    if (user.role === 'SUPERVISOR') {
      if (!user.supervisorId) return NextResponse.json({ schedules: [] });
      where.supervisorId = user.supervisorId;
    } else if (user.role === 'STUDENT') {
      if (!user.studentId) return NextResponse.json({ schedules: [] });
      where.studentId = user.studentId;
    } else if (user.role === 'COMPANY') {
      if (!user.companyId) return NextResponse.json({ schedules: [] });
      where.companyId = user.companyId;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    const schedules = await prisma.supervisionSchedule.findMany({
      where,
      include: {
        student: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
        supervisor: {
          include: {
            user: { select: { id: true, name: true, phone: true } },
          },
        },
        company: true,
        assignment: true,
        records: true,
      },
      orderBy: { scheduledAt: 'asc' },
    });

    return NextResponse.json({ schedules });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch schedules error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลกำหนดการนิเทศ' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['SUPERVISOR', 'FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const {
      assignmentId,
      scheduledAt,
      supervisionType = 'ON_SITE',
      locationOrLink,
      description,
      notes,
    } = body;

    if (!assignmentId || !scheduledAt) {
      return NextResponse.json(
        { error: 'กรุณาระบุข้อมูลการมอบหมายและวันเวลานิเทศ' },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        student: { include: { user: true } },
        supervisor: { include: { user: true } },
        company: { include: { companyUsers: { include: { user: true } } } },
        application: true,
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลการมอบหมายงาน' }, { status: 404 });
    }

    // If supervisor is scheduling, check that it's their assignment
    if (user.role === 'SUPERVISOR' && assignment.supervisorId !== user.supervisorId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์สร้างกำหนดการให้นักศึกษาที่ตนเองไม่ได้ดูแล' }, { status: 403 });
    }

    const scheduleDate = new Date(scheduledAt);

    // Prevent duplicate exact overlapping time for this supervisor
    const existingConflict = await prisma.supervisionSchedule.findFirst({
      where: {
        supervisorId: assignment.supervisorId,
        scheduledAt: scheduleDate,
        status: { notIn: ['CANCELLED'] },
      },
    });

    if (existingConflict) {
      return NextResponse.json(
        { error: 'อาจารย์นิเทศมีกำหนดการอื่นในวันเวลาดังกล่าวแล้ว กรุณาเลือกช่วงเวลาอื่น' },
        { status: 400 }
      );
    }

    const schedule = await prisma.supervisionSchedule.create({
      data: {
        assignmentId,
        supervisorId: assignment.supervisorId,
        studentId: assignment.studentId,
        companyId: assignment.companyId,
        scheduledAt: scheduleDate,
        supervisionType,
        locationOrLink,
        status: 'SCHEDULED',
        description,
        notes,
        createdBy: user.name,
      },
    });

    // Update application status to SUPERVISION_SCHEDULED if it is ASSIGNED or IN_PROGRESS
    if (['ASSIGNED', 'IN_PROGRESS'].includes(assignment.application.status)) {
      await prisma.application.update({
        where: { id: assignment.applicationId },
        data: { status: 'SUPERVISION_SCHEDULED' },
      });
    }

    // Notify Student
    await prisma.notification.create({
      data: {
        recipientUserId: assignment.student.user.id,
        senderUserId: user.userId,
        type: 'SUPERVISION',
        title: 'แจ้งนัดหมายการนิเทศงาน',
        message: `มีกำหนดการนิเทศงาน (${supervisionType === 'ONLINE' ? 'ออนไลน์' : 'ณ สถานประกอบการ'}) ในวันที่ ${scheduleDate.toLocaleDateString('th-TH')}`,
        link: '/student/supervision',
      },
    });

    // Notify Company Contacts
    for (const cu of assignment.company.companyUsers) {
      await prisma.notification.create({
        data: {
          recipientUserId: cu.userId,
          senderUserId: user.userId,
          type: 'SUPERVISION',
          title: 'แจ้งกำหนดการนิเทศนักศึกษาฝึกงาน',
          message: `อาจารย์นิเทศขอนัดหมายนิเทศนักศึกษา ${assignment.student.firstName} ในวันที่ ${scheduleDate.toLocaleDateString('th-TH')}`,
          link: '/company/supervision',
        },
      });
    }

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'CREATE_SUPERVISION_SCHEDULE',
      entityType: 'SupervisionSchedule',
      entityId: schedule.id,
      details: {
        student: assignment.student.firstName,
        company: assignment.company.companyName,
        scheduledAt,
      },
    });

    return NextResponse.json({
      success: true,
      schedule,
      message: 'สร้างกำหนดการนิเทศและส่งการแจ้งเตือนเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Schedule creation error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างกำหนดการนิเทศ' }, { status: 500 });
  }
}
