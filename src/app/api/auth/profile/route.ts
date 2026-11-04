import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET() {
  try {
    const user = await requireAuth();

    const fullUser = await prisma.user.findUnique({
      where: { id: user.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        phone: true,
        avatar: true,
        createdAt: true,
        studentProfile: true,
        supervisorProfile: true,
        companyUsers: {
          include: { company: true },
        },
      },
    });

    if (!fullUser) {
      return NextResponse.json({ error: 'ไม่พบข้อมูลผู้ใช้' }, { status: 404 });
    }

    return NextResponse.json({ profile: fullUser });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลส่วนตัว' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    // Students can update their phone, address, emergencyContact
    if (user.role === 'STUDENT' && user.studentId) {
      const { phone, address, emergencyContact } = body;

      const updatedStudent = await prisma.student.update({
        where: { id: user.studentId },
        data: {
          phone: phone !== undefined ? phone : undefined,
          address: address !== undefined ? address : undefined,
          emergencyContact: emergencyContact !== undefined ? emergencyContact : undefined,
        },
      });

      if (phone !== undefined) {
        await prisma.user.update({
          where: { id: user.userId },
          data: { phone },
        });
      }

      await logAuditAction({
        actorUserId: user.userId,
        actorName: user.name,
        actorRole: user.role,
        action: 'UPDATE_STUDENT_PROFILE',
        entityType: 'Student',
        entityId: user.studentId,
        details: { phone, address, emergencyContact },
      });

      return NextResponse.json({
        success: true,
        message: 'อัปเดตข้อมูลส่วนตัวเรียบร้อยแล้ว',
        profile: updatedStudent,
      });
    }

    // Supervisors can update contact phone
    if (user.role === 'SUPERVISOR' && user.supervisorId) {
      const { phone } = body;
      await prisma.supervisor.update({
        where: { id: user.supervisorId },
        data: { phone },
      });
      await prisma.user.update({
        where: { id: user.userId },
        data: { phone },
      });

      return NextResponse.json({
        success: true,
        message: 'อัปเดตข้อมูลติดต่อเรียบร้อยแล้ว',
      });
    }

    // Company user updates contact phone
    const { phone } = body;
    if (phone !== undefined) {
      await prisma.user.update({
        where: { id: user.userId },
        data: { phone },
      });
    }

    return NextResponse.json({
      success: true,
      message: 'อัปเดตข้อมูลเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Update profile error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' }, { status: 500 });
  }
}
