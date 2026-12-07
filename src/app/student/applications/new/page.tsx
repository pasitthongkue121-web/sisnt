'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { ArrowLeft, Save, Send, AlertCircle, Building2, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { PROGRAM_TRACKS, PRACTICUM_COURSES } from '@/lib/constants';

function NewApplicationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultCompanyId = searchParams.get('companyId') || '';

  const [user, setUser] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form Fields
  const [programTrack, setProgramTrack] = useState<'COOP' | 'INTERNSHIP' | 'TEACHER_PRACTICUM'>('COOP');
  const [practicumCourse, setPracticumCourse] = useState(PRACTICUM_COURSES.COOP[0]);
  const [companyId, setCompanyId] = useState(defaultCompanyId);
  const [academicYear, setAcademicYear] = useState('2569');
  const [semester, setSemester] = useState('1');
  const [departmentOrPosition, setDepartmentOrPosition] = useState('');
  const [startDate, setStartDate] = useState('2026-06-01');
  const [endDate, setEndDate] = useState('2026-10-15');
  const [description, setDescription] = useState('');
  const [jobOutline, setJobOutline] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });

    fetch('/api/companies')
      .then((res) => res.json())
      .then((data) => {
        setCompanies(data.companies || []);
        setLoading(false);
      });
  }, []);

  const handleSubmit = async (isDraft: boolean) => {
    setError('');
    setSuccess('');

    if (!companyId) {
      setError('กรุณาเลือกสถานประกอบการ');
      return;
    }
    if (!departmentOrPosition.trim()) {
      setError('กรุณาระบุตำแหน่งหรือแผนกที่ต้องการฝึกงาน');
      return;
    }
    if (!startDate || !endDate) {
      setError('กรุณาระบุช่วงเวลาการฝึกงาน');
      return;
    }
    if (new Date(startDate) >= new Date(endDate)) {
      setError('วันสิ้นสุดการฝึกงานต้องอยู่หลังวันเริ่มต้นการฝึกงาน');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId,
          academicYear,
          semester,
          programTrack,
          practicumCourse,
          departmentOrPosition,
          startDate,
          endDate,
          description,
          jobOutline,
          isDraft,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการส่งคำร้อง');
      }

      setSuccess(data.message || 'บันทึกคำร้องเรียบร้อยแล้ว');
      setTimeout(() => {
        router.push(`/student/applications/${data.application.id}`);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถส่งคำร้องได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดแบบฟอร์มคำร้อง..." />;

  const selectedCompany = companies.find((c) => c.id === companyId);

  return (
    <AppLayout user={user}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center space-x-3">
          <Link
            href="/student/applications"
            className="p-2 rounded-xl bg-white border border-[#DCE3ED] text-slate-600 hover:text-[#163B70]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              ยื่นคำร้องขอฝึกประสบการณ์วิชาชีพ (คพ.01)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              กรอกข้อมูลเพื่อเสนอต่อคณะและสถานประกอบการพิจารณา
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

        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-6 sm:p-8 space-y-6">
          {/* FIET RMUTSV Track Selection */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-2">
              รูปแบบการฝึกประสบการณ์ (FIET RMUTSV) <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {Object.values(PROGRAM_TRACKS).map((track) => {
                const active = programTrack === track.code;
                return (
                  <button
                    key={track.code}
                    type="button"
                    onClick={() => {
                      const code = track.code as 'COOP' | 'INTERNSHIP' | 'TEACHER_PRACTICUM';
                      setProgramTrack(code);
                      setPracticumCourse(PRACTICUM_COURSES[code][0]);
                    }}
                    className={`text-left p-3.5 rounded-xl border transition-all ${
                      active
                        ? 'border-[#163B70] bg-blue-50/70 ring-2 ring-[#163B70]/20'
                        : 'border-[#DCE3ED] hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#163B70]">{track.shortTh}</div>
                    <div className="text-[11px] text-slate-600 mt-1 line-clamp-2">{track.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              รายวิชา / หลักสูตรที่ออกฝึก <span className="text-red-500">*</span>
            </label>
            <select
              value={practicumCourse}
              onChange={(e) => setPracticumCourse(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            >
              {(PRACTICUM_COURSES[programTrack] || []).map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>
          </div>

          {/* Company / School Selection */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              {programTrack === 'TEACHER_PRACTICUM' ? 'เลือกสถานศึกษา / โรงเรียน / วิทยาลัย' : 'เลือกสถานประกอบการ'}{' '}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={companyId}
              onChange={(e) => setCompanyId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            >
              <option value="">-- กรุณาเลือกหน่วยงานปลายทาง --</option>
              {companies.map((comp) => (
                <option key={comp.id} value={comp.id}>
                  {comp.institutionType === 'SCHOOL' ? '[สถานศึกษา] ' : '[สถานประกอบการ] '}
                  {comp.companyName} ({comp.province})
                </option>
              ))}
            </select>

            {selectedCompany && (
              <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start space-x-3">
                <Building2 className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-800">{selectedCompany.companyName}</p>
                  <p>{selectedCompany.address} จ.{selectedCompany.province}</p>
                  <p className="mt-1 text-slate-500">
                    ติดต่อ: {selectedCompany.contactPerson} ({selectedCompany.phone})
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Academic Term */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                ปีการศึกษา <span className="text-red-500">*</span>
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="2569">2569</option>
                <option value="2568">2568</option>
                <option value="2567">2567</option>
              </select>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                ภาคเรียน <span className="text-red-500">*</span>
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
                <option value="ฤดูร้อน">ภาคฤดูร้อน</option>
              </select>
            </div>
          </div>

          {/* Position & Dates */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              ตำแหน่งงาน / แผนกที่ประสงค์ฝึกงาน <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={departmentOrPosition}
              onChange={(e) => setDepartmentOrPosition(e.target.value)}
              placeholder="เช่น Full-Stack Web Developer Intern หรือ แผนกวิศวกรรมซอฟต์แวร์"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                วันที่เริ่มฝึกงาน <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
                วันที่สิ้นสุดการฝึกงาน <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5">
              ลักษณะงานหรือรายละเอียดที่ต้องการเรียนรู้เพิ่มเติม
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="ระบุขอบเขตงาน ทักษะที่ต้องการพัฒนา หรือหมายเหตุอื่นๆ..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit(true)}
              className="px-4 py-2.5 rounded-xl border border-[#DCE3ED] bg-white text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-medium transition-all flex items-center"
            >
              <Save className="w-4 h-4 mr-1.5" />
              บันทึกแบบร่าง
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit(false)}
              className="px-6 py-2.5 rounded-xl bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold transition-all shadow-md flex items-center"
            >
              <Send className="w-4 h-4 mr-1.5" />
              {submitting ? 'กำลังส่งคำร้อง...' : 'ยื่นคำร้องต่อคณะ'}
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export default function NewApplicationPage() {
  return (
    <Suspense fallback={<LoadingSpinner text="กำลังโหลด..." />}>
      <NewApplicationForm />
    </Suspense>
  );
}
