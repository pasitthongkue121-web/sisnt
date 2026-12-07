import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const assignmentId = searchParams.get('assignmentId');
    const studentId = searchParams.get('studentId');

    const where: any = {};

    if (user.role === 'COMPANY') {
      if (!user.companyId) return NextResponse.json({ evaluations: [] });
      where.companyId = user.companyId;
    } else if (user.role === 'STUDENT') {
      if (!user.studentId) return NextResponse.json({ evaluations: [] });
      where.studentId = user.studentId;
    } else if (user.role === 'SUPERVISOR') {
      if (!user.supervisorId) return NextResponse.json({ evaluations: [] });
      where.assignment = { supervisorId: user.supervisorId };
    }

    if (assignmentId) where.assignmentId = assignmentId;
    if (studentId) where.studentId = studentId;

    const evaluations = await prisma.companyEvaluation.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentCode: true,
            firstName: true,
            lastName: true,
            program: true,
            departmentName: true,
          },
        },
        company: {
          select: {
            id: true,
            companyName: true,
          },
        },
        assignment: {
          include: {
            supervisor: true,
            application: true,
          },
        },
      },
      orderBy: { evaluationDate: 'desc' },
    });

    return NextResponse.json({ evaluations });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch evaluations error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลการประเมิน' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['COMPANY', 'FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const {
      assignmentId,
      evaluatorName,
      evaluatorPosition,
      evaluationType = 'COMPANY_COOP',
      scoreWorkQuality,
      scoreDiscipline,
      scoreTeamwork,
      scoreInitiative,
      feedback,
    } = body;

    if (!assignmentId || !evaluatorName) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลผู้ประเมินและเลือกการมอบหมายงาน' },
        { status: 400 }
      );
    }

    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: {
        student: { include: { user: true } },
        company: true,
        supervisor: { include: { user: true } },
        application: true,
      },
    });

    if (!assignment) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลการฝึกงาน' }, { status: 404 });
    }

    if (user.role === 'COMPANY' && assignment.companyId !== user.companyId) {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ประเมินนักศึกษาของบริษัทอื่น' }, { status: 403 });
    }

    const q = Math.max(0, Math.min(20, parseInt(scoreWorkQuality) || 0));
    const d = Math.max(0, Math.min(20, parseInt(scoreDiscipline) || 0));
    const t = Math.max(0, Math.min(20, parseInt(scoreTeamwork) || 0));
    const i = Math.max(0, Math.min(20, parseInt(scoreInitiative) || 0));
    const totalScore = q + d + t + i; // Out of 80 (or scaled to 100)

    const evaluation = await prisma.companyEvaluation.create({
      data: {
        assignmentId,
        studentId: assignment.studentId,
        companyId: assignment.companyId,
        evaluatorName,
        evaluatorPosition: evaluatorPosition || 'ผู้ควบคุมการฝึกงาน',
        evaluationType: ['COMPANY_COOP', 'TEACHER_COMPETENCY'].includes(evaluationType)
          ? evaluationType
          : 'COMPANY_COOP',
        scoreWorkQuality: q,
        scoreDiscipline: d,
        scoreTeamwork: t,
        scoreInitiative: i,
        totalScore,
        feedback: feedback || null,
        evaluationDate: new Date(),
      },
    });

    // Notify Student
    await prisma.notification.create({
      data: {
        recipientUserId: assignment.student.user.id,
        senderUserId: user.userId,
        type: 'SYSTEM',
        title: 'สถานประกอบการได้ส่งผลการประเมินการฝึกงานแล้ว',
        message: `${assignment.company.companyName} ได้ประเมินผลการฝึกงาน คะแนนรวม: ${totalScore}/80 คะแนน`,
        link: '/student/supervision',
      },
    });

    // Notify Supervisor
    if (assignment.supervisor?.user?.id) {
      await prisma.notification.create({
        data: {
          recipientUserId: assignment.supervisor.user.id,
          senderUserId: user.userId,
          type: 'SYSTEM',
          title: 'ผลการประเมินจากสถานประกอบการ',
          message: `${assignment.company.companyName} ได้ประเมินนักศึกษา ${assignment.student.firstName} ${assignment.student.lastName} (คะแนนรวม: ${totalScore}/80)`,
          link: `/supervisor/students/${assignment.studentId}`,
        },
      });
    }

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'SUBMIT_COMPANY_EVALUATION',
      entityType: 'CompanyEvaluation',
      entityId: evaluation.id,
      details: {
        student: `${assignment.student.firstName} ${assignment.student.lastName}`,
        company: assignment.company.companyName,
        totalScore,
      },
    });

    return NextResponse.json({
      success: true,
      evaluation,
      message: 'บันทึกผลการประเมินเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Submit evaluation error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการบันทึกการประเมิน' }, { status: 500 });
  }
}
