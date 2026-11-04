import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const { id } = params;
    const body = await request.json();
    const { status, resetPassword, name, phone } = body;

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: 'ไม่พบผู้ใช้ที่ระบุ' }, { status: 404 });
    }

    // Prevent suspending self
    if (id === admin.userId && status === 'SUSPENDED') {
      return NextResponse.json({ error: 'ไม่สามารถระงับบัญชีของตนเองได้' }, { status: 400 });
    }

    const updateData: any = {};

    if (status && ['ACTIVE', 'SUSPENDED'].includes(status)) {
      updateData.status = status;
    }

    if (name) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;

    if (resetPassword) {
      updateData.passwordHash = await bcrypt.hash(resetPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
      },
    });

    await logAuditAction({
      actorUserId: admin.userId,
      actorName: admin.name,
      actorRole: admin.role,
      action: resetPassword ? 'ADMIN_RESET_PASSWORD' : 'ADMIN_UPDATE_USER',
      entityType: 'User',
      entityId: id,
      details: {
        status: updateData.status,
        passwordReset: !!resetPassword,
        targetEmail: user.email,
      },
    });

    return NextResponse.json({
      success: true,
      user: updated,
      message: 'อัปเดตข้อมูลบัญชีผู้ใช้เรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Update user error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการแก้ไขข้อมูลผู้ใช้' }, { status: 500 });
  }
}
