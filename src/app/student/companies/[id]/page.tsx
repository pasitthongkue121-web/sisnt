import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import Link from 'next/link';
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  FileText,
  ArrowLeft,
  CheckCircle2,
  Users,
} from 'lucide-react';

export default async function StudentCompanyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const company = await prisma.company.findUnique({
    where: { id: params.id },
    include: {
      applications: {
        where: { studentId: user.studentId },
      },
      assignments: {
        include: { student: true },
      },
    },
  });

  if (!company) {
    notFound();
  }

  const existingApp = company.applications[0];

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/student/companies"
            className="inline-flex items-center text-xs font-semibold text-[#163B70] hover:underline mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            กลับไปหน้ารายชื่อสถานประกอบการ
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="px-2.5 py-1 bg-blue-100 text-[#163B70] text-xs font-bold rounded-lg">
                {company.businessType || 'สถานประกอบการฝึกประสบการณ์วิชาชีพ'}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746] mt-2">
                {company.companyName}
              </h1>
            </div>

            <div>
              {existingApp ? (
                <Link
                  href={`/student/applications/${existingApp.id}`}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center"
                >
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  ดูคำร้องที่คุณยื่นไว้
                </Link>
              ) : (
                <Link
                  href={`/student/applications/new?companyId=${company.id}`}
                  className="px-5 py-2.5 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  ยื่นคำร้องขอฝึกงานที่นี่
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Company Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-6">
              <div>
                <h3 className="text-sm font-bold text-[#102746] uppercase tracking-wider mb-2">
                  เกี่ยวกับสถานประกอบการ
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {company.description ||
                    'สถานประกอบการชั้นนำที่มีความร่วมมือทางวิชาการกับคณะ เปิดรับนักศึกษาเข้าฝึกประสบการณ์วิชาชีพในตำแหน่งที่หลากหลายและส่งเสริมทักษะวิชาชีพจริง'}
                </p>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <h3 className="text-sm font-bold text-[#102746] uppercase tracking-wider mb-3">
                  สถานที่ตั้ง
                </h3>
                <div className="flex items-start space-x-3 text-slate-700 text-xs sm:text-sm">
                  <MapPin className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                  <div>
                    <div>{company.address}</div>
                    <div className="text-slate-500 mt-0.5">
                      {company.district ? `${company.district}, ` : ''}
                      จังหวัด{company.province} {company.postalCode || ''}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Card */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#102746] uppercase tracking-wider pb-3 border-b border-slate-100">
                ข้อมูลการติดต่อ
              </h3>

              <div className="space-y-3 text-xs sm:text-sm">
                <div>
                  <div className="text-slate-400 text-xs">ผู้ประสานงาน</div>
                  <div className="font-semibold text-slate-800">{company.contactPerson}</div>
                </div>

                <div className="flex items-center space-x-2.5 text-slate-700">
                  <Phone className="w-4 h-4 text-[#163B70] shrink-0" />
                  <a href={`tel:${company.phone}`} className="hover:underline">
                    {company.phone}
                  </a>
                </div>

                <div className="flex items-center space-x-2.5 text-slate-700">
                  <Mail className="w-4 h-4 text-[#163B70] shrink-0" />
                  <a href={`mailto:${company.email}`} className="hover:underline truncate">
                    {company.email}
                  </a>
                </div>

                {company.website && (
                  <div className="flex items-center space-x-2.5 text-slate-700">
                    <Globe className="w-4 h-4 text-[#163B70] shrink-0" />
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#163B70] hover:underline truncate"
                    >
                      {company.website}
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#163B70] to-[#285EA8] p-6 rounded-2xl text-white shadow-xs">
              <div className="flex items-center space-x-2 font-bold text-sm text-[#F5C542]">
                <Users className="w-4 h-4" />
                <span>สถิตินักศึกษาที่ฝึกที่นี่</span>
              </div>
              <div className="mt-3 text-2xl font-extrabold">
                {company.assignments.length} คน
              </div>
              <p className="mt-1 text-xs text-slate-200">
                นักศึกษาจากคณะที่เคยและกำลังฝึกประสบการณ์วิชาชีพ ณ สถานประกอบการนี้
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
