import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { createSessionToken, COOKIE_NAME } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, quickRole } = body;

    let user: any = null;

    // 1. One-Click Quick Login by Role (Only allowed when Demo Mode is explicitly enabled)
    if (quickRole) {
      if (process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN !== 'true') {
        return NextResponse.json(
          { error: 'ระบบปิดใช้งานการเข้าสู่ระบบด่วน (Demo Mode) ในโหมดใช้งานจริง กรุณาใช้อีเมลและรหัสผ่าน' },
          { status: 403 }
        );
      }

      user = await prisma.user.findFirst({
        where: {
          role: quickRole,
          status: 'ACTIVE',
        },
        include: {
          studentProfile: true,
          supervisorProfile: true,
          companyUsers: true,
        },
        orderBy: { createdAt: 'asc' },
      });

      if (!user) {
        return NextResponse.json(
          { error: `ไม่พบบัญชีผู้ใช้ตัวอย่างสำหรับบทบาท ${quickRole}` },
          { status: 404 }
        );
      }
    } else {
      // 2. Standard Credential Login
      if (!email || !password) {
        return NextResponse.json(
          { error: 'กรุณากรอกอีเมลและรหัสผ่าน' },
          { status: 400 }
        );
      }

      user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        include: {
          studentProfile: true,
          supervisorProfile: true,
          companyUsers: true,
        },
      });

      if (!user) {
        return NextResponse.json(
          { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
          { status: 401 }
        );
      }

      if (user.status !== 'ACTIVE') {
        return NextResponse.json(
          { error: 'บัญชีผู้ใช้นี้ถูกระงับการใช้งาน กรุณาติดต่อผู้ดูแลระบบคณะ' },
          { status: 403 }
        );
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' },
          { status: 401 }
        );
      }
    }

    const sessionPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      studentId: user.studentProfile?.id,
      supervisorId: user.supervisorProfile?.id,
      companyId: user.companyUsers?.[0]?.companyId,
    };

    const token = await createSessionToken(sessionPayload);

    // Audit log
    await logAuditAction({
      actorUserId: user.id,
      actorName: user.name,
      actorRole: user.role,
      action: quickRole ? 'ONE_CLICK_LOGIN' : 'LOGIN',
      entityType: 'User',
      entityId: user.id,
    });

    const redirectPath =
      user.role === 'STUDENT'
        ? '/student/dashboard'
        : user.role === 'SUPERVISOR'
        ? '/supervisor/dashboard'
        : user.role === 'COMPANY'
        ? '/company/dashboard'
        : '/faculty/dashboard';

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        redirectPath,
      },
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ กรุณาลองใหม่อีกครั้ง' },
      { status: 500 }
    );
  }
}
