'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate, formatThaiDateTime, formatFileSize } from '@/lib/utils';
import { DOCUMENT_TYPES } from '@/lib/constants';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Calendar,
  UserCheck,
  FileText,
  AlertCircle,
  Upload,
  CheckCircle2,
  Clock,
  Send,
} from 'lucide-react';

export default function StudentApplicationDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [user, setUser] = useState<any>(null);
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchDetail = async () => {
    try {
      const res = await fetch(`/api/applications/${id}`);
      if (res.ok) {
        const data = await res.json();
        setApplication(data.application);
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
    fetchDetail();
  }, [id]);

  const handleResubmit = async () => {
    setSubmitting(true);
    setMsg('');
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isSubmit: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg('ส่งคำร้องเรียบร้อยแล้ว');
        fetchDetail();
      } else {
        alert(data.error || 'เกิดข้อผิดพลาด');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายละเอียดคำร้อง..." />;
  if (!application) {
    return (
      <AppLayout user={user}>
        <div className="p-8 text-center">
          <p className="text-slate-500">ไม่พบข้อมูลคำร้อง</p>
          <Link href="/student/applications" className="mt-3 text-xs text-[#163B70] underline">
            กลับหน้ารายการคำร้อง
          </Link>
        </div>
      </AppLayout>
    );
  }

  const isEditable = ['DRAFT', 'REVISION_REQUIRED'].includes(application.status);

  return (
    <AppLayout user={user}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <Link
              href="/student/applications"
              className="p-2 rounded-xl bg-white border border-[#DCE3ED] text-slate-600 hover:text-[#163B70]"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold text-slate-400">เลขที่คำร้อง</span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">
                  {application.applicationNumber}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
                คำร้องขอฝึกประสบการณ์วิชาชีพ
              </h1>
            </div>
          </div>
          <StatusBadge status={application.status} size="lg" />
        </div>

        {/* Alerts / Resubmit banner if revision requested */}
        {application.status === 'REVISION_REQUIRED' && (
          <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="text-sm font-bold text-amber-900">
                  คำร้องนี้ต้องการการแก้ไขข้อมูลหรือเอกสาร
                </h4>
                <p className="text-xs text-amber-800 mt-1">
                  เหตุผล: {application.decisionReason || 'กรุณาตรวจสอบเอกสารแนบให้ครบถ้วน'}
                </p>
                <div className="mt-4 flex items-center space-x-3">
                  <Link
                    href="/student/documents"
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl transition-all"
                  >
                    อัปโหลดเอกสารใหม่
                  </Link>
                  <button
                    onClick={handleResubmit}
                    disabled={submitting}
                    className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all flex items-center"
                  >
                    <Send className="w-3.5 h-3.5 mr-1.5" />
                    {submitting ? 'กำลังส่ง...' : 'ยืนยันการส่งคำร้องใหม่'}
                  </button>
                </div>
                {msg && <p className="text-xs text-emerald-700 mt-2 font-bold">{msg}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Main Details Grid */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Info */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <Building2 className="w-4 h-4 mr-1.5 text-[#163B70]" />
                สถานประกอบการ
              </h3>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p className="text-sm font-bold text-[#102746]">
                  {application.company.companyName}
                </p>
                <p className="text-slate-600">{application.company.address} จ.{application.company.province}</p>
                <p className="text-slate-600">ผู้ประสานงาน: {application.company.contactPerson}</p>
                <p className="text-slate-600">โทรศัพท์: {application.company.phone}</p>
                <p className="text-slate-600">อีเมล: {application.company.email}</p>
              </div>
            </div>

            {/* Position & Supervision */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center">
                <UserCheck className="w-4 h-4 mr-1.5 text-[#163B70]" />
                ข้อมูลการฝึกงานและอาจารย์นิเทศ
              </h3>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <p className="text-slate-600">
                  ตำแหน่ง: <strong className="text-slate-800">{application.departmentOrPosition}</strong>
                </p>
                <p className="text-slate-600">
                  ช่วงเวลา:{' '}
                  <strong className="text-slate-800">
                    {formatThaiDate(application.startDate)} - {formatThaiDate(application.endDate)}
                  </strong>
                </p>
                <p className="text-slate-600">
                  ภาคการศึกษา: {application.semester}/{application.academicYear}
                </p>
                <div className="pt-2 border-t border-slate-200">
                  <p className="text-slate-600">
                    อาจารย์นิเทศ:{' '}
                    <strong className="text-[#163B70]">
                      {application.assignment?.supervisor
                        ? `${application.assignment.supervisor.prefix || ''} ${application.assignment.supervisor.firstName} ${application.assignment.supervisor.lastName}`
                        : 'รอการมอบหมายจากคณะ'}
                    </strong>
                  </p>
                  {application.assignment?.supervisor?.phone && (
                    <p className="text-slate-500">โทร. {application.assignment.supervisor.phone}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {application.description && (
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 mb-1">
                ลักษณะงานหรือความสนใจเพิ่มเติม
              </h4>
              <p className="text-xs sm:text-sm text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                {application.description}
              </p>
            </div>
          )}

          {/* Documents Section */}
          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-[#102746] flex items-center">
                <FileText className="w-4 h-4 mr-2 text-[#163B70]" />
                เอกสารประกอบคำร้อง
              </h3>
              <Link
                href="/student/documents"
                className="text-xs text-[#163B70] hover:underline font-semibold flex items-center"
              >
                <Upload className="w-3.5 h-3.5 mr-1" />
                จัดการเอกสาร
              </Link>
            </div>

            {application.documents?.length === 0 ? (
              <p className="text-xs text-slate-400 italic p-4 bg-slate-50 rounded-xl text-center">
                ยังไม่มีการอัปโหลดเอกสารประกอบคำร้องนี้
              </p>
            ) : (
              <div className="space-y-2">
                {application.documents.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs"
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
                    <div className="flex items-center space-x-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          doc.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : doc.status === 'REVISION_REQUESTED'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {doc.status === 'APPROVED'
                          ? 'อนุมัติแล้ว'
                          : doc.status === 'REVISION_REQUESTED'
                          ? 'รอแก้ไข'
                          : 'รอตรวจ'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
