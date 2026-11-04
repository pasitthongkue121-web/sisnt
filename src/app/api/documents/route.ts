import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { logAuditAction } from '@/lib/audit';
import path from 'path';
import fs from 'fs/promises';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const applicationId = searchParams.get('applicationId');
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');

    const where: any = {};

    if (user.role === 'STUDENT') {
      if (!user.studentId) return NextResponse.json({ documents: [] });
      where.studentId = user.studentId;
    } else if (user.role === 'COMPANY') {
      if (!user.companyId) return NextResponse.json({ documents: [] });
      where.application = { companyId: user.companyId };
    } else if (user.role === 'SUPERVISOR') {
      if (!user.supervisorId) return NextResponse.json({ documents: [] });
      where.application = { assignment: { supervisorId: user.supervisorId } };
    }

    if (applicationId) where.applicationId = applicationId;
    if (studentId && (user.role === 'FACULTY' || user.role === 'SUPERVISOR')) {
      where.studentId = studentId;
    }
    if (status && status !== 'ALL') where.status = status;

    const documents = await prisma.document.findMany({
      where,
      include: {
        student: {
          select: {
            id: true,
            studentCode: true,
            prefix: true,
            firstName: true,
            lastName: true,
          },
        },
        application: {
          select: {
            id: true,
            applicationNumber: true,
            company: {
              select: { companyName: true },
            },
          },
        },
      },
      orderBy: { uploadedAt: 'desc' },
    });

    return NextResponse.json({ documents });
  } catch (error: any) {
    if (error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ error: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ' }, { status: 401 });
    }
    console.error('Fetch documents error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลเอกสาร' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth(['STUDENT', 'FACULTY', 'SUPERVISOR', 'SUPER_ADMIN']);
    const formData = await request.formData();

    const file = formData.get('file') as File | null;
    const documentType = formData.get('documentType') as string;
    const applicationId = (formData.get('applicationId') as string) || null;
    let studentId = formData.get('studentId') as string | null;

    if (user.role === 'STUDENT') {
      studentId = user.studentId!;
      if (applicationId) {
        const app = await prisma.application.findUnique({
          where: { id: applicationId },
          select: { studentId: true },
        });
        if (!app || app.studentId !== user.studentId) {
          return NextResponse.json(
            { error: 'ไม่พบคำร้องขอฝึกงาน หรือไม่มีสิทธิ์แนบเอกสารเข้าคำร้องนี้' },
            { status: 403 }
          );
        }
      }
    } else if (user.role === 'SUPERVISOR') {
      if (!studentId) {
        return NextResponse.json({ error: 'กรุณาระบุนักศึกษา' }, { status: 400 });
      }
      const assignment = await prisma.assignment.findFirst({
        where: {
          supervisorId: user.supervisorId,
          studentId: studentId,
        },
      });
      if (!assignment) {
        return NextResponse.json(
          { error: 'ไม่มีสิทธิ์จัดการเอกสารของนักศึกษานอกการดูแล' },
          { status: 403 }
        );
      }
    }

    if (!file || !documentType || !studentId) {
      return NextResponse.json(
        { error: 'กรุณากรอกข้อมูลและเลือกไฟล์เอกสารให้ครบถ้วน' },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'ประเภทไฟล์ไม่ถูกต้อง อนุญาตเฉพาะ PDF, Word (doc/docx), JPG หรือ PNG เท่านั้น' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'ขนาดไฟล์เกินกำหนด (สูงสุด 10MB)' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const ext = path.extname(file.name) || '.pdf';
    const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}${ext}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'documents');

    await fs.mkdir(uploadDir, { recursive: true });
    const fullPath = path.join(uploadDir, uniqueFileName);
    await fs.writeFile(fullPath, buffer);

    const storagePath = `/uploads/documents/${uniqueFileName}`;

    const newDoc = await prisma.document.create({
      data: {
        applicationId,
        studentId,
        documentType,
        fileName: uniqueFileName,
        originalName: file.name,
        storagePath,
        mimeType: file.type,
        fileSize: file.size,
        version: 1,
        status: 'PENDING',
        uploadedBy: user.name,
      },
    });

    await logAuditAction({
      actorUserId: user.userId,
      actorName: user.name,
      actorRole: user.role,
      action: 'UPLOAD_DOCUMENT',
      entityType: 'Document',
      entityId: newDoc.id,
      details: { originalName: file.name, documentType, size: file.size },
    });

    return NextResponse.json({
      success: true,
      document: newDoc,
      message: 'อัปโหลดเอกสารเรียบร้อยแล้ว',
    });
  } catch (error: any) {
    console.error('Upload document error:', error);
    return NextResponse.json({ error: 'เกิดข้อผิดพลาดในการอัปโหลดไฟล์' }, { status: 500 });
  }
}
