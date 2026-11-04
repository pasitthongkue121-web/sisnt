'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Modal } from '@/components/common/Modal';
import { formatThaiDate, formatThaiDateTime, formatFileSize } from '@/lib/utils';
import { DOCUMENT_TYPES } from '@/lib/constants';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  UserCheck,
  FileText,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Send,
  User,
  ShieldCheck,
} from 'lucide-react';

export default function FacultyApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [user, setUser] = useState<any>(null);
  const [application, setApplication] = useState<any>(null);
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Workflow Action State
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [reason, setReason] = useState('');
  const [supervisorId, setSupervisorId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [resApp, resSup] = await Promise.all([
        fetch(`/api/applications/${id}`),
        fetch('/api/supervisors'),
      ]);

      if (resApp.ok) {
        const d = await resApp.json();
        setApplication(d.application);
      }
      if (resSup.ok) {
        const d = await resSup.json();
        setSupervisors(d.supervisors || []);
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
  }, [id]);

  const handleOpenActionModal = (actionName: string) => {
    setSelectedAction(actionName);
    setReason('');
    setError('');
    setModalOpen(true);
  };

  const handleExecuteWorkflow = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(`/api/applications/${id}/workflow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: selectedAction,
          reason,
          supervisorId: selectedAction === 'ASSIGN_SUPERVISOR' ? supervisorId : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการปรับเปลี่ยนสถานะ');
      }

      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถดำเนินการได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดข้อมูลคำร้อง..." />;
  if (!application) {
    return (
      <AppLayout user={user}>
        <div className="p-8 text-center">
          <p className="text-slate-500">ไม่พบคำร้องที่ระบุ</p>
          <Link href="/faculty/applications" className="text-xs text-[#163B70] underline">
            กลับหน้ารายการ
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout user={user}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Link
              href="/faculty/applications"
              className="p-2 rounded-xl bg-white border border-[#DCE3ED] text-slate-600 hover:text-[#163B70]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-slate-400">เลขที่คำร้อง</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono font-bold">
                  {application.applicationNumber}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
                กำกับและตรวจสอบคำร้องขอฝึกงาน
              </h1>
            </div>
          </div>
          <StatusBadge status={application.status} size="lg" />
        </div>

        {/* Workflow Action Bar */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs">
          <span className="text-xs font-bold text-[#102746] uppercase tracking-wider block mb-3">
            การดำเนินการเปลี่ยนสถานะตามขั้นตอน (State Transition Controls)
          </span>

          <div className="flex flex-wrap gap-2">
            {['SUBMITTED'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('UNDER_REVIEW')}
                className="px-3.5 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs font-bold rounded-xl transition-all"
              >
                1. เริ่มการตรวจสอบ (Under Review)
              </button>
            )}

            {['SUBMITTED', 'UNDER_REVIEW'].includes(application.status) && (
              <>
                <button
                  onClick={() => handleOpenActionModal('SEND_TO_COMPANY')}
                  className="px-3.5 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
                >
                  2. ผ่านเกณฑ์เบื้องต้น → ส่งต่อสถานประกอบการ
                </button>
                <button
                  onClick={() => handleOpenActionModal('REVISION_REQUIRED')}
                  className="px-3.5 py-2 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 text-xs font-bold rounded-xl transition-all"
                >
                  ส่งกลับแก้ไขข้อมูล/เอกสาร
                </button>
              </>
            )}

            {['COMPANY_ACCEPTED'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('APPROVE')}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs"
              >
                3. คณะอนุมัติการฝึกงาน (Approve)
              </button>
            )}

            {['APPROVED', 'ASSIGNED'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('ASSIGN_SUPERVISOR')}
                className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-xs flex items-center"
              >
                <UserCheck className="w-4 h-4 mr-1.5" />
                4. {application.assignment ? 'เปลี่ยน/มอบหมายอาจารย์นิเทศ' : 'มอบหมายอาจารย์นิเทศ'}
              </button>
            )}

            {['ASSIGNED'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('START_INTERNSHIP')}
                className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all"
              >
                5. ยืนยันเริ่มการฝึกงาน (In Progress)
              </button>
            )}

            {['SUPERVISION_COMPLETED', 'IN_PROGRESS'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('COMPLETE')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center"
              >
                <CheckCircle2 className="w-4 h-4 mr-1.5" />
                6. เสร็จสิ้นกระบวนการฝึกงาน (Complete)
              </button>
            )}

            {!['COMPLETED', 'REJECTED', 'CANCELLED'].includes(application.status) && (
              <button
                onClick={() => handleOpenActionModal('REJECT')}
                className="px-3.5 py-2 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-medium rounded-xl transition-all"
              >
                ไม่อนุมัติคำร้อง
              </button>
            )}
          </div>
        </div>

        {/* Student & Company Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student Info */}
          <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <User className="w-4 h-4 mr-1.5 text-[#163B70]" />
              ข้อมูลนักศึกษา
            </h3>
            <div className="text-xs space-y-1.5">
              <h4 className="text-base font-bold text-[#102746]">
                {application.student.prefix} {application.student.firstName} {application.student.lastName}
              </h4>
              <p className="font-mono text-slate-500">รหัส: {application.student.studentCode}</p>
              <p>สาขาวิชา: {application.student.departmentName}</p>
              <p>หลักสูตร: {application.student.program}</p>
              <p>เกรดเฉลี่ยสะสม (GPA): <strong className="text-slate-800">{application.student.gpa || '-'}</strong></p>
              <p>โทรศัพท์: {application.student.phone || '-'}</p>
              <p>ผู้ติดต่อฉุกเฉิน: {application.student.emergencyContact || '-'}</p>
            </div>
          </div>

          {/* Company Info */}
          <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
              <Building2 className="w-4 h-4 mr-1.5 text-[#163B70]" />
              สถานประกอบการและตำแหน่งงาน
            </h3>
            <div className="text-xs space-y-1.5">
              <h4 className="text-base font-bold text-[#102746]">
                {application.company.companyName}
              </h4>
              <p>ตำแหน่ง: <strong className="text-slate-800">{application.departmentOrPosition}</strong></p>
              <p>ที่อยู่: {application.company.address} จ.{application.company.province}</p>
              <p>ผู้ประสานงาน: {application.company.contactPerson} ({application.company.phone})</p>
              <p>
                ช่วงเวลาการฝึก:{' '}
                <strong className="text-slate-800">
                  {formatThaiDate(application.startDate)} - {formatThaiDate(application.endDate)}
                </strong>
              </p>
              <p>ปีการศึกษา / ภาคเรียน: {application.academicYear}/{application.semester}</p>
            </div>
          </div>
        </div>

        {/* Supervisor Assignment Info */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102746] flex items-center">
              <UserCheck className="w-4 h-4 mr-2 text-[#163B70]" />
              อาจารย์นิเทศที่ได้รับมอบหมาย
            </h3>
            <button
              onClick={() => handleOpenActionModal('ASSIGN_SUPERVISOR')}
              className="text-xs font-semibold text-[#163B70] hover:underline"
            >
              {application.assignment ? 'แก้ไขอาจารย์นิเทศ' : 'มอบหมายตอนนี้'}
            </button>
          </div>

          {application.assignment?.supervisor ? (
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900 text-sm">
                  {application.assignment.supervisor.prefix} {application.assignment.supervisor.firstName}{' '}
                  {application.assignment.supervisor.lastName}
                </p>
                <p className="text-slate-500 mt-0.5">
                  {application.assignment.supervisor.departmentName} • โทร. {application.assignment.supervisor.phone || '-'}
                </p>
              </div>
              <span className="text-[11px] text-slate-400">
                มอบหมายเมื่อ: {formatThaiDate(application.assignment.assignedDate)}
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic p-3 bg-slate-50 rounded-xl">
              ยังไม่มีการมอบหมายอาจารย์นิเทศสำหรับคำร้องนี้
            </p>
          )}
        </div>

        {/* Documents */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#102746] flex items-center">
            <FileText className="w-4 h-4 mr-2 text-[#163B70]" />
            เอกสารแนบประกอบคำร้อง ({application.documents?.length || 0} ฉบับ)
          </h3>

          {application.documents?.length === 0 ? (
            <p className="text-xs text-slate-400 italic p-4 bg-slate-50 rounded-xl text-center">
              นักศึกษายังไม่ได้อัปโหลดเอกสารประกอบ
            </p>
          ) : (
            <div className="space-y-2">
              {application.documents.map((doc: any) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs"
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-800">
                        {DOCUMENT_TYPES[doc.documentType] || doc.documentType}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {doc.originalName} ({formatFileSize(doc.fileSize)})
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      doc.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : doc.status === 'REVISION_REQUESTED'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-[#163B70]'
                    }`}
                  >
                    {doc.status === 'APPROVED'
                      ? 'อนุมัติแล้ว'
                      : doc.status === 'REVISION_REQUESTED'
                      ? 'รอแก้ไข'
                      : 'รอตรวจ'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workflow Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={`ดำเนินการ: ${selectedAction}`}
        >
          <form onSubmit={handleExecuteWorkflow} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                {error}
              </div>
            )}

            {selectedAction === 'ASSIGN_SUPERVISOR' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  เลือกอาจารย์นิเทศ <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={supervisorId}
                  onChange={(e) => setSupervisorId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                >
                  <option value="">-- กรุณาเลือกอาจารย์นิเทศ --</option>
                  {supervisors.map((sup) => (
                    <option key={sup.id} value={sup.id}>
                      {sup.prefix} {sup.firstName} {sup.lastName} ({sup.departmentName})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                หมายเหตุ / เหตุผลการพิจารณา{' '}
                {['REVISION_REQUIRED', 'REJECT'].includes(selectedAction) && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <textarea
                rows={3}
                required={['REVISION_REQUIRED', 'REJECT'].includes(selectedAction)}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="ระบุข้อความแจ้งนักศึกษา หรือบันทึกเหตุผลในระบบ..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE3ED] focus:outline-none focus:ring-2 focus:ring-[#163B70]"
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
                {submitting ? 'กำลังประมวลผล...' : 'ยืนยันการเปลี่ยนสถานะ'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
