'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { formatThaiDate, formatThaiDateTime } from '@/lib/utils';
import { SUPERVISION_TYPES } from '@/lib/constants';
import { Calendar, Plus, MapPin, Building2, User, Clock, CheckCircle2 } from 'lucide-react';

function SupervisorScheduleContent() {
  const searchParams = useSearchParams();
  const preAssignmentId = searchParams.get('assignmentId') || '';

  const [user, setUser] = useState<any>(null);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [assignmentId, setAssignmentId] = useState(preAssignmentId);
  const [scheduledAt, setScheduledAt] = useState('');
  const [supervisionType, setSupervisionType] = useState('ON_SITE');
  const [locationOrLink, setLocationOrLink] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [resSch, resAsg] = await Promise.all([
        fetch('/api/supervision/schedules'),
        fetch('/api/assignments'),
      ]);

      if (resSch.ok) {
        const d = await resSch.json();
        setSchedules(d.schedules || []);
      }
      if (resAsg.ok) {
        const d = await resAsg.json();
        setAssignments(d.assignments || []);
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
    fetchData();
  }, []);

  useEffect(() => {
    if (preAssignmentId) {
      setAssignmentId(preAssignmentId);
      setModalOpen(true);
    }
  }, [preAssignmentId]);

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentId || !scheduledAt) {
      setError('กรุณาเลือกนักศึกษาและระบุวันเวลานิเทศ');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/supervision/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId,
          scheduledAt,
          supervisionType,
          locationOrLink,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาด');
      }

      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถสร้างกำหนดการได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดตารางนิเทศ..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              กำหนดการนิเทศงานนักศึกษา
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              นัดหมายวันเวลาเข้าตรวจนิเทศ ณ สถานประกอบการ หรือการนิเทศออนไลน์
            </p>
          </div>

          <button
            onClick={() => {
              setModalOpen(true);
              setError('');
            }}
            className="inline-flex items-center px-4 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            สร้างกำหนดการใหม่
          </button>
        </div>

        {schedules.length === 0 ? (
          <EmptyState
            title="ยังไม่มีกำหนดการนิเทศ"
            description="ท่านสามารถกำหนดวันเวลานิเทศงานและแจ้งเตือนไปยังนักศึกษาและสถานประกอบการได้ทันที"
            actionText="นัดหมายการนิเทศแรก"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {schedules.map((sch) => (
              <div
                key={sch.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#163B70]">
                        {SUPERVISION_TYPES[sch.supervisionType] || sch.supervisionType}
                      </span>
                      <h3 className="text-base font-bold text-[#102746] mt-2">
                        {sch.student?.prefix} {sch.student?.firstName} {sch.student?.lastName}
                      </h3>
                      <p className="text-xs text-slate-500 font-mono">
                        {sch.student?.studentCode} • {sch.company?.companyName}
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

                  <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 text-slate-600">
                    <p className="font-semibold text-slate-800 flex items-center">
                      <Calendar className="w-3.5 h-3.5 mr-1.5 text-[#163B70]" />
                      วันเวลานัดหมาย: {formatThaiDateTime(sch.scheduledAt)}
                    </p>
                    <p className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
                      สถานที่/ลิงก์: {sch.locationOrLink || 'ตามที่ตกลงกับสถานประกอบการ'}
                    </p>
                    {sch.description && (
                      <p className="text-slate-500 mt-1 italic">
                        &quot;{sch.description}&quot;
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                  <a
                    href={`/supervisor/supervision?scheduleId=${sch.id}&assignmentId=${sch.assignmentId}`}
                    className="text-xs font-bold text-[#163B70] hover:underline"
                  >
                    บันทึกผลการนิเทศครั้งนี้ →
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Schedule Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="สร้างกำหนดการนัดหมายการนิเทศ"
        >
          <form onSubmit={handleCreateSchedule} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เลือกนักศึกษาและสถานประกอบการ <span className="text-red-500">*</span>
              </label>
              <select
                value={assignmentId}
                onChange={(e) => setAssignmentId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="">-- กรุณาเลือกนักศึกษา --</option>
                {assignments.map((asg) => (
                  <option key={asg.id} value={asg.id}>
                    {asg.student.firstName} {asg.student.lastName} ({asg.student.studentCode}) -{' '}
                    {asg.company.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                วันและเวลานัดหมาย <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รูปแบบการนิเทศ
              </label>
              <select
                value={supervisionType}
                onChange={(e) => setSupervisionType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="ON_SITE">นิเทศ ณ สถานประกอบการ (On-site)</option>
                <option value="ONLINE">นิเทศออนไลน์ (Online Meeting)</option>
                <option value="HYBRID">นิเทศแบบผสมผสาน (Hybrid)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                สถานที่เข้าพบ หรือ ลิงก์ห้องประชุมออนไลน์
              </label>
              <input
                type="text"
                value={locationOrLink}
                onChange={(e) => setLocationOrLink(e.target.value)}
                placeholder="เช่น ห้องประชุม 2 อาคารสำนักงานใหญ่ หรือ Google Meet Link"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                วัตถุประสงค์และรายละเอียดการนิเทศ
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ระบุหัวข้อที่จะติดตาม เช่น ติดตามความก้าวหน้ารอบกลางภาค, ประเมินการปรับตัว..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl shadow-xs"
              >
                {submitting ? 'กำลังบันทึก...' : 'บันทึกกำหนดการ'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}

export default function SupervisorSchedulePage() {
  return (
    <Suspense fallback={<LoadingSpinner text="กำลังโหลด..." />}>
      <SupervisorScheduleContent />
    </Suspense>
  );
}
