import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import {
  FileText,
  Building2,
  Calendar,
  AlertTriangle,
  ArrowRight,
  Upload,
  UserCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default async function StudentDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = await prisma.student.findUnique({
    where: { userId: user.userId },
    include: {
      applications: {
        include: {
          company: true,
          assignment: {
            include: { supervisor: true, schedules: true },
          },
          documents: true,
        },
        orderBy: { createdAt: 'desc' },
      },
      documents: true,
    },
  });

  const latestApp = student?.applications[0];
  const pendingDocsCount = student?.documents.filter(
    (d) => d.status === 'REVISION_REQUESTED' || d.status === 'PENDING'
  ).length || 0;

  const nextSchedule = latestApp?.assignment?.schedules?.find(
    (s) => s.status === 'SCHEDULED'
  );

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#163B70] to-[#285EA8] rounded-2xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
          <div className="relative z-10">
            <span className="px-3 py-1 rounded-full bg-white/10 text-[#F5C542] text-xs font-semibold backdrop-blur-xs mb-3 inline-block">
              รหัสนักศึกษา: {student?.studentCode} • {student?.departmentName}
            </span>
            <h1 className="text-xl sm:text-2xl font-bold">
              ยินดีต้อนรับ, {student?.prefix} {student?.firstName} {student?.lastName}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-200">
              ติดตามสถานะคำร้องฝึกประสบการณ์วิชาชีพ เอกสาร และการนัดหมายนิเทศงาน
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              {!latestApp ? (
                <Link
                  href="/student/companies"
                  className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center"
                >
                  <Building2 className="w-4 h-4 mr-1.5" />
                  ค้นหาสถานประกอบการและยื่นคำร้อง
                </Link>
              ) : (
                <Link
                  href={`/student/applications/${latestApp.id}`}
                  className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center"
                >
                  <FileText className="w-4 h-4 mr-1.5" />
                  ดูรายละเอียดคำร้องล่าสุด
                </Link>
              )}
              <Link
                href="/student/documents"
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/20 flex items-center"
              >
                <Upload className="w-4 h-4 mr-1.5" />
                อัปโหลดเอกสาร
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">สถานะคำร้องล่าสุด</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#163B70]">
                <FileText className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              {latestApp ? (
                <StatusBadge status={latestApp.status} size="sm" />
              ) : (
                <span className="text-xs text-slate-400">ยังไม่มียื่นคำร้อง</span>
              )}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">สถานประกอบการ</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 truncate font-bold text-sm text-[#102746]">
              {latestApp ? latestApp.company.companyName : 'ยังไม่ได้เลือก'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">อาจารย์นิเทศประจำตัว</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <UserCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 truncate font-bold text-sm text-[#102746]">
              {latestApp?.assignment?.supervisor
                ? `${latestApp.assignment.supervisor.prefix || ''} ${latestApp.assignment.supervisor.firstName} ${latestApp.assignment.supervisor.lastName}`
                : 'รอการมอบหมาย'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">เอกสารที่ต้องส่ง/แก้ไข</span>
              <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 font-bold text-xl text-slate-800">
              {pendingDocsCount} <span className="text-xs font-normal text-slate-400">รายการ</span>
            </div>
          </div>
        </div>

        {/* Latest Application Details Card */}
        {latestApp ? (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <span className="text-xs font-semibold text-slate-400">หมายเลขคำร้อง</span>
                <h3 className="text-base font-bold text-[#102746]">
                  {latestApp.applicationNumber}
                </h3>
              </div>
              <StatusBadge status={latestApp.status} size="md" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-4">
              <div>
                <span className="text-xs text-slate-500">ตำแหน่ง / แผนก</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  {latestApp.departmentOrPosition}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-500">ช่วงเวลาการฝึก</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  {formatThaiDate(latestApp.startDate)} - {formatThaiDate(latestApp.endDate)}
                </p>
              </div>

              <div>
                <span className="text-xs text-slate-500">ปีการศึกษา / ภาคเรียน</span>
                <p className="text-sm font-semibold text-slate-800 mt-0.5">
                  {latestApp.academicYear} / {latestApp.semester}
                </p>
              </div>
            </div>

            {latestApp.decisionReason && (
              <div className="mt-2 p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-700">
                <strong className="text-[#163B70]">หมายเหตุจากคณะ/สถานประกอบการ:</strong>{' '}
                {latestApp.decisionReason}
              </div>
            )}

            {/* Next Supervision Notice */}
            {nextSchedule && (
              <div className="mt-4 p-4 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-violet-700 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-violet-900">
                      มีกำหนดการนิเทศงานที่จะมาถึง
                    </h4>
                    <p className="text-xs text-violet-700">
                      วันที่ {formatThaiDate(nextSchedule.scheduledAt)} •{' '}
                      {nextSchedule.locationOrLink || 'ไม่ระบุสถานที่'}
                    </p>
                  </div>
                </div>
                <Link
                  href="/student/supervision"
                  className="text-xs font-bold text-violet-800 hover:underline"
                >
                  ดูรายละเอียด →
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-8 text-center">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">
              ท่านยังไม่ได้ยื่นคำร้องขอฝึกประสบการณ์วิชาชีพ
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
              กรุณาค้นหาสถานประกอบการที่เปิดรับสมัคร แล้วดำเนินการกรอกแบบคำร้องออนไลน์พร้อมแนบเอกสารที่กำหนด
            </p>
            <Link
              href="/student/companies"
              className="inline-flex items-center px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all"
            >
              ค้นหาสถานประกอบการเลย
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
