import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { Building2, MapPin, Phone, Mail, Globe, ShieldCheck } from 'lucide-react';

export default async function CompanyProfilePage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  const companyUser = await prisma.companyUser.findFirst({
    where: { userId: user.userId },
    include: {
      company: {
        include: {
          companyUsers: {
            include: { user: true },
          },
        },
      },
    },
  });

  const company = companyUser?.company;

  return (
    <AppLayout user={user}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            ข้อมูลสถานประกอบการ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            รายละเอียดองค์กรและข้อมูลผู้ประสานงานหลัก
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-6 sm:p-8 space-y-6">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EAF2FC] text-[#163B70] flex items-center justify-center shrink-0">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#163B70] border border-blue-200">
                {company?.businessType || 'เทคโนโลยีสารสนเทศ'}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-[#102746] mt-1.5">
                {company?.companyName}
              </h2>
              {company?.registrationNumber && (
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  เลขทะเบียนนิติบุคคล: {company.registrationNumber}
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
            <p>{company?.description || 'ไม่มีคำอธิบายเพิ่มเติม'}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 font-medium">ที่ตั้งสำนักงาน</span>
              <p className="font-semibold text-slate-800 flex items-start">
                <MapPin className="w-4 h-4 mr-1.5 text-slate-400 shrink-0 mt-0.5" />
                {company?.address} จ.{company?.province} {company?.postalCode}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">ผู้ประสานงานหลัก</span>
              <p className="font-semibold text-slate-800 flex items-start">
                <Phone className="w-4 h-4 mr-1.5 text-slate-400 shrink-0 mt-0.5" />
                {company?.contactPerson} ({company?.phone})
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">อีเมลติดต่อ</span>
              <p className="font-semibold text-slate-800 flex items-start">
                <Mail className="w-4 h-4 mr-1.5 text-slate-400 shrink-0 mt-0.5" />
                {company?.email}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">เว็บไซต์</span>
              <p className="font-semibold text-slate-800 flex items-start">
                <Globe className="w-4 h-4 mr-1.5 text-slate-400 shrink-0 mt-0.5" />
                {company?.website || '-'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
