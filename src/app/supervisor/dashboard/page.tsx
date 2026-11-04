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
  Calendar,
  Files,
  ClipboardCheck,
  Building2,
  ArrowRight,
  Plus,
  Clock,
} from 'lucide-react';

export default async function SupervisorDashboardPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPERVISOR') {
    redirect('/login');
  }

  const supervisor = await prisma.supervisor.findUnique({
    where: { userId: user.userId },
    include: {
      assignments: {
        where: { status: 'ACTIVE' },
        include: {
          student: { include: { user: true } },
          company: true,
          application: true,
          schedules: {
            where: { status: 'SCHEDULED' },
            orderBy: { scheduledAt: 'asc' },
          },
        },
      },
      supervisionSchedules: {
        where: { status: 'SCHEDULED' },
        include: { student: true, company: true },
        orderBy: { scheduledAt: 'asc' },
      },
    },
  });

  const assignedStudentsCount = supervisor?.assignments.length || 0;
  const upcomingSchedules = supervisor?.supervisionSchedules || [];

  const pendingDocsCount = await prisma.document.count({
    where: {
      status: 'PENDING',
      application: {
        assignment: { supervisorId: supervisor?.id },
      },
    },
  });

  const completedRecordsCount = await prisma.supervisionRecord.count({
    where: { supervisorId: supervisor?.id },
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-[#163B70] to-[#285EA8] rounded-2xl p-6 sm:p-8 text-white shadow-md">
          <span className="px-3 py-1 rounded-full bg-white/10 text-[#F5C542] text-xs font-semibold backdrop-blur-xs mb-3 inline-block">
            {supervisor?.academicPosition || 'อาจารย์นิเทศ'} • {supervisor?.departmentName}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold">
            สวัสดี, {supervisor?.prefix} {supervisor?.firstName} {supervisor?.lastName}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-200">
            ระบบติดตามการนิเทศนักศึกษา ตรวจสอบเอกสาร และบันทึกผลการนิเทศในสถานประกอบการ
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/supervisor/schedule"
              className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm flex items-center"
            >
              <Calendar className="w-4 h-4 mr-1.5" />
              จัดการกำหนดการนิเทศ
            </Link>
            <Link
              href="/supervisor/documents"
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-medium rounded-xl transition-all border border-white/20 flex items-center"
            >
              <Files className="w-4 h-4 mr-1.5" />
              ตรวจสอบเอกสาร ({pendingDocsCount})
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">นักศึกษาในความดูแล</span>
              <div className="p-2 rounded-lg bg-blue-50 text-[#163B70]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {assignedStudentsCount} <span className="text-xs font-normal text-slate-400">คน</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">กำหนดการนิเทศที่นัดไว้</span>
              <div className="p-2 rounded-lg bg-violet-50 text-violet-600">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {upcomingSchedules.length} <span className="text-xs font-normal text-slate-400">ครั้ง</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">เอกสารที่รอการตรวจ</span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Files className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {pendingDocsCount} <span className="text-xs font-normal text-slate-400">ฉบับ</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">บันทึกผลนิเทศสำเร็จ</span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <ClipboardCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-800">
              {completedRecordsCount} <span className="text-xs font-normal text-slate-400">รายงาน</span>
            </div>
          </div>
        </div>

        {/* Assigned Students List */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-[#102746] flex items-center">
              <Users className="w-4 h-4 mr-2 text-[#163B70]" />
              รายชื่อนักศึกษาในความดูแล
            </h3>
            <Link
              href="/supervisor/students"
              className="text-xs font-semibold text-[#163B70] hover:underline"
            >
              ดูทั้งหมด →
            </Link>
          </div>

          {supervisor?.assignments.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl">
              ยังไม่มีนักศึกษาที่ได้รับการมอบหมายในความดูแล
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {supervisor?.assignments.map((asg) => (
                <div
                  key={asg.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-sm text-[#102746]">
                        {asg.student.prefix} {asg.student.firstName} {asg.student.lastName}
                      </span>
                      <span className="text-slate-400 font-mono">({asg.student.studentCode})</span>
                      <StatusBadge status={asg.application.status} size="sm" />
                    </div>
                    <p className="text-slate-600 mt-1">
                      สถานประกอบการ: <strong className="text-slate-800">{asg.company.companyName}</strong> • {asg.application.departmentOrPosition}
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Link
                      href={`/supervisor/schedule?assignmentId=${asg.id}`}
                      className="px-3 py-1.5 bg-[#EAF2FC] text-[#163B70] font-semibold rounded-lg hover:bg-blue-100 transition-colors"
                    >
                      นัดหมายนิเทศ
                    </Link>
                    <Link
                      href={`/supervisor/supervision?assignmentId=${asg.id}`}
                      className="px-3 py-1.5 bg-[#163B70] text-white font-semibold rounded-lg hover:bg-[#102746] transition-colors"
                    >
                      บันทึกผลนิเทศ
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
