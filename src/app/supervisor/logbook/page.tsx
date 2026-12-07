'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatThaiDate } from '@/lib/utils';
import { BookOpen, Check, AlertTriangle, X, Clock } from 'lucide-react';

export default function SupervisorLogbookPage() {
  const [user, setUser] = useState<any>(null);
  const [workLogs, setWorkLogs] = useState<any[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'LOGS' | 'LEAVES'>('LOGS');
  const [notes, setNotes] = useState<Record<string, string>>({});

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

  const handleReviewLog = async (id: string, status: 'APPROVED' | 'REVISION_REQUIRED') => {
    const res = await fetch('/api/work-logs', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        status,
        supervisorNote: notes[id] || undefined,
      }),
    });
    if (res.ok) await loadData();
  };

  const handleReviewLeave = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const res = await fetch('/api/leave-requests', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        status,
        reviewComment: notes[id] || undefined,
      }),
    });
    if (res.ok) await loadData();
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9]">
        <LoadingSpinner text="กำลังโหลดข้อมูลสมุดบันทึกและใบลานักศึกษา..." />
      </div>
    );
  }

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#102746] flex items-center space-x-2">
            <BookOpen className="w-6 h-6 text-[#163B70]" />
            <span>ตรวจสมุดบันทึกและอนุมัติใบลา</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ตรวจสอบบันทึกการปฏิบัติงานรายสัปดาห์และพิจารณาใบลาของนักศึกษาในความดูแล
          </p>
        </div>

        <div className="flex space-x-2 border-b border-[#DCE3ED]">
          <button
            onClick={() => setActiveTab('LOGS')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 ${
              activeTab === 'LOGS' ? 'border-[#163B70] text-[#163B70]' : 'border-transparent text-slate-500'
            }`}
          >
            สมุดบันทึกการปฏิบัติงาน ({workLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('LEAVES')}
            className={`px-4 py-2.5 text-sm font-semibold border-b-2 ${
              activeTab === 'LEAVES' ? 'border-[#163B70] text-[#163B70]' : 'border-transparent text-slate-500'
            }`}
          >
            คำขอใบลาป่วย / ลากิจ ({leaveRequests.length})
          </button>
        </div>

        {activeTab === 'LOGS' ? (
          workLogs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE3ED] p-8">
              <EmptyState title="ยังไม่มีสมุดบันทึกจากนักศึกษา" description="นักศึกษาในความดูแลยังไม่ได้ส่งบันทึกปฏิบัติงาน" />
            </div>
          ) : (
            <div className="space-y-4">
              {workLogs.map((log) => (
                <div key={log.id} className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-[#102746]">
                        {log.student?.firstName} {log.student?.lastName} ({log.student?.studentCode})
                      </span>
                      <span className="ml-2 px-2 py-0.5 rounded bg-blue-50 text-[#163B70] text-xs font-semibold">
                        สัปดาห์ที่ {log.weekNumber}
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
                      {log.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {formatThaiDate(log.logDate)} • {log.hoursWorked} ชม. • {log.assignment?.company?.companyName}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-900">{log.workTitle}</h3>
                  <p className="text-sm text-slate-700">{log.workDetail}</p>
                  <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                    <input
                      type="text"
                      placeholder="ความเห็นอาจารย์นิเทศ..."
                      value={notes[log.id] ?? log.supervisorNote ?? ''}
                      onChange={(e) => setNotes({ ...notes, [log.id]: e.target.value })}
                      className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE3ED] text-xs"
                    />
                    <button
                      onClick={() => handleReviewLog(log.id, 'APPROVED')}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 flex items-center space-x-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>รับรองบันทึก</span>
                    </button>
                    <button
                      onClick={() => handleReviewLog(log.id, 'REVISION_REQUIRED')}
                      className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-semibold hover:bg-amber-600 flex items-center space-x-1"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>ขอข้อมูลเพิ่ม</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : leaveRequests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] p-8">
            <EmptyState title="ยังไม่มีคำขอใบลา" description="ไม่มีใบลาป่วยหรือลากิจรออนุมัติในขณะนี้" />
          </div>
        ) : (
          <div className="space-y-4">
            {leaveRequests.map((lv) => (
              <div key={lv.id} className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-[#102746] text-sm">
                    {lv.student?.firstName} {lv.student?.lastName} —{' '}
                    {lv.leaveType === 'SICK' ? 'ลาป่วย' : 'ลากิจ'} ({lv.totalDays} วัน)
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {lv.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {formatThaiDate(lv.startDate)} ถึง {formatThaiDate(lv.endDate)}
                </p>
                <p className="text-sm text-slate-700">{lv.reason}</p>
                <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    placeholder="หมายเหตุการพิจารณาใบลา..."
                    value={notes[lv.id] ?? lv.reviewComment ?? ''}
                    onChange={(e) => setNotes({ ...notes, [lv.id]: e.target.value })}
                    className="flex-1 px-3 py-1.5 rounded-xl border border-[#DCE3ED] text-xs"
                  />
                  <button
                    onClick={() => handleReviewLeave(lv.id, 'APPROVED')}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 flex items-center space-x-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>อนุมัติ</span>
                  </button>
                  <button
                    onClick={() => handleReviewLeave(lv.id, 'REJECTED')}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 flex items-center space-x-1"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>ไม่อนุมัติ</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
