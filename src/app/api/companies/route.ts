import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const province = searchParams.get('province');

    const where: any = { status: 'ACTIVE' };

    if (province && province !== 'ALL') {
      where.province = province;
    }

    if (search) {
      where.OR = [
        { companyName: { contains: search } },
        { businessType: { contains: search } },
        { province: { contains: search } },
      ];
    }

    const companies = await prisma.company.findMany({
      where,
      include: {
        _count: {
          select: {
            applications: true,
            assignments: true,
          },
        },
      },
      orderBy: { companyName: 'asc' },
    });

    return NextResponse.json({ companies });
  } catch (error) {
    console.error('Fetch companies error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงรายชื่อสถานประกอบการ' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['FACULTY', 'SUPER_ADMIN']);
    const body = await request.json();
    const {
      companyName,
      registrationNumber,
      address,
      province,
      district,
      postalCode,
      contactPerson,
      phone,
      email,
      website,
      description,
      businessType,
    } = body;

    if (!companyName || !address || !province || !contactPerson || !phone || !email) {
      return NextResponse.json({ error: 'กรุณากรอกข้อมูลสถานประกอบการที่จำเป็นให้ครบถ้วน' }, { status: 400 });
    }

    const newCompany = await prisma.company.create({
      data: {
        companyName,
        registrationNumber,
        address,
        province,
        district,
        postalCode,
        contactPerson,
        phone,
        email,
        website,
        description,
        businessType,
      },
    });

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'CREATE_COMPANY',
      entityType: 'Company',
      entityId: newCompany.id,
      details: { companyName },
    });

    return NextResponse.json({ success: true, company: newCompany });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED' || error.message === 'FORBIDDEN') {
      return NextResponse.json({ error: 'ไม่มีสิทธิ์ในการเพิ่มสถานประกอบการ' }, { status: 403 });
    }
    console.error('Create company error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการบันทึกข้อมูลสถานประกอบการ' }, { status: 500 });
  }
}
