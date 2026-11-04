'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ClipboardCheck, Save, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

function SupervisorSupervisionRecordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preAssignmentId = searchParams.get('assignmentId') || '';
  const preScheduleId = searchParams.get('scheduleId') || '';

  const [user, setUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [assignmentId, setAssignmentId] = useState(preAssignmentId);
  const [actualDate, setActualDate] = useState(new Date().toISOString().split('T')[0]);
  const [progressEvaluation, setProgressEvaluation] = useState('');
  const [issuesFound, setIssuesFound] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [studentStrengths, setStudentStrengths] = useState('');
  const [studentImprovements, setStudentImprovements] = useState('');
  const [nextFollowUpDate, setNextFollowUpDate] = useState('');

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!assignmentId || !progressEvaluation.trim()) {
      setError('กรุณาเลือกนักศึกษาและกรอกผลการติดตามความก้าวหน้า');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/supervision/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleId: preScheduleId || undefined,
          assignmentId,
          actualDate,
          progressEvaluation,
          issuesFound,
          recommendations,
          studentStrengths,
          studentImprovements,
          nextFollowUpDate: nextFollowUpDate || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกผลนิเทศ');
      }

      setSuccess(data.message || 'บันทึกผลการนิเทศเรียบร้อยแล้ว');
      setTimeout(() => {
        router.push('/supervisor/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถบันทึกได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดแบบฟอร์มบันทึกผลนิเทศ..." />;

  const selectedAsg = assignments.find((a) => a.id === assignmentId);

  return (
    <AppLayout user={user}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center space-x-3">
          <Link
            href="/supervisor/dashboard"
            className="p-2 rounded-xl bg-white border border-[#DCE3ED] text-slate-600 hover:text-[#163B70]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              บันทึกผลการนิเทศและข้อเสนอแนะ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ประเมินความก้าวหน้า ปัญหาอุปสรรค และคำแนะนำเพื่อการพัฒนาการปฏิบัติงาน
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start space-x-2">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-6 sm:p-8 space-y-5">
          {/* Assignment Selection */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              เลือกนักศึกษาในความรับผิดชอบ <span className="text-red-500">*</span>
            </label>
            <select
              value={assignmentId}
              onChange={(e) => setAssignmentId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            >
              <option value="">-- กรุณาเลือกนักศึกษา --</option>
              {assignments.map((asg) => (
                <option key={asg.id} value={asg.id}>
                  {asg.student.firstName} {asg.student.lastName} ({asg.student.studentCode}) - {asg.company.companyName}
                </option>
              ))}
            </select>

            {selectedAsg && (
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-0.5">
                <p>
                  <strong>สถานประกอบการ:</strong> {selectedAsg.company.companyName}
                </p>
                <p>
                  <strong>ตำแหน่ง:</strong> {selectedAsg.application.departmentOrPosition}
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              วันที่มีการนิเทศงานจริง <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={actualDate}
              onChange={(e) => setActualDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              ผลการติดตามความก้าวหน้าและการปฏิบัติงาน <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={progressEvaluation}
              onChange={(e) => setProgressEvaluation(e.target.value)}
              placeholder="ระบุความคืบหน้าของโครงงาน/งานที่ได้รับมอบหมาย การปรับตัวเข้ากับทีม..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              ปัญหา อุปสรรค หรือข้อจำกัดที่พบ (ถ้ามี)
            </label>
            <textarea
              rows={2}
              value={issuesFound}
              onChange={(e) => setIssuesFound(e.target.value)}
              placeholder="เช่น อุปกรณ์ เครื่องมือ หรือทักษะเฉพาะทางที่ยังติดขัด..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              ข้อเสนอแนะและแนวทางการพัฒนาสำหรับนักศึกษา
            </label>
            <textarea
              rows={2}
              value={recommendations}
              onChange={(e) => setRecommendations(e.target.value)}
              placeholder="คำแนะนำในการพัฒนาตนเอง เทคนิคการทำงาน หรือการค้นคว้าเพิ่มเติม..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                จุดเด่นของนักศึกษา
              </label>
              <input
                type="text"
                value={studentStrengths}
                onChange={(e) => setStudentStrengths(e.target.value)}
                placeholder="เช่น การสื่อสารดี, ตรงต่อเวลา, เรียนรู้เร็ว"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                จุดที่ควรปรับปรุงเพิ่มเติม
              </label>
              <input
                type="text"
                value={studentImprovements}
                onChange={(e) => setStudentImprovements(e.target.value)}
                placeholder="เช่น การจัดลำดับความสำคัญของงาน"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              กำหนดการติดตามผลครั้งต่อไป (ถ้ามี)
            </label>
            <input
              type="date"
              value={nextFollowUpDate}
              onChange={(e) => setNextFollowUpDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center"
            >
              <Save className="w-4 h-4 mr-1.5" />
              {submitting ? 'กำลังบันทึก...' : 'บันทึกผลการนิเทศ'}
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}

export default function SupervisorSupervisionRecordPage() {
  return (
    <Suspense fallback={<LoadingSpinner text="กำลังโหลด..." />}>
      <SupervisorSupervisionRecordContent />
    </Suspense>
  );
}
