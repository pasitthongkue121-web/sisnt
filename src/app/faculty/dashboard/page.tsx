import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate, formatThaiDateTime } from '@/lib/utils';
import Link from 'next/link';
import {
  Users,
  Building2,
  FileText,
  UserCheck,
  Calendar,
  AlertTriangle,
  ArrowRight,
  ClipboardCheck,
  FileSpreadsheet,
  History,
  Clock,
  CheckCircle2,
} from 'lucide-react';

export default async function FacultyDashboardPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  // Calculate Real Statistics from Database
  const [
    totalStudents,
    totalApplications,
    pendingFacultyReview,
    pendingCompany,
    approvedApplications,
    inProgress,
    completedInternships,
    totalSupervisors,
    totalCompanies,
    upcomingSchedules,
    pendingDocs,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.application.count(),
    prisma.application.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
    prisma.application.count({ where: { status: 'PENDING_COMPANY' } }),
    prisma.application.count({ where: { status: 'APPROVED' } }),
    prisma.application.count({ where: { status: { in: ['ASSIGNED', 'IN_PROGRESS', 'SUPERVISION_SCHEDULED'] } } }),
    prisma.application.count({ where: { status: 'COMPLETED' } }),
    prisma.supervisor.count({ where: { status: 'ACTIVE' } }),
    prisma.company.count({ where: { status: 'ACTIVE' } }),
    prisma.supervisionSchedule.count({ where: { status: 'SCHEDULED' } }),
    prisma.document.count({ where: { status: 'PENDING' } }),
  ]);

  const recentApplications = await prisma.application.findMany({
    include: {
      student: true,
      company: true,
      assignment: { include: { supervisor: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 6,
  });

  const recentAuditLogs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#102746] via-[#163B70] to-[#285EA8] rounded-2xl p-6 sm:p-8 text-white shadow-md">
          <span className="px-3 py-1 rounded-full bg-white/10 text-[#F5C542] text-xs font-semibold backdrop-blur-xs mb-3 inline-block">
            คณะวิทยาศาสตร์และเทคโนโลยี • ภาคการศึกษา 1/2567
          </span>
          <h1 className="text-xl sm:text-2xl font-bold">
            แดชบอร์ดบริหารจัดการการฝึกประสบการณ์วิชาชีพ
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-200">
            ระบบศูนย์กลางกำกับดูแลกระบวนการฝึกงาน การตรวจสอบเอกสาร การมอบหมายอาจารย์ และรายงานสรุป
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/faculty/applications"
              className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center"
            >
              <FileText className="w-4 h-4 mr-1.5" />
              คำร้องรอตรวจสอบ ({pendingFacultyReview})
            </Link>
            <Link
              href="/faculty/assignments"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/20 flex items-center"
            >
              <UserCheck className="w-4 h-4 mr-1.5" />
              มอบหมายอาจารย์นิเทศ
            </Link>
            <Link
              href="/faculty/reports"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/20 flex items-center"
            >
              <FileSpreadsheet className="w-4 h-4 mr-1.5" />
              ส่งออกรายงาน
            </Link>
          </div>
        </div>

        {/* Real KPI Statistics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">นักศึกษาทั้งหมด</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#102746]">
              {totalStudents}
            </div>
            <span className="text-[10px] text-slate-400">ในระบบ</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-slate-500">คำร้องทั้งหมด</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#163B70]">
              {totalApplications}
            </div>
            <span className="text-[10px] text-slate-400">คำร้อง</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-amber-700">รอคณะตรวจ</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-amber-600">
              {pendingFacultyReview}
            </div>
            <span className="text-[10px] text-amber-600 font-semibold">ต้องดำเนินการ</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-blue-700">รอ บ.พิจารณา</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-blue-600">
              {pendingCompany}
            </div>
            <span className="text-[10px] text-blue-500">ส่งต่อแล้ว</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-emerald-700">กำลังฝึกงาน</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-emerald-600">
              {inProgress}
            </div>
            <span className="text-[10px] text-emerald-600">ในสถานประกอบการ</span>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <span className="text-[11px] font-medium text-purple-700">เสร็จสิ้นสมบูรณ์</span>
            <div className="mt-2 text-xl sm:text-2xl font-extrabold text-purple-600">
              {completedInternships}
            </div>
            <span className="text-[10px] text-purple-500">ปิดกระบวนการ</span>
          </div>
        </div>

        {/* Secondary KPI Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-[#B7791F]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500">อาจารย์นิเทศประจำคณะ</span>
              <p className="text-lg font-bold text-[#102746]">{totalSupervisors} ท่าน</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-[#285EA8]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500">สถานประกอบการพันธมิตร</span>
              <p className="text-lg font-bold text-[#102746]">{totalCompanies} แห่ง</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500">กำหนดการนิเทศที่นัดไว้</span>
              <p className="text-lg font-bold text-[#102746]">{upcomingSchedules} นัดหมาย</p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-500">เอกสารรอการตรวจ</span>
              <p className="text-lg font-bold text-[#102746]">{pendingDocs} ฉบับ</p>
            </div>
          </div>
        </div>

        {/* Recent Applications & Audit Log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Applications list (2 cols) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#102746]">
                คำร้องขอฝึกงานล่าสุด
              </h3>
              <Link
                href="/faculty/applications"
                className="text-xs font-semibold text-[#163B70] hover:underline"
              >
                ดูทั้งหมด ({totalApplications}) →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentApplications.map((app) => (
                <div
                  key={app.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#102746]">
                        {app.student.prefix} {app.student.firstName} {app.student.lastName}
                      </span>
                      <span className="text-slate-400 font-mono">({app.applicationNumber})</span>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                    <p className="text-slate-600 mt-1">
                      บริษัท: <strong className="text-slate-800">{app.company.companyName}</strong> • {app.departmentOrPosition}
                    </p>
                  </div>

                  <Link
                    href={`/faculty/applications/${app.id}`}
                    className="px-3 py-1.5 bg-[#163B70] text-white font-semibold rounded-lg hover:bg-[#102746] transition-colors self-start sm:self-center"
                  >
                    ตรวจสอบคำร้อง
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Trail preview (1 col) */}
          <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#102746] flex items-center">
                <History className="w-4 h-4 mr-2 text-[#163B70]" />
                Audit Logs ล่าสุด
              </h3>
              <Link
                href="/faculty/audit-logs"
                className="text-xs font-semibold text-[#163B70] hover:underline"
              >
                ดูทั้งหมด →
              </Link>
            </div>

            <div className="space-y-3">
              {recentAuditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{log.action}</span>
                    <span className="text-[10px] text-slate-400">
                      {formatThaiDateTime(log.createdAt)}
                    </span>
                  </div>
                  <p className="text-slate-600 text-[11px]">
                    โดย: <strong>{log.actorName}</strong> ({log.actorRole})
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
