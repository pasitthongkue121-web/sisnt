import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const academicYear = searchParams.get('academicYear');
    const search = searchParams.get('search');

    // Build Prisma query condition based on RBAC
    const where: any = {};

    if (user.role === 'STUDENT') {
      if (!user.studentId) {
        return NextResponse.json({ applications: [] });
      }
      where.studentId = user.studentId;
    } else if (user.role === 'COMPANY') {
      if (!user.companyId) {
        return NextResponse.json({ applications: [] });
      }
      where.companyId = user.companyId;
      // Company can only see applications that are at least PENDING_COMPANY or beyond
      where.status = {
        in: [
          'PENDING_COMPANY',
          'COMPANY_ACCEPTED',
          'COMPANY_REJECTED',
          'APPROVED',
          'ASSIGNED',
          'IN_PROGRESS',
          'SUPERVISION_SCHEDULED',
          'SUPERVISION_COMPLETED',
          'COMPLETED',
        ],
      };
    } else if (user.role === 'SUPERVISOR') {
      if (!user.supervisorId) {
        return NextResponse.json({ applications: [] });
      }
      // Supervisor can see applications where they are assigned
      where.assignment = {
        supervisorId: user.supervisorId,
      };
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (academicYear) {
      where.academicYear = academicYear;
    }

    if (search) {
      where.OR = [
        { applicationNumber: { contains: search } },
        { departmentOrPosition: { contains: search } },
        {
          student: {
            OR: [
              { firstName: { contains: search } },
              { lastName: { contains: search } },
              { studentCode: { contains: search } },
            ],
          },
        },
        {
          company: {
            companyName: { contains: search },
          },
        },
      ];
    }

    const applications = await prisma.application.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentCode: true,
            prefix: true,
            firstName: true,
            lastName: true,
            program: true,
            phone: true,
            gpa: true,
          },
        },
        company: {
          select: {
            id: true,
            companyName: true,
            province: true,
            contactPerson: true,
            phone: true,
          },
        },
        assignment: {
          include: {
            supervisor: {
              select: {
                id: true,
                prefix: true,
                firstName: true,
                lastName: true,
                phone: true,
              },
            },
          },
        },
        documents: {
          select: {
            id: true,
            documentType: true,
            fileName: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ applications });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch applications error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำร้อง' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['STUDENT']);
    if (!user.studentId) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลโปรไฟล์นักศึกษา' }, { status: 400 });
    }

    const body = await request.json();
    const {
      companyId,
      academicYear = '2569',
      semester = '1',
      programTrack = 'COOP',
      practicumCourse,
      departmentOrPosition,
      startDate,
      endDate,
      description,
      jobOutline,
      isDraft = false,
    } = body;

    if (!companyId || !departmentOrPosition || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน' },
        { status: 400 }
      );
    }

    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);
    if (isNaN(parsedStart.getTime()) || isNaN(parsedEnd.getTime()) || parsedStart >= parsedEnd) {
      return NextResponse.json(
        { error: 'วันสิ้นสุดการฝึกงานต้องอยู่หลังวันเริ่มต้นการฝึกงาน' },
        { status: 400 }
      );
    }

    // Check if student already has active application
    const existingActive = await prisma.application.findFirst({
      where: {
        studentId: user.studentId,
        academicYear,
        semester,
        status: {
          notIn: ['CANCELLED', 'REJECTED'],
        },
      },
    });

    if (existingActive && !isDraft) {
      return NextResponse.json(
        {
          error: `ท่านได้ยื่นคำร้องสำหรับภาคเรียนที่ ${semester}/${academicYear} แล้ว (${existingActive.applicationNumber})`,
        },
        { status: 400 }
      );
    }

    // Generate unique application number reliably
    const existingApps = await prisma.application.findMany({
      where: { academicYear },
      select: { applicationNumber: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    let maxSeq = 0;
    for (const app of existingApps) {
      const match = app.applicationNumber.match(/SISNT-\d{4}-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    }
    const totalCount = await prisma.application.count({ where: { academicYear } });
    const baseSeq = Math.max(maxSeq, totalCount);

    let newApplication = null;
    let seqAttempt = baseSeq + 1;
    let applicationNumber = `SISNT-${academicYear}-${String(seqAttempt).padStart(4, '0')}`;

    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        newApplication = await prisma.application.create({
          data: {
            applicationNumber,
            studentId: user.studentId,
            companyId,
            academicYear,
            semester,
            programTrack: ['TEACHER_PRACTICUM', 'INTERNSHIP', 'COOP'].includes(programTrack) ? programTrack : 'COOP',
            practicumCourse: practicumCourse || null,
            departmentOrPosition,
            startDate: parsedStart,
            endDate: parsedEnd,
            description,
            jobOutline: jobOutline || null,
            status: isDraft ? 'DRAFT' : 'SUBMITTED',
            submittedAt: isDraft ? null : new Date(),
          },
          include: {
            company: true,
            student: true,
          },
        });
        break;
      } catch (err: any) {
        if (err.code === 'P2002' && attempt < 4) {
          seqAttempt++;
          applicationNumber = `SISNT-${academicYear}-${String(seqAttempt).padStart(4, '0')}`;
        } else {
          throw err;
        }
      }
    }

    if (!newApplication) {
      return NextResponse.json({ error: 'ไม่สามารถสร้างคำร้องได้ กรุณาลองใหม่อีกครั้ง' }, { status: 500 });
    }

    // Notify Faculty
    const facultyUsers = await prisma.user.findMany({
      where: { role: 'FACULTY', status: 'ACTIVE' },
    });

    for (const faculty of facultyUsers) {
      await prisma.notification.create({
        data: {
          recipientUserId: faculty.id,
          senderUserId: user.userId,
          type: 'APPLICATION',
          title: 'มีคำร้องขอฝึกงานใหม่',
          message: `${user.name} ได้ยื่นคำร้องขอฝึกงานที่ ${newApplication.company.companyName} (${applicationNumber})`,
          link: `/faculty/applications/${newApplication.id}`,
        },
      });
    }

    // Audit log
    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: isDraft ? 'CREATE_DRAFT_APPLICATION' : 'SUBMIT_APPLICATION',
      entityType: 'Application',
      entityId: newApplication.id,
      details: {
        applicationNumber,
        company: newApplication.company.companyName,
        status: newApplication.status,
      },
    });

    return NextResponse.json({
      success: true,
      application: newApplication,
      message: isDraft
        ? 'บันทึกแบบร่างคำร้องเรียบร้อยแล้ว'
        : 'ยื่นคำร้องขอฝึกงานเรียบร้อยแล้ว คณะจะทำการตรวจสอบเอกสารต่อไป',
    });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED' || error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการยื่นคำร้อง' }, { status: 403 });
    }
    console.error('Create application error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างคำร้อง' }, { status: 500 });
  }
}
