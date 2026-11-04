'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { formatThaiDateTime, formatFileSize } from '@/lib/utils';
import { DOCUMENT_TYPES } from '@/lib/constants';
import { Files, FileText, CheckCircle2, AlertTriangle, Search, Check, X } from 'lucide-react';

export default function SupervisorDocumentsPage() {
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Review Modal state
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REVISION_REQUESTED'>('APPROVED');
  const [comment, setComment] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const fetchDocs = async () => {
    try {
      const query = new URLSearchParams();
      if (filterStatus !== 'ALL') query.set('status', filterStatus);

      const res = await fetch(`/api/documents?${query.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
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
    fetchDocs();
  }, [filterStatus]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setReviewing(true);

    try {
      const res = await fetch(`/api/documents/${selectedDoc.id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: reviewAction,
          reviewComment: comment,
        }),
      });

      if (res.ok) {
        setSelectedDoc(null);
        setComment('');
        fetchDocs();
      } else {
        const err = await res.json();
        alert(err.error || 'เกิดข้อผิดพลาด');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setReviewing(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายการเอกสาร..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              ตรวจสอบเอกสารฝึกงานของนักศึกษา
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ตรวจสอบความถูกต้องของเอกสาร อนุมัติ หรือส่งกลับแก้ไขพร้อมข้อเสนอแนะ
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            >
              <option value="ALL">สถานะทั้งหมด</option>
              <option value="PENDING">รอการตรวจสอบ (Pending)</option>
              <option value="APPROVED">อนุมัติแล้ว (Approved)</option>
              <option value="REVISION_REQUESTED">รอแก้ไข (Revision)</option>
            </select>
          </div>
        </div>

        {documents.length === 0 ? (
          <EmptyState
            title="ไม่พบเอกสารตามเงื่อนไข"
            description="ยังไม่มีเอกสารที่นักศึกษาส่งเข้ามา หรือไม่มีรายการที่ตรงกับตัวกรอง"
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70] shrink-0 mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-sm font-bold text-[#102746]">
                          {DOCUMENT_TYPES[doc.documentType] || doc.documentType}
                        </h4>
                        <span className="text-xs text-slate-400">v{doc.version}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        นักศึกษา:{' '}
                        <strong className="text-slate-800">
                          {doc.student?.prefix} {doc.student?.firstName} {doc.student?.lastName}
                        </strong>{' '}
                        ({doc.student?.studentCode})
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.originalName} • {formatFileSize(doc.fileSize)} • ส่งเมื่อ:{' '}
                        {formatThaiDateTime(doc.uploadedAt)}
                      </p>

                      {doc.reviewComment && (
                        <p className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-200">
                          <strong>บันทึก:</strong> {doc.reviewComment} ({doc.reviewedBy})
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 self-end md:self-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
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

                    <button
                      onClick={() => {
                        setSelectedDoc(doc);
                        setReviewAction('APPROVED');
                        setComment('');
                      }}
                      className="px-3.5 py-1.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-semibold rounded-lg transition-colors shadow-xs"
                    >
                      ตรวจสอบเอกสาร
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Review Modal */}
        <Modal
          isOpen={!!selectedDoc}
          onClose={() => setSelectedDoc(null)}
          title={`ตรวจสอบเอกสาร: ${selectedDoc?.originalName || ''}`}
        >
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <p>
                <strong>นักศึกษา:</strong> {selectedDoc?.student?.firstName}{' '}
                {selectedDoc?.student?.lastName} ({selectedDoc?.student?.studentCode})
              </p>
              <p>
                <strong>ประเภท:</strong>{' '}
                {DOCUMENT_TYPES[selectedDoc?.documentType] || selectedDoc?.documentType}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ผลการตรวจสอบ <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setReviewAction('APPROVED')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                    reviewAction === 'APPROVED'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>ผ่านการตรวจสอบ</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReviewAction('REVISION_REQUESTED')}
                  className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
                    reviewAction === 'REVISION_REQUESTED'
                      ? 'border-amber-600 bg-amber-50 text-amber-800 ring-2 ring-amber-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <X className="w-4 h-4 text-amber-600" />
                  <span>ส่งกลับแก้ไข</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ข้อเสนอแนะ / เหตุผล{' '}
                {reviewAction === 'REVISION_REQUESTED' && (
                  <span className="text-red-500">*</span>
                )}
              </label>
              <textarea
                rows={3}
                required={reviewAction === 'REVISION_REQUESTED'}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="ระบุข้อคิดเห็น ข้อเสนอแนะ หรือสิ่งที่ต้องแก้ไขในเอกสาร..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#DCE3ED] focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="pt-4 border-t border-slate-100 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={reviewing}
                className="px-5 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl shadow-xs"
              >
                {reviewing ? 'กำลังบันทึก...' : 'บันทึกผลการตรวจ'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
