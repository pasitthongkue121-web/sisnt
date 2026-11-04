'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import {
  FileSpreadsheet,
  Download,
  CheckCircle2,
  TrendingUp,
  Users,
  Building2,
  Calendar,
  ClipboardCheck,
  FileText,
  Clock,
  Layers,
} from 'lucide-react';

export default function FacultyReportsPage() {
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats || {});
        setLoading(false);
      });
  }, []);

  if (loading || !user) return <LoadingSpinner text="กำลังประมวลผลรายงาน..." />;

  const reportItems = [
    {
      title: '1. รายชื่อนักศึกษาที่เข้าฝึกในสถานประกอบการ',
      desc: 'รายชื่อนักศึกษาที่ได้รับอนุมัติและอยู่ระหว่างฝึกงาน พร้อมสังกัดและอาจารย์นิเทศ',
      exportType: 'students_in_training',
      icon: Users,
      color: 'bg-blue-50 text-[#163B70]',
    },
    {
      title: '2. รายงานสถานะคำร้องขอฝึกงาน',
      desc: 'ข้อมูลคำร้องทั้งหมดทุกสถานะ รายละเอียดตำแหน่งงาน และผลการพิจารณา',
      exportType: 'applications',
      icon: FileText,
      color: 'bg-emerald-50 text-emerald-700',
    },
    {
      title: '3. รายงานรายชื่อสถานประกอบการ',
      desc: 'ทำเนียบสถานประกอบการ ที่อยู่ เบอร์โทร ผู้ประสานงาน และจำนวนนักศึกษาที่รับ',
      exportType: 'companies',
      icon: Building2,
      color: 'bg-amber-50 text-amber-700',
    },
    {
      title: '4. รายงานการมอบหมายอาจารย์นิเทศ',
      desc: 'ความสัมพันธ์การจับคู่ระหว่างนักศึกษา อาจารย์นิเทศ และสถานประกอบการ',
      exportType: 'assignments',
      icon: ClipboardCheck,
      color: 'bg-indigo-50 text-indigo-700',
    },
    {
      title: '5. รายงานกำหนดการนิเทศงาน',
      desc: 'ตารางนัดหมายการนิเทศ วันที่ เวลา สถานที่ หรือลิงก์การประชุมออนไลน์',
      exportType: 'supervision_schedules',
      icon: Calendar,
      color: 'bg-violet-50 text-violet-700',
    },
    {
      title: '6. รายงานผลการนิเทศและข้อเสนอแนะ',
      desc: 'บันทึกการติดตามผล ความก้าวหน้า ปัญหา และข้อเสนอแนะของอาจารย์นิเทศ',
      exportType: 'supervision_records',
      icon: CheckCircle2,
      color: 'bg-teal-50 text-teal-700',
    },
    {
      title: '7. รายงานเอกสารที่รอตรวจสอบ',
      desc: 'รายการเอกสารประกอบการฝึกงานที่รออาจารย์หรือคณะตรวจสอบและอนุมัติ',
      exportType: 'pending_documents',
      icon: FileSpreadsheet,
      color: 'bg-rose-50 text-rose-700',
    },
    {
      title: '8. รายงานงานค้างและรายการติดตาม',
      desc: 'สรุปคำร้องที่รอตรวจสอบ รอยืนยันจากสถานประกอบการ หรือรอการแก้ไข',
      exportType: 'pending_tasks',
      icon: Clock,
      color: 'bg-orange-50 text-orange-700',
    },
    {
      title: '9. รายงานภาพรวมตามปีการศึกษาและภาคเรียน',
      desc: 'สถิติและข้อมูลการฝึกงานเปรียบเทียบตามปีการศึกษาและภาคเรียนของคณะ',
      exportType: 'academic_overview',
      icon: Layers,
      color: 'bg-cyan-50 text-cyan-800',
    },
  ];

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            ศูนย์รายงานและข้อมูลสถิติ (Reports & Exports Center)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            รายงานมาตรฐาน 9 ประเภทตามข้อกำหนดของคณะ รองรับการส่งออกไฟล์ CSV พร้อมเข้ารหัสภาษาไทย UTF-8 BOM
          </p>
        </div>

        {/* Statistical Summary Box */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#102746] flex items-center">
            <TrendingUp className="w-4 h-4 mr-2 text-[#163B70]" />
            สถิติตัวชี้วัดการดำเนินงาน (คำนวณจากฐานข้อมูลจริง)
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">อัตราการผ่านการอนุมัติ</span>
              <p className="text-xl font-extrabold text-[#163B70] mt-1">
                {stats?.totalApplications > 0
                  ? `${Math.round(((stats.approvedApplications + stats.inProgress + stats.completedInternships) / stats.totalApplications) * 100)}%`
                  : '0%'}
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">นักศึกษาที่กำลังฝึกงาน</span>
              <p className="text-xl font-extrabold text-emerald-600 mt-1">
                {stats?.inProgress || 0} คน
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">เสร็จสิ้นกระบวนการครบถ้วน</span>
              <p className="text-xl font-extrabold text-purple-600 mt-1">
                {stats?.completedInternships || 0} คน
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">สถานประกอบการที่เปิดรับ</span>
              <p className="text-xl font-extrabold text-slate-800 mt-1">
                {stats?.totalCompanies || 0} แห่ง
              </p>
            </div>
          </div>
        </div>

        {/* 9 Export Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs flex flex-col justify-between hover:border-[#163B70] transition-all"
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center mb-3`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-[#102746]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <a
                  href={`/api/reports?export=${item.exportType}`}
                  download
                  className="mt-5 inline-flex items-center justify-center px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  ส่งออกรายงาน (CSV)
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
