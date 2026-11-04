'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Users, Phone, Mail, GraduationCap, Building2 } from 'lucide-react';

export default function FacultySupervisorsPage() {
  const [user, setUser] = useState<any>(null);
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/supervisors')
      .then((res) => res.json())
      .then((data) => {
        setSupervisors(data.supervisors || []);
        setLoading(false);
      });
  }, []);

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายชื่ออาจารย์นิเทศ..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            คณาจารย์และอาจารย์นิเทศประจำคณะ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            รายชื่ออาจารย์ผู้รับผิดชอบการนิเทศนักศึกษาและภาระงานในความดูแล
          </p>
        </div>

        {supervisors.length === 0 ? (
          <EmptyState title="ไม่พบข้อมูลอาจารย์นิเทศ" />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {supervisors.map((sup) => (
              <div
                key={sup.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400">
                        {sup.facultyName}
                      </span>
                      <h3 className="text-base font-bold text-[#102746] mt-0.5">
                        {sup.prefix} {sup.firstName} {sup.lastName}
                      </h3>
                      <p className="text-xs text-[#285EA8] font-medium">
                        {sup.academicPosition || 'อาจารย์ประจำสาขา'}
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70] font-bold text-base">
                      {sup.firstName.charAt(0)}
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-600">
                    <p className="flex items-center">
                      <GraduationCap className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      สาขาวิชา: {sup.departmentName}
                    </p>
                    <p className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      โทรศัพท์: {sup.phone || '-'}
                    </p>
                    <p className="flex items-center">
                      <Mail className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      อีเมล: {sup.email || '-'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    นักศึกษาในความดูแล:{' '}
                    <strong className="text-[#163B70] font-bold">
                      {sup._count?.assignments || 0} คน
                    </strong>
                  </span>
                  <span className="text-slate-500">
                    นัดหมายนิเทศ: <strong>{sup._count?.supervisionSchedules || 0} ครั้ง</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
