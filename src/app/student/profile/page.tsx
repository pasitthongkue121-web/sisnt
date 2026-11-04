import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProfileEditor } from './ProfileEditor';
import {
  GraduationCap,
  Building2,
  BookOpen,
  Award,
  Calendar,
  ShieldCheck,
} from 'lucide-react';

export default async function StudentProfilePage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = await prisma.student.findUnique({
    where: { userId: user.userId },
    include: {
      user: true,
      applications: {
        include: { company: true },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!student) {
    redirect('/login');
  }

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            ข้อมูลส่วนตัวและการศึกษา
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ตรวจสอบข้อมูลทางวิชาการและจัดการข้อมูลติดต่อสำหรับการฝึกประสบการณ์วิชาชีพ
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Academic Info Card (Read-only) */}
          <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-6">
            <div className="text-center pb-6 border-b border-slate-100">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#163B70] to-[#285EA8] border-2 border-[#F5C542] flex items-center justify-center text-white font-extrabold text-2xl mx-auto shadow-md">
                {student.firstName[0]}
                {student.lastName[0]}
              </div>
              <h2 className="mt-4 font-bold text-base sm:text-lg text-[#102746]">
                {student.prefix || ''} {student.firstName} {student.lastName}
              </h2>
              <span className="inline-block px-3 py-1 bg-[#EAF2FC] text-[#163B70] text-xs font-semibold rounded-full mt-1">
                รหัสประจำตัว: {student.studentCode}
              </span>
            </div>

            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex items-start space-x-3 text-slate-600">
                <Building2 className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-400 text-xs">คณะ</div>
                  <div className="font-semibold text-slate-800">{student.facultyName}</div>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-slate-600">
                <BookOpen className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-400 text-xs">สาขาวิชา</div>
                  <div className="font-semibold text-slate-800">{student.departmentName}</div>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-slate-600">
                <GraduationCap className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                <div>
                  <div className="text-slate-400 text-xs">หลักสูตร / ชั้นปี</div>
                  <div className="font-semibold text-slate-800">
                    {student.program || '-'} (ชั้นปีที่ {student.yearLevel})
                  </div>
                </div>
              </div>

              {student.gpa !== null && student.gpa !== undefined && (
                <div className="flex items-start space-x-3 text-slate-600">
                  <Award className="w-4 h-4 text-[#F5C542] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-slate-400 text-xs">เกรดเฉลี่ยสะสม (GPAX)</div>
                    <div className="font-bold text-[#102746] text-base">{student.gpa.toFixed(2)}</div>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex items-center space-x-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>ข้อมูลวิชาการควบคุมโดยสำนักงานคณะ</span>
              </div>
            </div>
          </div>

          {/* Editable Contact Info Form */}
          <div className="lg:col-span-2">
            <ProfileEditor
              initialData={{
                phone: student.phone || '',
                address: student.address || '',
                emergencyContact: student.emergencyContact || '',
                email: student.user.email,
              }}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
