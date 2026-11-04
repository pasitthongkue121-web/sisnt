import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import {
  CalendarDays,
  Users,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  ClipboardCheck,
  Download,
} from 'lucide-react';

export default async function FacultySupervisionPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const [schedules, records] = await Promise.all([
    prisma.supervisionSchedule.findMany({
      include: {
        student: true,
        supervisor: true,
        company: true,
      },
      orderBy: { scheduledAt: 'desc' },
    }),
    prisma.supervisionRecord.findMany({
      include: {
        student: true,
        supervisor: true,
        assignment: { include: { company: true } },
      },
      orderBy: { actualDate: 'desc' },
    }),
  ]);

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
              การกำกับดูแลการนิเทศงาน (Supervision Oversight)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              ติดตามตารางนัดหมายและการลงพื้นที่นิเทศของอาจารย์ทั่วทั้งคณะ
            </p>
          </div>

          <div className="flex gap-2">
            <a
              href="/api/reports?export=supervision_schedules"
              className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1.5" />
              ส่งออกกำหนดการ (CSV)
            </a>
            <a
              href="/api/reports?export=supervision_records"
              className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <ClipboardCheck className="w-4 h-4 mr-1.5" />
              ส่งออกผลนิเทศ (CSV)
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">กำหนดการนิเทศทั้งหมด</span>
            <span className="text-2xl font-extrabold text-[#163B70] block mt-1">{schedules.length} รายการ</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">รอดำเนินการ / นัดหมายแล้ว</span>
            <span className="text-2xl font-extrabold text-amber-600 block mt-1">
              {schedules.filter((s) => s.status === 'SCHEDULED').length} รายการ
            </span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">ผลการนิเทศที่ส่งรายงานแล้ว</span>
            <span className="text-2xl font-extrabold text-emerald-600 block mt-1">{records.length} ฉบับ</span>
          </div>
        </div>

        {/* Recent Supervision Records Section */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#102746]">
              รายงานผลการนิเทศล่าสุดจากอาจารย์
            </h3>
            <span className="text-xs text-slate-400">รวม {records.length} ฉบับ</span>
          </div>

          {records.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">ยังไม่มีการบันทึกผลการนิเทศ</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {records.map((r) => (
                <div key={r.id} className="p-5 space-y-2 hover:bg-slate-50/50 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-[#102746] text-sm">
                        {r.student.firstName} {r.student.lastName} ({r.student.studentCode})
                      </span>
                      <span className="text-slate-400">• สถานประกอบการ: {r.assignment.company.companyName}</span>
                    </div>
                    <span className="text-slate-500">{formatThaiDate(r.actualDate)}</span>
                  </div>

                  <div className="text-xs text-slate-600">
                    <strong>อาจารย์นิเทศ:</strong> {r.supervisor.prefix || ''}{r.supervisor.firstName} {r.supervisor.lastName} ({r.supervisor.departmentName})
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
                    <strong>ผลการติดตาม:</strong> {r.progressEvaluation}
                  </div>

                  {r.issuesFound && (
                    <div className="p-2.5 bg-amber-50 rounded-xl text-xs text-amber-900 border border-amber-100">
                      <strong>ปัญหาที่พบ:</strong> {r.issuesFound}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
