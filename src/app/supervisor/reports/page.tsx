import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import {
  Download,
  FileSpreadsheet,
  Users,
  Calendar,
  ClipboardCheck,
  CheckCircle2,
} from 'lucide-react';

export default async function SupervisorReportsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPERVISOR') {
    redirect('/login');
  }

  const supervisorId = user.supervisorId;
  if (!supervisorId) {
    redirect('/login');
  }

  const [assignments, schedules, records] = await Promise.all([
    prisma.assignment.findMany({
      where: { supervisorId },
      include: {
        student: true,
        company: true,
        application: true,
        records: true,
      },
    }),
    prisma.supervisionSchedule.findMany({
      where: { supervisorId },
      include: { student: true, company: true },
      orderBy: { scheduledAt: 'desc' },
    }),
    prisma.supervisionRecord.findMany({
      where: { supervisorId },
      include: {
        student: true,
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
              รายงานการนิเทศงาน (Supervisor Reports)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              สรุปข้อมูลนักศึกษาในความดูแล ตารางนัดหมาย บันทึกผลนิเทศ และส่งออกข้อมูล
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/reports?export=students_in_training"
              className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1.5" />
              ส่งออกรายชื่อนักศึกษา (CSV)
            </a>
            <a
              href="/api/reports?export=supervision_records"
              className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <FileSpreadsheet className="w-4 h-4 mr-1.5" />
              ส่งออกผลนิเทศ (CSV)
            </a>
          </div>
        </div>

        {/* Quick Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">นักศึกษาในความดูแล</span>
              <Users className="w-5 h-5 text-[#163B70]" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-[#102746]">
              {assignments.length} คน
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">กำหนดการนิเทศทั้งหมด</span>
              <Calendar className="w-5 h-5 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-amber-600">
              {schedules.length} ครั้ง
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">บันทึกผลนิเทศเรียบร้อย</span>
              <ClipboardCheck className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-extrabold text-emerald-600">
              {records.length} ฉบับ
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#102746]">
              รายชื่อนักศึกษาและสถานะการนิเทศ
            </h3>
            <span className="text-xs text-slate-400">ทั้งหมด {assignments.length} รายการ</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">รหัสนักศึกษา</th>
                  <th className="px-5 py-3">ชื่อ-นามสกุล</th>
                  <th className="px-5 py-3">สถานประกอบการ</th>
                  <th className="px-5 py-3">สถานะคำร้อง</th>
                  <th className="px-5 py-3">นิเทศแล้ว</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3 font-mono font-medium text-slate-900">
                      {a.student.studentCode}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-800">
                      {a.student.firstName} {a.student.lastName}
                    </td>
                    <td className="px-5 py-3 text-slate-700">{a.company.companyName}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={a.application.status} />
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-lg">
                        {a.records.length} ครั้ง
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
