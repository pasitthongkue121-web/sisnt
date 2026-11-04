'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatThaiDateTime } from '@/lib/utils';
import { SUPERVISION_TYPES } from '@/lib/constants';
import { Calendar, UserCheck, MapPin, CheckCircle2, Clock } from 'lucide-react';

export default function CompanySupervisionPage() {
  const [user, setUser] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/supervision/schedules')
      .then((res) => res.json())
      .then((data) => {
        setSchedules(data.schedules || []);
        setLoading(false);
      });
  }, []);

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดกำหนดการนิเทศ..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            กำหนดการนิเทศจากมหาวิทยาลัย
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            นัดหมายการเข้าตรวจเยี่ยมสถานประกอบการหรือการประชุมออนไลน์จากอาจารย์นิเทศ
          </p>
        </div>

        {schedules.length === 0 ? (
          <EmptyState
            title="ยังไม่มีกำหนดการนิเทศในขณะนี้"
            description="เมื่ออาจารย์นิเทศได้สร้างนัดหมายเข้าตรวจนิเทศ รายการนัดหมายจะปรากฏขึ้นพร้อมการแจ้งเตือน"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schedules.map((sch) => (
              <div
                key={sch.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#163B70]">
                      {SUPERVISION_TYPES[sch.supervisionType] || sch.supervisionType}
                    </span>
                    <h3 className="text-base font-bold text-[#102746] mt-2">
                      นักศึกษา: {sch.student?.firstName} {sch.student?.lastName}
                    </h3>
                    <p className="text-xs text-slate-500">
                      อาจารย์นิเทศ: {sch.supervisor?.prefix} {sch.supervisor?.firstName} {sch.supervisor?.lastName}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                      sch.status === 'COMPLETED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-violet-100 text-violet-800'
                    }`}
                  >
                    {sch.status === 'COMPLETED' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                        เสร็จสิ้นแล้ว
                      </>
                    ) : (
                      <>
                        <Clock className="w-3.5 h-3.5 mr-1" />
                        นัดหมายแล้ว
                      </>
                    )}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1 text-slate-600">
                  <p className="font-semibold text-slate-800 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#163B70]" />
                    วันเวลานัดหมาย: {formatThaiDateTime(sch.scheduledAt)}
                  </p>
                  <p className="flex items-center">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                    สถานที่ / ช่องทาง: {sch.locationOrLink || 'ตามที่ตกลงร่วมกัน'}
                  </p>
                  {sch.description && (
                    <p className="text-slate-500 mt-1 italic">
                      หัวข้อติดตาม: &quot;{sch.description}&quot;
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
