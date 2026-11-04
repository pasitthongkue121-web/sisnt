import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import { Download, Users, FileText, Star } from 'lucide-react';

export default async function CompanyReportsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  const companyId = user.companyId;
  if (!companyId) {
    redirect('/login');
  }

  const [applications, assignments, evaluations] = await Promise.all([
    prisma.application.findMany({
      where: { companyId },
      include: { student: true, assignment: { include: { supervisor: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assignment.findMany({
      where: { companyId, status: 'ACTIVE' },
      include: { student: true, supervisor: true },
    }),
    prisma.companyEvaluation.findMany({
      where: { companyId },
      include: { student: true },
    }),
  ]);

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
              รายงานนักศึกษาฝึกงาน (Company Reports)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              สรุปคำร้อง การฝึกงาน ผลการประเมิน และดาวน์โหลดรายงานในรูปแบบ CSV
            </p>
          </div>

          <div>
            <a
              href="/api/reports?export=applications"
              className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1.5" />
              ส่งออกรายชื่อผู้ฝึกงาน (CSV)
            </a>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">คำร้องทั้งหมดที่ส่งถึงสถานประกอบการ</span>
            <span className="text-2xl font-extrabold text-[#102746] block mt-1">{applications.length} รายการ</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">นักศึกษาที่กำลังฝึกงาน</span>
            <span className="text-2xl font-extrabold text-[#285EA8] block mt-1">{assignments.length} คน</span>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-xs text-slate-500 block">ประเมินผลเรียบร้อย</span>
            <span className="text-2xl font-extrabold text-emerald-600 block mt-1">{evaluations.length} รายการ</span>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-sm text-[#102746]">รายการนักศึกษาและการฝึกงาน</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">รหัสนักศึกษา</th>
                  <th className="px-5 py-3">ชื่อ-นามสกุล</th>
                  <th className="px-5 py-3">ตำแหน่ง / แผนก</th>
                  <th className="px-5 py-3">ระยะเวลา</th>
                  <th className="px-5 py-3">สถานะ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3 font-mono font-medium text-slate-900">
                      {app.student.studentCode}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-800">
                      {app.student.firstName} {app.student.lastName}
                    </td>
                    <td className="px-5 py-3 text-slate-700">{app.departmentOrPosition}</td>
                    <td className="px-5 py-3 text-slate-600">
                      {formatThaiDate(app.startDate)} - {formatThaiDate(app.endDate)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={app.status} />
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
