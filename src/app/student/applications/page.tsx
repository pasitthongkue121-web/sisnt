'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import { FileText, Plus, ArrowRight, Building2, Calendar } from 'lucide-react';

export default function StudentApplicationsPage() {
  const [user, setUser] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/applications')
      .then((res) => res.json())
      .then((data) => {
        setApplications(data.applications || []);
        setLoading(false);
      });
  }, []);

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายการคำร้อง..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              ประวัติคำร้องขอฝึกประสบการณ์วิชาชีพ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ติดตามสถานะความคืบหน้าของคำร้องและการอนุมัติ
            </p>
          </div>

          <Link
            href="/student/companies"
            className="inline-flex items-center px-4 py-2.5 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            ยื่นคำร้องใหม่
          </Link>
        </div>

        {applications.length === 0 ? (
          <EmptyState
            title="ยังไม่มีประวัติการยื่นคำร้อง"
            description="ค้นหาสถานประกอบการที่ต้องการแล้วเริ่มส่งคำร้องขอฝึกงานได้ทันที"
            actionText="ค้นหาสถานประกอบการ"
            onAction={() => window.location.href = '/student/companies'}
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-sm sm:text-base text-[#102746]">
                      {app.applicationNumber}
                    </span>
                    <StatusBadge status={app.status} size="sm" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center font-medium text-slate-700">
                      <Building2 className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {app.company.companyName}
                    </span>
                    <span>ตำแหน่ง: {app.departmentOrPosition}</span>
                    <span className="flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                      {formatThaiDate(app.startDate)} - {formatThaiDate(app.endDate)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end space-x-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <span className="text-xs text-slate-400">
                    ปีการศึกษา {app.academicYear}/{app.semester}
                  </span>
                  <Link
                    href={`/student/applications/${app.id}`}
                    className="inline-flex items-center px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-semibold rounded-xl transition-all shadow-xs"
                  >
                    ดูรายละเอียด
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
