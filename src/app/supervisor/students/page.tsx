'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import { Users, Search, Phone, Building2, Calendar, ClipboardCheck } from 'lucide-react';

export default function SupervisorStudentsPage() {
  const [user, setUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/assignments')
      .then((res) => res.json())
      .then((data) => {
        setAssignments(data.assignments || []);
        setLoading(false);
      });
  }, []);

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายชื่อนักศึกษา..." />;

  const filtered = assignments.filter((a) => {
    const term = search.toLowerCase();
    const stdName = `${a.student.firstName} ${a.student.lastName}`.toLowerCase();
    const compName = a.company.companyName.toLowerCase();
    const code = a.student.studentCode.toLowerCase();
    return stdName.includes(term) || compName.includes(term) || code.includes(term);
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            นักศึกษาในความดูแล
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            รายชื่อนักศึกษาฝึกงานที่ท่านได้รับมอบหมายให้เป็นอาจารย์นิเทศ
          </p>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อนักศึกษา, รหัสนักศึกษา หรือสถานประกอบการ..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="ไม่พบนักศึกษาในความดูแล"
            description="ยังไม่มีนักศึกษาที่ตรงกับคำค้นหา หรือคณะยังไม่ได้มอบหมายนักศึกษาให้ท่าน"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-mono text-slate-400 font-semibold">
                        {item.student.studentCode}
                      </span>
                      <h3 className="text-base font-bold text-[#102746]">
                        {item.student.prefix} {item.student.firstName} {item.student.lastName}
                      </h3>
                      <p className="text-xs text-slate-500">{item.student.departmentName}</p>
                    </div>
                    <StatusBadge status={item.application.status} size="sm" />
                  </div>

                  <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 text-slate-600">
                    <p className="font-semibold text-slate-800 flex items-center">
                      <Building2 className="w-3.5 h-3.5 mr-1.5 text-[#163B70] shrink-0" />
                      {item.company.companyName}
                    </p>
                    <p>ตำแหน่ง: {item.application.departmentOrPosition}</p>
                    <p className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                      นักศึกษา: {item.student.phone || '-'}
                    </p>
                    <p className="text-slate-400 text-[11px]">
                      ช่วงเวลา: {formatThaiDate(item.application.startDate)} - {formatThaiDate(item.application.endDate)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-end space-x-2">
                  <Link
                    href={`/supervisor/schedule?assignmentId=${item.id}`}
                    className="px-3 py-1.5 bg-[#EAF2FC] text-[#163B70] hover:bg-blue-100 text-xs font-semibold rounded-lg transition-colors flex items-center"
                  >
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    นัดหมาย
                  </Link>
                  <Link
                    href={`/supervisor/supervision?assignmentId=${item.id}`}
                    className="px-3 py-1.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-semibold rounded-lg transition-colors flex items-center shadow-xs"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 mr-1" />
                    บันทึกผล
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
