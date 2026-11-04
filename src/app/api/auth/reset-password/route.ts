import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { jwtVerify } from 'jose';
import { logAuditAction } from '@/lib/audit';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'sisnt-super-secure-production-ready-secret-key-2026-academics'
);

export async function POST(request: Request) {
  try {
    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json({ error: 'กรุณากรอกรหัสผ่านใหม่และตรวจสอบโทเค็น' }, { status: 400 });
    }

    if (newPassword.length < 8) {
      return NextResponse.json({ error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร' }, { status: 400 });
    }

    let payload: any;
    try {
      const verified = await jwtVerify(token, JWT_SECRET);
      payload = verified.payload;
    } catch {
      return NextResponse.json({ error: 'ลิงก์หรือโทเค็นตั้งรหัสผ่านหมดอายุหรือไม่ถูกต้อง' }, { status: 400 });
    }

    if (payload.type !== 'PASSWORD_RESET' || !payload.userId) {
      return NextResponse.json({ error: 'โทเค็นไม่ถูกต้องสำหรับการตั้งรหัสผ่าน' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'ไม่พบบัญชีผู้ใช้' }, { status: 404 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    await logAuditAction({
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'RESET_PASSWORD_SUCCESS',
      entityType: 'User',
      entityId: user.id,
    });

    return NextResponse.json({
      success: true,
      message: 'ตั้งรหัสผ่านใหม่สำเร็จแล้ว ท่านสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้ทันที',
    });
  } catch (error: any) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการตั้งรหัสผ่านใหม่' }, { status: 500 });
  }
}
