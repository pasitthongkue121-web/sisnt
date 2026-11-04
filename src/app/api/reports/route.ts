import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { formatThaiDate } from '@/lib/utils';
import { APPLICATION_STATUS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const exportType = searchParams.get('export');

    // ==========================================
    // 1. Dashboard Overview Statistics
    // ==========================================
    if (!exportType) {
      if (user.role === 'FACULTY' || user.role === 'SUPER_ADMIN') {
        const [
          totalStudents,
          totalApplications,
          pendingFacultyReview,
          pendingCompany,
          approvedApplications,
          inProgress,
          completedInternships,
          totalSupervisors,
          totalCompanies,
          upcomingSchedules,
          pendingDocs,
        ] = await Promise.all([
          prisma.student.count(),
          prisma.application.count(),
          prisma.application.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
          prisma.application.count({ where: { status: 'PENDING_COMPANY' } }),
          prisma.application.count({ where: { status: 'APPROVED' } }),
          prisma.application.count({ where: { status: { in: ['ASSIGNED', 'IN_PROGRESS', 'SUPERVISION_SCHEDULED'] } } }),
          prisma.application.count({ where: { status: 'COMPLETED' } }),
          prisma.supervisor.count({ where: { status: 'ACTIVE' } }),
          prisma.company.count({ where: { status: 'ACTIVE' } }),
          prisma.supervisionSchedule.count({ where: { status: 'SCHEDULED' } }),
          prisma.document.count({ where: { status: 'PENDING' } }),
        ]);

        return NextResponse.json({
          stats: {
            totalStudents,
            totalApplications,
            pendingFacultyReview,
            pendingCompany,
            approvedApplications,
            inProgress,
            completedInternships,
            totalSupervisors,
            totalCompanies,
            upcomingSchedules,
            pendingDocs,
          },
        });
      }

      if (user.role === 'SUPERVISOR') {
        const supervisorId = user.supervisorId;
        if (!supervisorId) return NextResponse.json({ stats: {} });

        const [
          assignedStudents,
          upcomingSchedules,
          completedSupervisions,
          pendingDocsToReview,
        ] = await Promise.all([
          prisma.assignment.count({ where: { supervisorId, status: 'ACTIVE' } }),
          prisma.supervisionSchedule.count({ where: { supervisorId, status: 'SCHEDULED' } }),
          prisma.supervisionRecord.count({ where: { supervisorId } }),
          prisma.document.count({
            where: {
              status: 'PENDING',
              application: { assignment: { supervisorId } },
            },
          }),
        ]);

        return NextResponse.json({
          stats: {
            assignedStudents,
            upcomingSchedules,
            completedSupervisions,
            pendingDocsToReview,
          },
        });
      }

      if (user.role === 'COMPANY') {
        const companyId = user.companyId;
        if (!companyId) return NextResponse.json({ stats: {} });

        const [
          pendingApplications,
          acceptedInterns,
          activeInterns,
          upcomingVisits,
        ] = await Promise.all([
          prisma.application.count({ where: { companyId, status: 'PENDING_COMPANY' } }),
          prisma.application.count({ where: { companyId, status: 'COMPANY_ACCEPTED' } }),
          prisma.assignment.count({ where: { companyId, status: 'ACTIVE' } }),
          prisma.supervisionSchedule.count({ where: { companyId, status: 'SCHEDULED' } }),
        ]);

        return NextResponse.json({
          stats: {
            pendingApplications,
            acceptedInterns,
            activeInterns,
            upcomingVisits,
          },
        });
      }

      if (user.role === 'STUDENT') {
        const studentId = user.studentId;
        if (!studentId) return NextResponse.json({ stats: {} });

        const application = await prisma.application.findFirst({
          where: { studentId },
          include: {
            company: true,
            assignment: {
              include: { supervisor: true, schedules: true },
            },
            documents: true,
          },
          orderBy: { createdAt: 'desc' },
        });

        const pendingDocs = await prisma.document.count({
          where: { studentId, status: 'REVISION_REQUESTED' },
        });

        return NextResponse.json({
          stats: {
            application,
            pendingDocs,
          },
        });
      }
    }

    // ==========================================
    // 2. CSV Export Engine (9 PART 12 Reports)
    // ==========================================
    let csvContent = '\uFEFF'; // UTF-8 BOM for Microsoft Excel Thai support
    let fileName = `SISNT_Report_${Date.now()}.csv`;

    // REPORT 1: รายชื่อนักศึกษาที่เข้าฝึกในสถานประกอบการ (Students in Training)
    if (exportType === 'students_in_training') {
      const where: any = {
        status: { in: ['APPROVED', 'ASSIGNED', 'IN_PROGRESS', 'SUPERVISION_SCHEDULED', 'SUPERVISION_COMPLETED', 'COMPLETED'] },
      };
      if (user.role === 'COMPANY') where.companyId = user.companyId;
      if (user.role === 'SUPERVISOR') where.assignment = { supervisorId: user.supervisorId };

      const apps = await prisma.application.findMany({
        where,
        include: {
          student: true,
          company: true,
          assignment: { include: { supervisor: true } },
        },
        orderBy: { startDate: 'desc' },
      });

      fileName = `SISNT_Students_In_Training_${Date.now()}.csv`;
      csvContent += 'รหัสนักศึกษา,คำนำหน้า,ชื่อ,นามสกุล,สาขาวิชา,ชั้นปี,เบอร์โทรศัพท์,สถานประกอบการ,แผนก/ตำแหน่ง,วันที่เริ่ม,วันที่สิ้นสุด,อาจารย์นิเทศ,สถานะ\n';

      apps.forEach((app) => {
        const sup = app.assignment?.supervisor ? `${app.assignment.supervisor.prefix || ''}${app.assignment.supervisor.firstName} ${app.assignment.supervisor.lastName}` : 'ยังไม่มอบหมาย';
        const statusLabel = APPLICATION_STATUS[app.status as keyof typeof APPLICATION_STATUS]?.labelTh || app.status;
        csvContent += `"${app.student.studentCode}","${app.student.prefix || ''}","${app.student.firstName}","${app.student.lastName}","${app.student.departmentName}","${app.student.yearLevel}","${app.student.phone || ''}","${app.company.companyName}","${app.departmentOrPosition}","${formatThaiDate(app.startDate)}","${formatThaiDate(app.endDate)}","${sup}","${statusLabel}"\n`;
      });
    }

    // REPORT 2: รายงานสถานะคำร้อง (Applications Status)
    else if (exportType === 'applications') {
      const where: any = {};
      if (user.role === 'COMPANY') where.companyId = user.companyId;
      if (user.role === 'SUPERVISOR') where.assignment = { supervisorId: user.supervisorId };
      if (user.role === 'STUDENT') where.studentId = user.studentId;

      const apps = await prisma.application.findMany({
        where,
        include: {
          student: true,
          company: true,
          assignment: { include: { supervisor: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      fileName = `SISNT_Applications_${Date.now()}.csv`;
      csvContent += 'เลขที่คำร้อง,รหัสนักศึกษา,ชื่อ-นามสกุล,สาขาวิชา,สถานประกอบการ,ตำแหน่ง,วันที่เริ่ม,วันที่สิ้นสุด,สถานะ,อาจารย์นิเทศ\n';

      apps.forEach((app) => {
        const statusLabel = APPLICATION_STATUS[app.status as keyof typeof APPLICATION_STATUS]?.labelTh || app.status;
        const supervisorName = app.assignment?.supervisor
          ? `${app.assignment.supervisor.prefix || ''}${app.assignment.supervisor.firstName} ${app.assignment.supervisor.lastName}`
          : 'ยังไม่มอบหมาย';

        csvContent += `"${app.applicationNumber}","${app.student.studentCode}","${app.student.prefix || ''}${app.student.firstName} ${app.student.lastName}","${app.student.departmentName}","${app.company.companyName}","${app.departmentOrPosition}","${formatThaiDate(app.startDate)}","${formatThaiDate(app.endDate)}","${statusLabel}","${supervisorName}"\n`;
      });
    }

    // REPORT 3: รายงานรายชื่อสถานประกอบการ (Companies)
    else if (exportType === 'companies') {
      const companies = await prisma.company.findMany({
        include: {
          applications: true,
          assignments: true,
        },
        orderBy: { companyName: 'asc' },
      });

      fileName = `SISNT_Companies_${Date.now()}.csv`;
      csvContent += 'ชื่อสถานประกอบการ,เลขทะเบียน,จังหวัด,ผู้ประสานงาน,เบอร์โทรศัพท์,อีเมล,จำนวนนักศึกษาที่ฝึก,สถานะ\n';

      companies.forEach((c) => {
        csvContent += `"${c.companyName}","${c.registrationNumber || '-'}","${c.province}","${c.contactPerson}","${c.phone}","${c.email}","${c.assignments.length}","${c.status === 'ACTIVE' ? 'เปิดรับ' : 'ระงับชั่วคราว'}"\n`;
      });
    }

    // REPORT 4: รายงานการมอบหมายอาจารย์นิเทศ (Supervisor Assignments)
    else if (exportType === 'assignments') {
      const where: any = {};
      if (user.role === 'SUPERVISOR') where.supervisorId = user.supervisorId;
      if (user.role === 'COMPANY') where.companyId = user.companyId;

      const assignments = await prisma.assignment.findMany({
        where,
        include: {
          student: true,
          supervisor: true,
          company: true,
          application: true,
        },
        orderBy: { assignedDate: 'desc' },
      });

      fileName = `SISNT_Assignments_${Date.now()}.csv`;
      csvContent += 'รหัสนักศึกษา,ชื่อนักศึกษา,สาขาวิชา,อาจารย์นิเทศ,สถานประกอบการ,ปีการศึกษา,ภาคเรียน,วันที่มอบหมาย,สถานะ\n';

      assignments.forEach((a) => {
        csvContent += `"${a.student.studentCode}","${a.student.firstName} ${a.student.lastName}","${a.student.departmentName}","${a.supervisor.prefix || ''}${a.supervisor.firstName} ${a.supervisor.lastName}","${a.company.companyName}","${a.academicYear}","${a.semester}","${formatThaiDate(a.assignedDate)}","${a.status}"\n`;
      });
    }

    // REPORT 5: รายงานกำหนดการนิเทศ (Supervision Schedules)
    else if (exportType === 'supervision_schedules') {
      const where: any = {};
      if (user.role === 'SUPERVISOR') where.supervisorId = user.supervisorId;
      if (user.role === 'COMPANY') where.companyId = user.companyId;
      if (user.role === 'STUDENT') where.studentId = user.studentId;

      const schedules = await prisma.supervisionSchedule.findMany({
        where,
        include: {
          student: true,
          supervisor: true,
          company: true,
        },
        orderBy: { scheduledAt: 'asc' },
      });

      fileName = `SISNT_Supervision_Schedules_${Date.now()}.csv`;
      csvContent += 'วันเวลานิเทศ,อาจารย์นิเทศ,นักศึกษา,รหัสประจำตัว,สถานประกอบการ,รูปแบบ,สถานที่/ลิงก์,สถานะ\n';

      schedules.forEach((s) => {
        const typeLabel = s.supervisionType === 'ON_SITE' ? 'เข้าเยี่ยมสถานประกอบการ' : s.supervisionType === 'ONLINE' ? 'ออนไลน์' : 'ไฮบริด';
        csvContent += `"${formatThaiDate(s.scheduledAt)}","${s.supervisor.prefix || ''}${s.supervisor.firstName} ${s.supervisor.lastName}","${s.student.firstName} ${s.student.lastName}","${s.student.studentCode}","${s.company.companyName}","${typeLabel}","${s.locationOrLink || '-'}","${s.status}"\n`;
      });
    }

    // REPORT 6: รายงานผลการนิเทศ (Supervision Records)
    else if (exportType === 'supervision_records') {
      const where: any = {};
      if (user.role === 'SUPERVISOR') where.supervisorId = user.supervisorId;
      if (user.role === 'STUDENT') where.studentId = user.studentId;

      const records = await prisma.supervisionRecord.findMany({
        where,
        include: {
          student: true,
          supervisor: true,
          assignment: { include: { company: true } },
        },
        orderBy: { actualDate: 'desc' },
      });

      fileName = `SISNT_Supervision_Records_${Date.now()}.csv`;
      csvContent += 'วันที่มีการนิเทศ,อาจารย์นิเทศ,นักศึกษา,รหัสประจำตัว,สถานประกอบการ,ความก้าวหน้า,ปัญหาที่พบ,ข้อเสนอแนะ\n';

      records.forEach((r) => {
        csvContent += `"${formatThaiDate(r.actualDate)}","${r.supervisor.prefix || ''}${r.supervisor.firstName} ${r.supervisor.lastName}","${r.student.firstName} ${r.student.lastName}","${r.student.studentCode}","${r.assignment.company.companyName}","${(r.progressEvaluation || '').replace(/"/g, '""')}","${(r.issuesFound || '-').replace(/"/g, '""')}","${(r.recommendations || '-').replace(/"/g, '""')}"\n`;
      });
    }

    // REPORT 7: รายงานเอกสารที่รอตรวจสอบ (Pending Documents)
    else if (exportType === 'pending_documents') {
      const where: any = { status: { in: ['PENDING', 'REVISION_REQUESTED'] } };
      if (user.role === 'SUPERVISOR') where.application = { assignment: { supervisorId: user.supervisorId } };

      const docs = await prisma.document.findMany({
        where,
        include: {
          student: true,
          application: { include: { company: true } },
        },
        orderBy: { uploadedAt: 'desc' },
      });

      fileName = `SISNT_Pending_Documents_${Date.now()}.csv`;
      csvContent += 'ชื่อไฟล์เอกสาร,ประเภทเอกสาร,รหัสนักศึกษา,ชื่อนักศึกษา,สถานประกอบการ,วันที่อัปโหลด,สถานะ\n';

      docs.forEach((d) => {
        csvContent += `"${d.originalName}","${d.documentType}","${d.student.studentCode}","${d.student.firstName} ${d.student.lastName}","${d.application?.company?.companyName || '-'}","${formatThaiDate(d.uploadedAt)}","${d.status}"\n`;
      });
    }

    // REPORT 8: รายงานงานค้าง (Pending Tasks)
    else if (exportType === 'pending_tasks') {
      const pendingApps = await prisma.application.findMany({
        where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW', 'PENDING_COMPANY', 'REVISION_REQUIRED'] } },
        include: { student: true, company: true },
      });

      fileName = `SISNT_Pending_Tasks_${Date.now()}.csv`;
      csvContent += 'ประเภทงาน,เลขที่/รายการ,เกี่ยวข้องกับ,หน่วยงาน/บริษัท,สถานะปัจจุบัน,วันที่ส่ง\n';

      pendingApps.forEach((p) => {
        const statusLabel = APPLICATION_STATUS[p.status as keyof typeof APPLICATION_STATUS]?.labelTh || p.status;
        csvContent += `"คำร้องรอตรวจสอบ/ยืนยัน","${p.applicationNumber}","${p.student.firstName} ${p.student.lastName} (${p.student.studentCode})","${p.company.companyName}","${statusLabel}","${p.submittedAt ? formatThaiDate(p.submittedAt) : '-'}"\n`;
      });
    }

    // REPORT 9: รายงานภาพรวมตามปีการศึกษาและภาคเรียน (Academic Overview)
    else if (exportType === 'academic_overview') {
      const apps = await prisma.application.findMany({
        include: {
          student: true,
          company: true,
          assignment: { include: { supervisor: true } },
        },
        orderBy: [{ academicYear: 'desc' }, { semester: 'desc' }],
      });

      fileName = `SISNT_Academic_Overview_${Date.now()}.csv`;
      csvContent += 'ปีการศึกษา,ภาคเรียน,เลขที่คำร้อง,รหัสนักศึกษา,ชื่อนักศึกษา,สาขาวิชา,สถานประกอบการ,สถานะ,อาจารย์นิเทศ\n';

      apps.forEach((a) => {
        const sup = a.assignment?.supervisor ? `${a.assignment.supervisor.firstName} ${a.assignment.supervisor.lastName}` : 'ยังไม่มอบหมาย';
        const statusLabel = APPLICATION_STATUS[a.status as keyof typeof APPLICATION_STATUS]?.labelTh || a.status;
        csvContent += `"${a.academicYear}","${a.semester}","${a.applicationNumber}","${a.student.studentCode}","${a.student.firstName} ${a.student.lastName}","${a.student.departmentName}","${a.company.companyName}","${statusLabel}","${sup}"\n`;
      });
    } else {
      return NextResponse.json({ error: 'ไม่พบประเภทรายงานที่ระบุ' }, { status: 400 });
    }

    return new Response(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error: any) {
    console.error('Reports error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างรายงาน' }, { status: 500 });
  }
}
