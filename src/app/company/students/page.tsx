'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import { Users, Phone, Mail, Calendar, UserCheck } from 'lucide-react';

export default function CompanyStudentsPage() {
  const [user, setUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายชื่อนักศึกษาฝึกงาน..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            รายชื่อนักศึกษาฝึกประสบการณ์วิชาชีพ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            นักศึกษาที่ได้รับการอนุมัติและปฏิบัติงานในสถานประกอบการของท่าน
          </p>
        </div>

        {assignments.length === 0 ? (
          <EmptyState
            title="ยังไม่มีนักศึกษาฝึกงานในขณะนี้"
            description="เมื่อท่านยืนยันตอบรับคำร้องและคณะอนุมัติการส่งตัวแล้ว รายชื่อนักศึกษาจะปรากฏที่นี่"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((asg) => (
              <div
                key={asg.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-xs font-mono text-slate-400 font-semibold">
                      {asg.student.studentCode}
                    </span>
                    <h3 className="text-base font-bold text-[#102746]">
                      {asg.student.prefix} {asg.student.firstName} {asg.student.lastName}
                    </h3>
                    <p className="text-xs text-slate-500">{asg.student.departmentName}</p>
                  </div>
                  <StatusBadge status={asg.application.status} size="sm" />
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-600">
                  <p>
                    ตำแหน่ง: <strong className="text-slate-800">{asg.application.departmentOrPosition}</strong>
                  </p>
                  <p className="flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    ช่วงเวลา: {formatThaiDate(asg.application.startDate)} - {formatThaiDate(asg.application.endDate)}
                  </p>
                  <p className="flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    โทรศัพท์: {asg.student.phone || '-'}
                  </p>
                  <div className="pt-2 border-t border-slate-200">
                    <p className="flex items-center font-medium text-[#163B70]">
                      <UserCheck className="w-3.5 h-3.5 mr-1.5 shrink-0" />
                      อาจารย์นิเทศ:{' '}
                      {asg.supervisor
                        ? `${asg.supervisor.prefix || ''} ${asg.supervisor.firstName} ${asg.supervisor.lastName} (โทร. ${asg.supervisor.phone || '-'})`
                        : 'รอการแต่งตั้ง'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
