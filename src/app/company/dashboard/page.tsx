import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import {
  Building2,
  FileText,
  Users,
  Calendar,
  ArrowRight,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default async function CompanyDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  const companyUser = await prisma.companyUser.findFirst({
    where: { userId: user.userId },
    include: { company: true },
  });

  const company = companyUser?.company;

  const [
    pendingAppsCount,
    acceptedAppsCount,
    activeInternsCount,
    upcomingVisitsCount,
  ] = await Promise.all([
    prisma.application.count({
      where: { companyId: company?.id, status: 'PENDING_COMPANY' },
    }),
    prisma.application.count({
      where: { companyId: company?.id, status: 'COMPANY_ACCEPTED' },
    }),
    prisma.assignment.count({
      where: { companyId: company?.id, status: 'ACTIVE' },
    }),
    prisma.supervisionSchedule.count({
      where: { companyId: company?.id, status: 'SCHEDULED' },
    }),
  ]);

  const recentApplications = await prisma.application.findMany({
    where: {
      companyId: company?.id,
      status: {
        in: ['PENDING_COMPANY', 'COMPANY_ACCEPTED', 'COMPANY_REJECTED', 'APPROVED', 'ASSIGNED', 'IN_PROGRESS'],
      },
    },
    include: { student: true },
    orderBy: { createdAt: 'desc' },
    take: 5,
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#163B70] to-[#285EA8] rounded-2xl p-6 sm:p-8 text-white shadow-md">
          <span className="px-3 py-1 rounded-full bg-white/10 text-[#F5C542] text-xs font-semibold backdrop-blur-xs mb-3 inline-block">
            สถานประกอบการพันธมิตร
          </span>
          <h1 className="text-xl sm:text-2xl font-bold">
            {company?.companyName || 'สถานประกอบการ'}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-200">
            พิจารณาคำร้องรับนักศึกษาเข้าฝึกงาน ประสานงานกับอาจารย์นิเทศ และประเมินผลการฝึกประสบการณ์
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/company/applications"
              className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center"
            >
              <FileText className="w-4 h-4 mr-1.5" />
              พิจารณาคำร้องรอตรวจสอบ ({pendingAppsCount})
            </Link>
            <Link
              href="/company/students"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/20 flex items-center"
            >
              <Users className="w-4 h-4 mr-1.5" />
              รายชื่อนักศึกษาฝึกงาน ({activeInternsCount})
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">คำร้องรอการพิจารณา</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {pendingAppsCount} <span className="text-xs font-normal text-slate-400">รายการ</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">นักศึกษาที่ตอบรับแล้ว</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {acceptedAppsCount} <span className="text-xs font-normal text-slate-400">คน</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">กำลังปฏิบัติงานฝึกงาน</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#163B70]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {activeInternsCount} <span className="text-xs font-normal text-slate-400">คน</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">อาจารย์นัดหมายนิเทศ</span>
              <div className="p-2 rounded-lg bg-violet-50 text-violet-600">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {upcomingVisitsCount} <span className="text-xs font-normal text-slate-400">ครั้ง</span>
            </div>
          </div>
        </div>

        {/* Recent Applications Table */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#102746]">
              คำร้องขอฝึกงานล่าสุด
            </h3>
            <Link
              href="/company/applications"
              className="text-xs font-semibold text-[#163B70] hover:underline"
            >
              ดูทั้งหมด →
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl">
              ยังไม่มีคำร้องส่งถึงสถานประกอบการในขณะนี้
            </p>
          ) : (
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
                      <span className="text-slate-400 font-mono">({app.student.studentCode})</span>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                    <p className="text-slate-600 mt-1">
                      ตำแหน่ง: <strong className="text-slate-800">{app.departmentOrPosition}</strong> • ช่วงเวลา: {formatThaiDate(app.startDate)} - {formatThaiDate(app.endDate)}
                    </p>
                  </div>

                  <Link
                    href="/company/applications"
                    className="px-3 py-1.5 bg-[#163B70] text-white font-semibold rounded-lg hover:bg-[#102746] transition-colors self-start sm:self-center"
                  >
                    พิจารณาคำร้อง
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
