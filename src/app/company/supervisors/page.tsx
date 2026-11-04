import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { formatThaiDate } from '@/lib/utils';
import {
  Users,
  Phone,
  Mail,
  Building2,
  Calendar,
  GraduationCap,
  MessageSquare,
} from 'lucide-react';

export default async function CompanySupervisorsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  const companyId = user.companyId;
  if (!companyId) {
    redirect('/login');
  }

  const assignments = await prisma.assignment.findMany({
    where: { companyId },
    include: {
      supervisor: { include: { user: true } },
      student: true,
      schedules: {
        where: { status: 'SCHEDULED' },
        orderBy: { scheduledAt: 'asc' },
      },
    },
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            อาจารย์นิเทศประจำนักศึกษา (Faculty Supervisors)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ข้อมูลอาจารย์นิเทศจากมหาวิทยาลัยที่รับผิดชอบดูแลนักศึกษาฝึกงานในสถานประกอบการของท่าน
          </p>
        </div>

        {assignments.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#DCE3ED]">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">ยังไม่มีการมอบหมายอาจารย์นิเทศ</h3>
            <p className="text-xs text-slate-500 mt-1">
              เมื่อคณะมอบหมายอาจารย์นิเทศสำหรับนักศึกษาที่ฝึกงาน ข้อมูลการติดต่อจะแสดงที่นี่
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {assignments.map((a) => {
              const sup = a.supervisor;
              const nextSchedule = a.schedules[0];

              return (
                <div
                  key={a.id}
                  className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4 hover:border-[#163B70] transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#163B70] to-[#285EA8] border border-[#F5C542] flex items-center justify-center text-white font-extrabold text-base shadow-xs">
                        {sup.firstName[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-[#102746]">
                          {sup.prefix || ''}{sup.firstName} {sup.lastName}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {sup.academicPosition || 'อาจารย์ประจำสาขา'} • {sup.departmentName}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1.5 border border-slate-100">
                    <div className="text-slate-400 font-medium">ดูแลนักศึกษา:</div>
                    <div className="font-bold text-slate-800">
                      {a.student.prefix || ''}{a.student.firstName} {a.student.lastName} ({a.student.studentCode})
                    </div>
                  </div>

                  {nextSchedule && (
                    <div className="p-3 bg-amber-50/60 rounded-xl text-xs space-y-1 border border-amber-200">
                      <div className="text-amber-800 font-bold flex items-center">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        กำหนดการนิเทศครั้งถัดไป:
                      </div>
                      <div className="text-slate-800 font-semibold">
                        {formatThaiDate(nextSchedule.scheduledAt)} (
                        {nextSchedule.supervisionType === 'ON_SITE' ? 'เข้าเยี่ยมสถานที่' : 'ออนไลน์'})
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-4 text-xs">
                    {sup.phone && (
                      <a
                        href={`tel:${sup.phone}`}
                        className="inline-flex items-center text-[#163B70] font-semibold hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5 mr-1 text-[#F5C542]" />
                        {sup.phone}
                      </a>
                    )}
                    {sup.email && (
                      <a
                        href={`mailto:${sup.email}`}
                        className="inline-flex items-center text-[#163B70] font-semibold hover:underline"
                      >
                        <Mail className="w-3.5 h-3.5 mr-1 text-[#F5C542]" />
                        {sup.email}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
