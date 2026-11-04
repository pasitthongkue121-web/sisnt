import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const user = await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const where: any = {};

    if (role && role !== 'ALL') {
      where.role = role;
    }

    if (status && status !== 'ALL') {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        phone: true,
        createdAt: true,
        studentProfile: {
          select: {
            id: true,
            studentCode: true,
            departmentName: true,
            yearLevel: true,
          },
        },
        supervisorProfile: {
          select: {
            id: true,
            academicPosition: true,
            departmentName: true,
          },
        },
        companyUsers: {
          include: {
            company: {
              select: {
                id: true,
                companyName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ users });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED' || error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์เข้าถึงข้อมูลผู้ใช้' }, { status: 403 });
    }
    console.error('Fetch users error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const {
      name,
      email,
      password = 'Password123!',
      role,
      phone,
      // Role-specific fields
      studentCode,
      departmentName,
      program,
      yearLevel,
      companyId,
    } = body;

    if (!name || !email || !role) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลสำคัญให้ครบถ้วน (ชื่อ, อีเมล, บทบาท)' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json({ error: 'อีเมลนี้ถูกใช้งานแล้วในระบบ' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email: email.trim().toLowerCase(),
        passwordHash,
        role,
        status: 'ACTIVE',
        phone: phone || null,
      },
    });

    // Create role-specific profile
    if (role === 'STUDENT') {
      const code = studentCode || `STD${Date.now().toString().slice(-6)}`;
      await prisma.student.create({
        data: {
          userId: newUser.id,
          studentCode: code,
          firstName: name.split(' ')[0] || name,
          lastName: name.split(' ').slice(1).join(' ') || '',
          departmentName: departmentName || 'สาขาวิชาวิทยาการคอมพิวเตอร์',
          program: program || 'วท.บ. วิทยาการคอมพิวเตอร์',
          yearLevel: yearLevel ? parseInt(yearLevel) : 4,
          phone: phone || null,
        },
      });
    } else if (role === 'SUPERVISOR') {
      await prisma.supervisor.create({
        data: {
          userId: newUser.id,
          firstName: name.split(' ')[0] || name,
          lastName: name.split(' ').slice(1).join(' ') || '',
          departmentName: departmentName || 'สาขาวิชาวิทยาการคอมพิวเตอร์',
          email: email.trim().toLowerCase(),
          phone: phone || null,
        },
      });
    } else if (role === 'COMPANY' && companyId) {
      await prisma.companyUser.create({
        data: {
          userId: newUser.id,
          companyId,
          position: 'ผู้ประสานงาน',
        },
      });
    }

    await logAuditAction({
      actorUserId: admin.userId,
      actorName: admin.name,
      actorRole: admin.role,
      action: 'CREATE_USER',
      entityType: 'User',
      entityId: newUser.id,
      details: { email: newUser.email, role: newUser.role, name: newUser.name },
    });

    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      },
      message: 'สร้างบัญชีผู้ใช้ใหม่เรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Create user error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการสร้างบัญชีผู้ใช้' }, { status: 500 });
  }
}
