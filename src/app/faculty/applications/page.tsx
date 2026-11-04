'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import { Search, Filter, ArrowRight, Building2, User, FileText, Download } from 'lucide-react';

export default function FacultyApplicationsPage() {
  const [user, setUser] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [academicYear, setAcademicYear] = useState('2567');

  const fetchApps = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (status !== 'ALL') query.set('status', status);
      if (academicYear) query.set('academicYear', academicYear);

      const res = await fetch(`/api/applications?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data.applications || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });
  }, []);

  useEffect(() => {
    fetchApps();
  }, [status, academicYear]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchApps();
  };

  if (!user) return <LoadingSpinner text="กำลังโหลด..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              รายการคำร้องขอฝึกประสบการณ์วิชาชีพ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ตรวจสอบคำร้อง อนุมัติ ส่งต่อสถานประกอบการ และมอบหมายอาจารย์นิเทศ
            </p>
          </div>

          <a
            href="/api/reports?export=applications"
            download
            className="inline-flex items-center px-4 py-2.5 bg-white border border-[#DCE3ED] hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-all shadow-xs self-start sm:self-auto"
          >
            <Download className="w-4 h-4 mr-1.5 text-slate-500" />
            ส่งออก CSV (Excel)
          </a>
        </div>

        {/* Filter Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-2 relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อนักศึกษา, รหัส, สถานประกอบการ หรือเลขที่คำร้อง..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            <div>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="ALL">ทุกสถานะ</option>
                <option value="SUBMITTED">ส่งคำร้องแล้ว (รอคณะตรวจ)</option>
                <option value="UNDER_REVIEW">กำลังตรวจสอบ</option>
                <option value="REVISION_REQUIRED">รอแก้ไข</option>
                <option value="PENDING_COMPANY">รอสถานประกอบการพิจารณา</option>
                <option value="COMPANY_ACCEPTED">สถานประกอบการตอบรับ</option>
                <option value="APPROVED">คณะอนุมัติแล้ว</option>
                <option value="ASSIGNED">มอบหมายอาจารย์แล้ว</option>
                <option value="IN_PROGRESS">กำลังฝึกงาน</option>
                <option value="COMPLETED">เสร็จสิ้นกระบวนการ</option>
              </select>
            </div>

            <div className="flex space-x-2">
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="2567">ปี 2567</option>
                <option value="2568">ปี 2568</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shrink-0"
              >
                ค้นหา
              </button>
            </div>
          </form>
        </div>

        {/* Applications List */}
        {loading ? (
          <LoadingSpinner text="กำลังโหลดรายการคำร้อง..." />
        ) : applications.length === 0 ? (
          <EmptyState
            title="ไม่พบคำร้องตามเงื่อนไขที่กำหนด"
            description="กรุณาปรับตัวกรองสถานะหรือคำค้นหาเพื่อค้นหาอีกครั้ง"
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#F5F7FB] border-b border-[#DCE3ED] text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="px-5 py-3.5">เลขที่คำร้อง</th>
                    <th className="px-5 py-3.5">นักศึกษา</th>
                    <th className="px-5 py-3.5">สถานประกอบการ</th>
                    <th className="px-5 py-3.5">ตำแหน่งงาน</th>
                    <th className="px-5 py-3.5">สถานะ</th>
                    <th className="px-5 py-3.5">อาจารย์นิเทศ</th>
                    <th className="px-5 py-3.5 text-right">ดำเนินการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-mono font-bold text-[#102746]">
                        {app.applicationNumber}
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {app.student.prefix} {app.student.firstName} {app.student.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {app.student.studentCode} • {app.student.program}
                        </div>
                      </td>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {app.company.companyName}
                        <div className="text-[11px] text-slate-400">จ.{app.company.province}</div>
                      </td>
                      <td className="px-5 py-4">{app.departmentOrPosition}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={app.status} size="sm" />
                      </td>
                      <td className="px-5 py-4">
                        {app.assignment?.supervisor ? (
                          <span className="font-medium text-[#163B70]">
                            {app.assignment.supervisor.prefix} {app.assignment.supervisor.firstName} {app.assignment.supervisor.lastName}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">ยังไม่มอบหมาย</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/faculty/applications/${app.id}`}
                          className="inline-flex items-center px-3 py-1.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                        >
                          จัดการ
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
