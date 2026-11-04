import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const { id } = params;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        student: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        company: true,
        assignment: {
          include: {
            supervisor: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                  },
                },
              },
            },
            schedules: {
              orderBy: { scheduledAt: 'asc' },
            },
            records: {
              orderBy: { actualDate: 'desc' },
            },
            evaluations: true,
          },
        },
        documents: {
          orderBy: { uploadedAt: 'desc' },
        },
      },
    });

    if (!application) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลคำร้อง' }, { status: 404 });
    }

    // RBAC validation
    if (user.role === 'STUDENT' && application.studentId !== user.studentId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงคำร้องนี้' }, { status: 403 });
    }

    if (user.role === 'COMPANY' && application.companyId !== user.companyId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงคำร้องนี้' }, { status: 403 });
    }

    if (
      user.role === 'SUPERVISOR' &&
      application.assignment?.supervisorId !== user.supervisorId
    ) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงคำร้องนี้' }, { status: 403 });
    }

    return NextResponse.json({ application });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED' || error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการเข้าถึง' }, { status: 403 });
    }
    console.error('Fetch application detail error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลคำร้อง' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const { id } = params;
    const body = await request.json();

    const application = await prisma.application.findUnique({
      where: { id },
      include: { student: true },
    });

    if (!application) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลคำร้อง' }, { status: 404 });
    }

    // If Student is updating: only allowed if DRAFT or REVISION_REQUIRED
    if (user.role === 'STUDENT') {
      if (application.studentId !== user.studentId) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์แก้ไขคำร้องนี้' }, { status: 403 });
      }

      if (!['DRAFT', 'REVISION_REQUIRED'].includes(application.status)) {
        return NextResponse.json(
          { error: 'ไม่สามารถแก้ไขคำร้องที่อยู่ในสถานะนี้ได้' },
          { status: 400 }
        );
      }

      const {
        departmentOrPosition,
        startDate,
        endDate,
        description,
        isSubmit = false,
      } = body;

      const updateData: any = {};
      if (departmentOrPosition) updateData.departmentOrPosition = departmentOrPosition;
      if (startDate) updateData.startDate = new Date(startDate);
      if (endDate) updateData.endDate = new Date(endDate);
      if (description !== undefined) updateData.description = description;

      const effectiveStart = startDate ? new Date(startDate) : application.startDate;
      const effectiveEnd = endDate ? new Date(endDate) : application.endDate;
      if (effectiveStart >= effectiveEnd) {
        return NextResponse.json(
          { error: 'วันสิ้นสุดการฝึกงานต้องอยู่หลังวันเริ่มต้นการฝึกงาน' },
          { status: 400 }
        );
      }

      if (isSubmit) {
        updateData.status = 'SUBMITTED';
        updateData.submittedAt = new Date();

        // Notify Faculty
        const facultyUsers = await prisma.user.findMany({
          where: { role: 'FACULTY', status: 'ACTIVE' },
        });

        const isRevision = application.status === 'REVISION_REQUIRED';
        for (const faculty of facultyUsers) {
          await prisma.notification.create({
            data: {
              recipientUserId: faculty.id,
              senderUserId: user.userId,
              type: 'APPLICATION',
              title: isRevision ? 'นักศึกษาส่งคำร้องที่แก้ไขแล้ว' : 'มีคำร้องขอฝึกงานใหม่ส่งเข้ามา',
              message: `${application.student.firstName} ${application.student.lastName} (${application.applicationNumber}) ${isRevision ? 'ได้ส่งคำร้องที่แก้ไขเรียบร้อยแล้ว' : 'ได้ยื่นคำร้องขอฝึกงาน'}`,
              link: `/faculty/applications/${id}`,
            },
          });
        }
      }

      const updated = await prisma.application.update({
        where: { id },
        data: updateData,
      });

      await logAuditAction({
        actorUserId: user.userId,
        actorName: user.name,
        actorRole: user.role,
        action: isSubmit ? 'RESUBMIT_APPLICATION' : 'UPDATE_APPLICATION',
        entityType: 'Application',
        entityId: id,
        details: { status: updated.status },
      });

      return NextResponse.json({
        success: true,
        application: updated,
        message: isSubmit ? 'ส่งคำร้องที่แก้ไขแล้วเรียบร้อย' : 'บันทึกข้อมูลเรียบร้อย',
      });
    }

    // If Faculty is updating
    if (user.role === 'FACULTY' || user.role === 'SUPER_ADMIN') {
      const updated = await prisma.application.update({
        where: { id },
        data: {
          departmentOrPosition: body.departmentOrPosition,
          startDate: body.startDate ? new Date(body.startDate) : undefined,
          endDate: body.endDate ? new Date(body.endDate) : undefined,
          academicYear: body.academicYear,
          semester: body.semester,
        },
      });

      await logAuditAction({
        actorUserId: user.userId,
        actorName: user.name,
        actorRole: user.role,
        action: 'FACULTY_UPDATE_APPLICATION',
        entityType: 'Application',
        entityId: id,
        details: body,
      });

      return NextResponse.json({ success: true, application: updated });
    }

    return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการแก้ไข' }, { status: 403 });
  } catch (error: any) {
    console.error('Update application error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการแก้ไขคำร้อง' }, { status: 500 });
  }
}
