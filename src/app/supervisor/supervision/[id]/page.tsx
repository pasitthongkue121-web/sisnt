import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  Building2,
  UserCheck,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react';

export default async function SupervisorRecordDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'SUPERVISOR' && user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const record = await prisma.supervisionRecord.findUnique({
    where: { id: params.id },
    include: {
      student: true,
      supervisor: true,
      assignment: {
        include: { company: true },
      },
      schedule: true,
    },
  });

  if (!record) {
    notFound();
  }

  // If supervisor, check that this record belongs to them
  if (user.role === 'SUPERVISOR' && record.supervisorId !== user.supervisorId) {
    notFound();
  }

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <Link
            href="/supervisor/supervision"
            className="inline-flex items-center text-xs font-semibold text-[#163B70] hover:underline mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            กลับไปหน้ารายการผลการนิเทศ
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg">
                บันทึกการนิเทศงาน (Finalized)
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746] mt-2">
                การนิเทศนักศึกษา: {record.student.prefix || ''}{record.student.firstName} {record.student.lastName}
              </h1>
            </div>
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              วันที่บันทึก: {formatThaiDate(record.actualDate)}
            </span>
          </div>
        </div>

        {/* Info Header Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-white rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-400 block">นักศึกษา</span>
            <span className="font-bold text-slate-900 block mt-1 text-sm">
              {record.student.firstName} {record.student.lastName} ({record.student.studentCode})
            </span>
            <span className="text-xs text-slate-500">{record.student.departmentName}</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-400 block">สถานประกอบการ</span>
            <span className="font-bold text-slate-900 block mt-1 text-sm">
              {record.assignment.company.companyName}
            </span>
            <span className="text-xs text-slate-500">จังหวัด{record.assignment.company.province}</span>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-400 block">อาจารย์ผู้นิเทศ</span>
            <span className="font-bold text-slate-900 block mt-1 text-sm">
              {record.supervisor.prefix || ''}{record.supervisor.firstName} {record.supervisor.lastName}
            </span>
            <span className="text-xs text-slate-500">{record.supervisor.academicPosition || 'อาจารย์นิเทศ'}</span>
          </div>
        </div>

        {/* Detailed Feedback Sections */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-6">
          <div>
            <h3 className="font-bold text-sm text-[#102746] uppercase tracking-wider mb-2 flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600" />
              ผลการติดตามและความก้าวหน้าในการปฏิบัติงาน
            </h3>
            <div className="p-4 rounded-xl bg-slate-50 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
              {record.progressEvaluation}
            </div>
          </div>

          {record.issuesFound && (
            <div>
              <h3 className="font-bold text-sm text-[#102746] uppercase tracking-wider mb-2 flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2 text-amber-500" />
                ปัญหาและอุปสรรคที่พบในการฝึกงาน
              </h3>
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-100 text-xs sm:text-sm text-amber-900 leading-relaxed whitespace-pre-line">
                {record.issuesFound}
              </div>
            </div>
          )}

          {record.recommendations && (
            <div>
              <h3 className="font-bold text-sm text-[#102746] uppercase tracking-wider mb-2 flex items-center">
                <Lightbulb className="w-4 h-4 mr-2 text-[#163B70]" />
                ข้อเสนอแนะและแนวทางปรับปรุงสำหรับนักศึกษา
              </h3>
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line">
                {record.recommendations}
              </div>
            </div>
          )}

          {record.nextFollowUpDate && (
            <div className="pt-4 border-t border-slate-100 flex items-center space-x-2 text-xs text-slate-500">
              <Calendar className="w-4 h-4 text-[#163B70]" />
              <span>กำหนดติดตามความคืบหน้าครั้งถัดไป: <strong>{formatThaiDate(record.nextFollowUpDate)}</strong></span>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
