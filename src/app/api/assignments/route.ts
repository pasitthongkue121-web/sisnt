import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const academicYear = searchParams.get('academicYear');
    const supervisorId = searchParams.get('supervisorId');

    const where: any = {};

    if (user.role === 'SUPERVISOR') {
      if (!user.supervisorId) return NextResponse.json({ assignments: [] });
      where.supervisorId = user.supervisorId;
    } else if (user.role === 'STUDENT') {
      if (!user.studentId) return NextResponse.json({ assignments: [] });
      where.studentId = user.studentId;
    } else if (user.role === 'COMPANY') {
      if (!user.companyId) return NextResponse.json({ assignments: [] });
      where.companyId = user.companyId;
    }

    if (academicYear) {
      where.academicYear = academicYear;
    }

    if (supervisorId && (user.role === 'FACULTY' || user.role === 'SUPER_ADMIN')) {
      where.supervisorId = supervisorId;
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: {
        student: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true } },
          },
        },
        supervisor: {
          include: {
            user: { select: { id: true, name: true, email: true, phone: true } },
          },
        },
        company: true,
        application: true,
        schedules: {
          orderBy: { scheduledAt: 'asc' },
        },
        records: {
          orderBy: { actualDate: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ assignments });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch assignments error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลการมอบหมาย' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const { applicationId, supervisorId, notes } = body;

    if (!applicationId || !supervisorId) {
      return NextResponse.json(
        { error: 'กรุณาระบุคำร้องและอาจารย์นิเทศที่ต้องการมอบหมาย' },
        { status: 400 }
      );
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        student: { include: { user: true } },
        company: true,
      },
    });

    if (!application) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลคำร้อง' }, { status: 404 });
    }

    const supervisor = await prisma.supervisor.findUnique({
      where: { id: supervisorId },
      include: { user: true },
    });

    if (!supervisor) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลอาจารย์นิเทศ' }, { status: 404 });
    }

    const assignment = await prisma.assignment.upsert({
      where: { applicationId },
      update: {
        supervisorId,
        assignedDate: new Date(),
        assignedBy: user.name,
        notes,
        status: 'ACTIVE',
      },
      create: {
        applicationId,
        studentId: application.studentId,
        supervisorId,
        companyId: application.companyId,
        academicYear: application.academicYear,
        semester: application.semester,
        assignedDate: new Date(),
        assignedBy: user.name,
        notes,
        status: 'ACTIVE',
      },
    });

    // Update application status to ASSIGNED if it was APPROVED
    if (application.status === 'APPROVED') {
      await prisma.application.update({
        where: { id: applicationId },
        data: { status: 'ASSIGNED' },
      });
    }

    // Notify Supervisor
    await prisma.notification.create({
      data: {
        recipientUserId: supervisor.user.id,
        senderUserId: user.userId,
        type: 'APPLICATION',
        title: 'มอบหมายนักศึกษาในความดูแล',
        message: `ท่านได้รับมอบหมายให้นิเทศนักศึกษา ${application.student.firstName} ${application.student.lastName} ณ ${application.company.companyName}`,
        link: `/supervisor/students/${application.studentId}`,
      },
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        recipientUserId: application.student.user.id,
        senderUserId: user.userId,
        type: 'APPLICATION',
        title: 'แต่งตั้งอาจารย์นิเทศแล้ว',
        message: `คณะได้มอบหมายให้ ${supervisor.prefix || ''} ${supervisor.firstName} ${supervisor.lastName} เป็นอาจารย์นิเทศของท่าน`,
        link: `/student/applications/${applicationId}`,
      },
    });

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'ASSIGN_SUPERVISOR',
      entityType: 'Assignment',
      entityId: assignment.id,
      details: {
        applicationNumber: application.applicationNumber,
        supervisor: `${supervisor.firstName} ${supervisor.lastName}`,
        student: `${application.student.firstName} ${application.student.lastName}`,
      },
    });

    return NextResponse.json({ success: true, assignment, message: 'มอบหมายอาจารย์นิเทศเรียบร้อยแล้ว' });
  } catch (error: any) {
    console.error('Assignment error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการมอบหมายอาจารย์นิเทศ' }, { status: 500 });
  }
}
