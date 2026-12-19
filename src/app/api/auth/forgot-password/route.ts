import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { SignJWT } from 'jose';
import { logAuditAction } from '@/lib/audit';

import { getJwtSecret } from '@/lib/jwt-secret';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'กรุณากรอกอีเมลที่ถูกต้อง' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      // Don't leak user existence, return friendly generic message
      return NextResponse.json({
        success: true,
        message: 'หากอีเมลนี้มีอยู่ในระบบ ลิงก์สำหรับตั้งรหัสผ่านใหม่จะถูกส่งไปยังอีเมลของท่าน',
      });
    }

    if (user.status !== 'ACTIVE') {
      return NextResponse.json({ error: 'บัญชีผู้ใช้นี้ถูกระงับการใช้งาน กรุณาติดต่อคณะ' }, { status: 403 });
    }

    // Generate a temporary reset token valid for 1 hour
    const resetToken = await new SignJWT({
      userId: user.id,
      email: user.email,
      type: 'PASSWORD_RESET',
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1h')
      .sign(getJwtSecret());

    await logAuditAction({
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: 'REQUEST_PASSWORD_RESET',
      entityType: 'User',
      entityId: user.id,
      details: { email: user.email },
    });

    // Returning the reset link in the response lets anyone who knows an email
    // take over that account, so it is only allowed outside production
    // (or when explicitly enabled for a closed demo).
    const showLinkInResponse =
      process.env.NODE_ENV !== 'production' ||
      process.env.ALLOW_RESET_LINK_IN_RESPONSE === 'true';

    if (!showLinkInResponse) {
      return NextResponse.json({
        success: true,
        message:
          'ระบบได้รับคำขอแล้ว กรุณาติดต่อเจ้าหน้าที่คณะหรือผู้ดูแลระบบเพื่อตั้งรหัสผ่านใหม่ให้ท่าน',
      });
    }

    const resetLink = `/reset-password?token=${resetToken}`;

    return NextResponse.json({
      success: true,
      message: 'ระบบได้สร้างคำขอตั้งรหัสผ่านใหม่เรียบร้อยแล้ว',
      resetLink,
    });
  } catch (error: any) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการขอตั้งรหัสผ่านใหม่' }, { status: 500 });
  }
}
