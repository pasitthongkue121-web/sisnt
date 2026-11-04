import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await requireAuth();
    const { id } = params;
    const body = await request.json();
    const { action, reason, supervisorId, notes } = body;

    const application = await prisma.application.findUnique({
      where: { id },
      include: {
        student: { include: { user: true } },
        company: { include: { companyUsers: { include: { user: true } } } },
        assignment: true,
      },
    });

    if (!application) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลคำร้อง' }, { status: 404 });
    }

    const currentStatus = application.status;
    let newStatus = currentStatus;
    const updateData: any = {};

    // 1. COMPANY ACTIONS
    if (user.role === 'COMPANY') {
      if (application.companyId !== user.companyId) {
        return NextResponse.json({ error: 'ไม่มีสิทธิ์พิจารณาคำร้องนี้' }, { status: 403 });
      }

      if (currentStatus !== 'PENDING_COMPANY') {
        return NextResponse.json(
          { error: `คำร้องไม่อยู่ในสถานะที่รอสถานประกอบการพิจารณา (สถานะปัจจุบัน: ${currentStatus})` },
          { status: 400 }
        );
      }

      if (action === 'ACCEPT') {
        newStatus = 'COMPANY_ACCEPTED';
        updateData.companyDecisionAt = new Date();
        updateData.companyDecisionReason = reason || 'ผ่านการคัดเลือกจากสถานประกอบการ';
      } else if (action === 'REJECT') {
        newStatus = 'COMPANY_REJECTED';
        updateData.companyDecisionAt = new Date();
        updateData.companyDecisionReason = reason || 'ไม่ผ่านการคัดเลือกจากสถานประกอบการ';
      } else {
        return NextResponse.json({ error: 'การดำเนินการของสถานประกอบการไม่ถูกต้อง' }, { status: 400 });
      }

      updateData.status = newStatus;
      const updated = await prisma.application.update({
        where: { id },
        data: updateData,
      });

      // Notify Student
      await prisma.notification.create({
        data: {
          recipientUserId: application.student.user.id,
          senderUserId: user.userId,
          type: 'APPLICATION',
          title: action === 'ACCEPT' ? 'สถานประกอบการตอบรับการฝึกงาน' : 'สถานประกอบการปฏิเสธคำร้อง',
          message: `${application.company.companyName} ได้แจ้งผล: ${updateData.companyDecisionReason}`,
          link: `/student/applications/${id}`,
        },
      });

      // Notify Faculty
      const faculties = await prisma.user.findMany({ where: { role: 'FACULTY', status: 'ACTIVE' } });
      for (const fac of faculties) {
        await prisma.notification.create({
          data: {
            recipientUserId: fac.id,
            senderUserId: user.userId,
            type: 'APPLICATION',
            title: `สถานประกอบการแจ้งผล (${application.applicationNumber})`,
            message: `${application.company.companyName} ได้${action === 'ACCEPT' ? 'ตอบรับ' : 'ปฏิเสธ'} นักศึกษา ${application.student.firstName} ${application.student.lastName}`,
            link: `/faculty/applications/${id}`,
          },
        });
      }

      await logAuditAction({
        actorUserId: user.userId,
        actorName: user.name,
        actorRole: user.role,
        action: action === 'ACCEPT' ? 'COMPANY_ACCEPT_APPLICATION' : 'COMPANY_REJECT_APPLICATION',
        entityType: 'Application',
        entityId: id,
        details: { previousStatus: currentStatus, newStatus, reason: updateData.companyDecisionReason },
      });

      return NextResponse.json({
        success: true,
        application: updated,
        message: action === 'ACCEPT' ? 'บันทึกการตอบรับนักศึกษาเรียบร้อย' : 'บันทึกการปฏิเสธคำร้องเรียบร้อย',
      });
    }

    // 2. FACULTY ACTIONS
    if (user.role === 'FACULTY' || user.role === 'SUPER_ADMIN') {
      if (action === 'UNDER_REVIEW') {
        newStatus = 'UNDER_REVIEW';
        updateData.reviewedBy = user.name;
        updateData.reviewedAt = new Date();
      } else if (action === 'REVISION_REQUIRED') {
        if (!reason) {
          return NextResponse.json({ error: 'กรุณาระบุเหตุผลที่ให้แก้ไขคำร้อง/เอกสาร' }, { status: 400 });
        }
        newStatus = 'REVISION_REQUIRED';
        updateData.reviewedBy = user.name;
        updateData.reviewedAt = new Date();
        updateData.decisionReason = reason;
      } else if (action === 'SEND_TO_COMPANY') {
        newStatus = 'PENDING_COMPANY';
        updateData.reviewedBy = user.name;
        updateData.reviewedAt = new Date();
        updateData.decisionReason = reason || 'ผ่านการตรวจสอบเบื้องต้นจากคณะ';

        // Notify Company
        for (const cu of application.company.companyUsers) {
          await prisma.notification.create({
            data: {
              recipientUserId: cu.userId,
              senderUserId: user.userId,
              type: 'APPLICATION',
              title: 'มีคำร้องขอฝึกงานใหม่ส่งถึงท่าน',
              message: `คณะได้ส่งคำร้องของ ${application.student.firstName} ${application.student.lastName} (${application.applicationNumber}) ให้พิจารณา`,
              link: `/company/applications/${id}`,
            },
          });
        }
      } else if (action === 'APPROVE') {
        newStatus = 'APPROVED';
        updateData.reviewedBy = user.name;
        updateData.reviewedAt = new Date();
        updateData.decisionReason = reason || 'คณะอนุมัติการฝึกประสบการณ์วิชาชีพ';
      } else if (action === 'ASSIGN_SUPERVISOR') {
        if (!supervisorId) {
          return NextResponse.json({ error: 'กรุณาเลือกอาจารย์นิเทศ' }, { status: 400 });
        }

        const supervisor = await prisma.supervisor.findUnique({
          where: { id: supervisorId },
          include: { user: true },
        });

        if (!supervisor) {
          return NextResponse.json({ error: 'ไม่พบข้อมูลอาจารย์นิเทศ' }, { status: 404 });
        }

        // Upsert Assignment
        const assignment = await prisma.assignment.upsert({
          where: { applicationId: id },
          update: {
            supervisorId,
            assignedDate: new Date(),
            assignedBy: user.name,
            notes,
            status: 'ACTIVE',
          },
          create: {
            applicationId: id,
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

        newStatus = 'ASSIGNED';
        updateData.status = newStatus;

        // Notify Supervisor
        await prisma.notification.create({
          data: {
            recipientUserId: supervisor.user.id,
            senderUserId: user.userId,
            type: 'APPLICATION',
            title: 'มอบหมายนักศึกษาในความดูแล',
            message: `ท่านได้รับมอบหมายให้เป็นอาจารย์นิเทศของ ${application.student.firstName} ${application.student.lastName} ณ ${application.company.companyName}`,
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
            link: `/student/applications/${id}`,
          },
        });

        await logAuditAction({
          actorUserId: user.userId,
          actorName: user.name,
          actorRole: user.role,
          action: 'ASSIGN_SUPERVISOR',
          entityType: 'Assignment',
          entityId: assignment.id,
          details: { supervisorName: `${supervisor.firstName} ${supervisor.lastName}`, student: application.student.firstName },
        });
      } else if (action === 'START_INTERNSHIP') {
        newStatus = 'IN_PROGRESS';
      } else if (action === 'COMPLETE') {
        newStatus = 'COMPLETED';
        updateData.decisionReason = reason || 'เสร็จสิ้นกระบวนการฝึกงานและนิเทศงานครบถ้วน';
      } else if (action === 'REJECT') {
        if (!reason) {
          return NextResponse.json({ error: 'กรุณาระบุเหตุผลการไม่อนุมัติ' }, { status: 400 });
        }
        newStatus = 'REJECTED';
        updateData.reviewedBy = user.name;
        updateData.reviewedAt = new Date();
        updateData.decisionReason = reason;
      } else if (action === 'CANCEL') {
        newStatus = 'CANCELLED';
        updateData.decisionReason = reason || 'ยกเลิกคำร้อง';
      } else {
        return NextResponse.json({ error: 'การดำเนินการไม่ถูกต้อง' }, { status: 400 });
      }

      updateData.status = newStatus;
      const updated = await prisma.application.update({
        where: { id },
        data: updateData,
      });

      // Send general notification to student
      await prisma.notification.create({
        data: {
          recipientUserId: application.student.user.id,
          senderUserId: user.userId,
          type: 'APPLICATION',
          title: `สถานะคำร้องฝึกงานมีการเปลี่ยนแปลง: ${newStatus}`,
          message: updateData.decisionReason || `คำร้องหมายเลข ${application.applicationNumber} ได้รับการอัปเดตสถานะ`,
          link: `/student/applications/${id}`,
        },
      });

      await logAuditAction({
        actorUserId: user.userId,
        actorName: user.name,
        actorRole: user.role,
        action: `FACULTY_WORKFLOW_${action}`,
        entityType: 'Application',
        entityId: id,
        details: { previousStatus: currentStatus, newStatus, reason: updateData.decisionReason },
      });

      return NextResponse.json({
        success: true,
        application: updated,
        message: `ปรับสถานะคำร้องเป็น ${newStatus} สำเร็จ`,
      });
    }

    return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการเปลี่ยนสถานะคำร้อง' }, { status: 403 });
  } catch (error: any) {
    console.error('Workflow error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการประมวลผลกระบวนการ' }, { status: 500 });
  }
}
