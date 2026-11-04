'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { formatThaiDate } from '@/lib/utils';
import { Check, X, FileText, CheckCircle2, User, Calendar, Clock } from 'lucide-react';

export default function CompanyApplicationsPage() {
  const [user, setUser] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Modal State
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [decisionAction, setDecisionAction] = useState<'ACCEPT' | 'REJECT'>('ACCEPT');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchApps = async () => {
    try {
      const query = new URLSearchParams();
      if (statusFilter !== 'ALL') query.set('status', statusFilter);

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
  }, [statusFilter]);

  const handleDecisionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/applications/${selectedApp.id}/workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: decisionAction,
          reason,
        }),
      });

      if (res.ok) {
        setSelectedApp(null);
        setReason('');
        fetchApps();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาด');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายการคำร้อง..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              พิจารณาคำร้องขอฝึกประสบการณ์วิชาชีพ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ตรวจสอบประวัตินักศึกษา และยืนยันการตอบรับหรือปฏิเสธการเข้าฝึกงาน
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            >
              <option value="ALL">ทุกสถานะ</option>
              <option value="PENDING_COMPANY">รอสถานประกอบการพิจารณา</option>
              <option value="COMPANY_ACCEPTED">ตอบรับแล้ว</option>
              <option value="COMPANY_REJECTED">ปฏิเสธแล้ว</option>
            </select>
          </div>
        </div>

        {applications.length === 0 ? (
          <EmptyState
            title="ไม่พบคำร้องที่ตรงตามเงื่อนไข"
            description="ยังไม่มีคำร้องส่งถึงสถานประกอบการ หรือไม่มีรายการตามตัวกรองที่เลือก"
          />
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-base text-[#102746]">
                      {app.student.prefix} {app.student.firstName} {app.student.lastName}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      ({app.student.studentCode})
                    </span>
                    <StatusBadge status={app.status} size="sm" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span>
                      ตำแหน่ง: <strong className="text-slate-800">{app.departmentOrPosition}</strong>
                    </span>
                    <span>หลักสูตร: {app.student.program}</span>
                    <span>เกรดเฉลี่ย (GPA): {app.student.gpa || '-'}</span>
                    <span>เบอร์โทร: {app.student.phone || '-'}</span>
                  </div>

                  <p className="text-xs text-slate-400">
                    ช่วงเวลาฝึกงาน: {formatThaiDate(app.startDate)} - {formatThaiDate(app.endDate)} • ปีการศึกษา {app.academicYear}/{app.semester}
                  </p>
                </div>

                <div className="flex items-center space-x-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 justify-end">
                  {app.status === 'PENDING_COMPANY' ? (
                    <button
                      onClick={() => {
                        setSelectedApp(app);
                        setDecisionAction('ACCEPT');
                        setReason('');
                      }}
                      className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                    >
                      พิจารณาคำร้องนี้
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 italic">
                      ดำเนินการพิจารณาแล้ว
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Consideration Modal */}
        <Modal
          isOpen={!!selectedApp}
          onClose={() => setSelectedApp(null)}
          title={`พิจารณาคำร้อง: ${selectedApp?.student?.firstName} ${selectedApp?.student?.lastName}`}
        >
          <form onSubmit={handleDecisionSubmit} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <p>
                <strong>ตำแหน่งที่ขอฝึกงาน:</strong> {selectedApp?.departmentOrPosition}
              </p>
              <p>
                <strong>ช่วงเวลา:</strong> {formatThaiDate(selectedApp?.startDate)} -{' '}
                {formatThaiDate(selectedApp?.endDate)}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ผลการพิจารณาของสถานประกอบการ <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDecisionAction('ACCEPT')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                    decisionAction === 'ACCEPT'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>ยืนยันรับเข้าฝึกงาน</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDecisionAction('REJECT')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                    decisionAction === 'REJECT'
                      ? 'border-rose-600 bg-rose-50 text-rose-800 ring-2 ring-rose-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <X className="w-4 h-4 text-rose-600" />
                  <span>ปฏิเสธคำร้อง</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เหตุผลหรือเงื่อนไขเพิ่มเติม{' '}
                {decisionAction === 'REJECT' && <span className="text-red-500">*</span>}
              </label>
              <textarea
                rows={3}
                required={decisionAction === 'REJECT'}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={
                  decisionAction === 'ACCEPT'
                    ? 'เช่น ผ่านการสัมภาษณ์ทางเทคนิค พร้อมเริ่มงานวันที่กำหนด...'
                    : 'ระบุเหตุผล เช่น ตำแหน่งงานเต็มแล้ว หรือคุณสมบัติไม่ตรงตามที่ต้องการ...'
                }
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE3ED] focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl shadow-xs"
              >
                {submitting ? 'กำลังบันทึก...' : 'บันทึกผลการพิจารณา'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
