'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatThaiDate } from '@/lib/utils';
import {
  BookOpen,
  CalendarPlus,
  Clock,
  CheckCircle2,
  AlertCircle,
  FilePlus2,
  Send,
} from 'lucide-react';

export default function StudentLogbookPage() {
  const [user, setUser] = useState<any>(null);
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'LOGS' | 'LEAVES'>('LOGS');

  // Log Form
  const [weekNumber, setWeekNumber] = useState(1);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [workTitle, setWorkTitle] = useState('');
  const [workDetail, setWorkDetail] = useState('');
  const [hoursWorked, setHoursWorked] = useState('8');
  const [learningOutcome, setLearningOutcome] = useState('');

  // Leave Form
  const [leaveType, setLeaveType] = useState<'SICK' | 'PERSONAL'>('SICK');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [leaveReason, setLeaveReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const loadData = async () => {
    try {
      const [logRes, leaveRes] = await Promise.all([
        fetch('/api/work-logs'),
        fetch('/api/leave-requests'),
      ]);
      if (logRes.ok) {
        const d = await logRes.json();
        setWorkLogs(d.workLogs || []);
      }
      if (leaveRes.ok) {
        const d = await leaveRes.json();
        setLeaveRequests(d.leaveRequests || []);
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
    loadData();
  }, []);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/work-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weekNumber,
          logDate,
          workTitle,
          workDetail,
          hoursWorked: Number(hoursWorked),
          learningOutcome,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ไม่สามารถบันทึกข้อมูลได้');

      setFeedback({ type: 'success', msg: data.message });
      setWorkTitle('');
      setWorkDetail('');
      setLearningOutcome('');
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeaveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/leave-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaveType,
          startDate,
          endDate,
          reason: leaveReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'ไม่สามารถส่งใบลาได้');

      setFeedback({ type: 'success', msg: data.message });
      setLeaveReason('');
      await loadData();
    } catch (err: any) {
      setFeedback({ type: 'error', msg: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9]">
        <LoadingSpinner text="กำลังโหลดสมุดบันทึกการปฏิบัติงาน..." />
      </div>
    );
  }

  const totalHours = workLogs.reduce((sum, l) => sum + (Number(l.hoursWorked) || 0), 0);
  const approvedCount = workLogs.filter((l) => l.status === 'APPROVED').length;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#102746] flex items-center space-x-2">
              <BookOpen className="w-6 h-6 text-[#163B70]" />
              <span>สมุดบันทึกการปฏิบัติงานและใบลา</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              บันทึกการปฏิบัติงานสหกิจศึกษา / ฝึกงาน / ปฏิบัติการสอน และยื่นใบลาป่วย-ลากิจออนไลน์ (FIET RMUTSV)
            </p>
          </div>
          <div className="flex items-center space-x-3 text-xs">
            <div className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE3ED]">
              <span className="text-slate-500">ชั่วโมงสะสม: </span>
              <span className="font-bold text-[#163B70]">{totalHours} ชม.</span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE3ED]">
              <span className="text-slate-500">รับรองแล้ว: </span>
              <span className="font-bold text-emerald-700">{approvedCount}/{workLogs.length}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 border-b border-[#DCE3ED]">
          <button
            onClick={() => {
              setActiveTab('LOGS');
              setFeedback(null);
            }}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'LOGS'
                ? 'border-[#163B70] text-[#163B70]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            สมุดบันทึกการปฏิบัติงาน ({workLogs.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('LEAVES');
              setFeedback(null);
            }}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'LEAVES'
                ? 'border-[#163B70] text-[#163B70]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ใบลาป่วย / ลากิจ ({leaveRequests.length})
          </button>
        </div>

        {feedback && (
          <div
            className={`p-4 rounded-xl border text-xs sm:text-sm flex items-center space-x-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{feedback.msg}</span>
          </div>
        )}

        {activeTab === 'LOGS' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Add Work Log Form */}
            <form
              onSubmit={handleLogSubmit}
              className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-[#102746] flex items-center space-x-2">
                <FilePlus2 className="w-4 h-4 text-[#163B70]" />
                <span>เพิ่มบันทึกการปฏิบัติงาน</span>
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">สัปดาห์ที่</label>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={weekNumber}
                    onChange={(e) => setWeekNumber(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ชั่วโมงงาน</label>
                  <input
                    type="number"
                    step="0.5"
                    min={0.5}
                    max={24}
                    value={hoursWorked}
                    onChange={(e) => setHoursWorked(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">วันที่ปฏิบัติงาน</label>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  หัวข้องาน / รายวิชาที่สอน <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={workTitle}
                  onChange={(e) => setWorkTitle(e.target.value)}
                  placeholder="เช่น พัฒนา API ระบบรายงาน / สอนวิชาพื้นฐานไฟฟ้า"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  รายละเอียดการปฏิบัติงาน <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={workDetail}
                  onChange={(e) => setWorkDetail(e.target.value)}
                  placeholder="สรุปกิจกรรมและขั้นตอนที่ได้ลงมือปฏิบัติ..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ทักษะ/สิ่งที่ได้เรียนรู้</label>
                <textarea
                  rows={2}
                  value={learningOutcome}
                  onChange={(e) => setLearningOutcome(e.target.value)}
                  placeholder="สิ่งที่ได้เรียนรู้หรือปัญหาที่แก้ไขได้..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#163B70] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'กำลังบันทึก...' : 'บันทึกลงสมุดปฏิบัติงาน'}</span>
              </button>
            </form>

            {/* Work Logs List */}
            <div className="lg:col-span-2 space-y-3">
              {workLogs.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#DCE3ED] p-8">
                  <EmptyState
                    title="ยังไม่มีบันทึกการปฏิบัติงาน"
                    description="เริ่มต้นบันทึกกิจกรรมประจำวัน/สัปดาห์ของคุณได้ทางแบบฟอร์มด้านซ้าย"
                  />
                </div>
              ) : (
                workLogs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-2.5 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 text-[#163B70] text-xs font-bold">
                          สัปดาห์ที่ {log.weekNumber}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {formatThaiDate(log.logDate)} • {log.hoursWorked} ชม.
                          </span>
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          log.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.status === 'REVISION_REQUIRED'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.status === 'APPROVED'
                          ? 'อาจารย์รับรองแล้ว'
                          : log.status === 'REVISION_REQUIRED'
                          ? 'ขอข้อมูลเพิ่มเติม'
                          : 'รอตรวจสอบ'}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{log.workTitle}</h3>
                    <p className="text-sm text-slate-700 whitespace-pre-line">{log.workDetail}</p>
                    {log.learningOutcome && (
                      <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl">
                        <strong className="text-slate-700">ผลลัพธ์การเรียนรู้:</strong> {log.learningOutcome}
                      </p>
                    )}
                    {log.supervisorNote && (
                      <p className="text-xs text-[#163B70] bg-blue-50/70 p-2.5 rounded-xl border border-blue-100">
                        <strong>ความเห็นอาจารย์นิเทศ:</strong> {log.supervisorNote}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Leave Request Form */}
            <form
              onSubmit={handleLeaveSubmit}
              className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-[#102746] flex items-center space-x-2">
                <CalendarPlus className="w-4 h-4 text-[#163B70]" />
                <span>ยื่นใบลาป่วย / ลากิจ</span>
              </h2>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ประเภทการลา</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as 'SICK' | 'PERSONAL')}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm bg-white"
                >
                  <option value="SICK">ลาป่วย (Sick Leave)</option>
                  <option value="PERSONAL">ลากิจ (Personal Leave)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ตั้งแต่วันที่</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ถึงวันที่</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  เหตุผลการลา <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  placeholder="ระบุเหตุผลการลาและแนวทางการชดเชยเวลา..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#163B70] text-white text-sm font-semibold hover:bg-[#102746] disabled:opacity-50"
              >
                {submitting ? 'กำลังส่งใบลา...' : 'ส่งคำขออนุมัติใบลา'}
              </button>
            </form>

            {/* Leave Requests List */}
            <div className="lg:col-span-2 space-y-3">
              {leaveRequests.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#DCE3ED] p-8">
                  <EmptyState title="ยังไม่มีประวัติการยื่นใบลา" description="คุณยังไม่เคยยื่นใบลาป่วยหรือลากิจในภาคเรียนนี้" />
                </div>
              ) : (
                leaveRequests.map((lv) => (
                  <div key={lv.id} className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#102746]">
                        {lv.leaveType === 'SICK' ? 'ใบลาป่วย' : 'ใบลากิจ'} ({lv.totalDays} วัน)
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          lv.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : lv.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {lv.status === 'APPROVED'
                          ? 'อนุมัติแล้ว'
                          : lv.status === 'REJECTED'
                          ? 'ไม่อนุมัติ'
                          : 'รอพิจารณา'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      วันที่ {formatThaiDate(lv.startDate)} - {formatThaiDate(lv.endDate)}
                    </p>
                    <p className="text-sm text-slate-700">{lv.reason}</p>
                    {lv.reviewComment && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                        <strong>หมายเหตุผู้อนุมัติ ({lv.approvedBy}):</strong> {lv.reviewComment}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
