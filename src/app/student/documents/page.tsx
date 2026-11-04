'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { formatThaiDateTime, formatFileSize } from '@/lib/utils';
import { DOCUMENT_TYPES } from '@/lib/constants';
import { Upload, FileText, CheckCircle2, AlertTriangle, Clock, Plus } from 'lucide-react';

export default function StudentDocumentsPage() {
  const [user, setUser] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  // Upload Form
  const [file, setFile] = useState<File | null>(null);
  const [docType, setDocType] = useState('APPLICATION_FORM');

  const fetchDocs = async () => {
    try {
      const res = await fetch('/api/documents');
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
    fetchDocs();
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('กรุณาเลือกไฟล์ที่ต้องการอัปโหลด');
      return;
    }
    setError('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', docType);

      const res = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการอัปโหลด');
      }

      setModalOpen(false);
      setFile(null);
      fetchDocs();
    } catch (err: any) {
      setError(err.message || 'อัปโหลดไม่สำเร็จ');
    } finally {
      setUploading(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายการเอกสาร..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              เอกสารประกอบการฝึกประสบการณ์วิชาชีพ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              จัดการและตรวจสอบสถานะการอนุมัติเอกสารฝึกงาน (PDF, Word, JPG, PNG ขนาดไม่เกิน 10MB)
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center px-4 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            อัปโหลดเอกสารใหม่
          </button>
        </div>

        {/* Documents List */}
        {documents.length === 0 ? (
          <EmptyState
            title="ยังไม่มีเอกสารในระบบ"
            description="ท่านสามารถเริ่มอัปโหลดเอกสารคำร้องฝึกงาน ใบแสดงผลการเรียน หรือเรซูเม่ได้ที่นี่"
            actionText="อัปโหลดเอกสารทันที"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] overflow-hidden shadow-xs">
            <div className="divide-y divide-slate-100">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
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
                        {doc.originalName} • {formatFileSize(doc.fileSize)}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        อัปโหลดเมื่อ: {formatThaiDateTime(doc.uploadedAt)}
                      </p>

                      {/* Review Comment if rejected or revision */}
                      {doc.reviewComment && (
                        <div className="mt-2 text-xs p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
                          <strong>ข้อเสนอแนะจากผู้ตรวจ ({doc.reviewedBy}):</strong> {doc.reviewComment}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 self-end sm:self-center">
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        doc.status === 'APPROVED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : doc.status === 'REVISION_REQUESTED'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-[#163B70]'
                      }`}
                    >
                      {doc.status === 'APPROVED' ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          อนุมัติแล้ว
                        </>
                      ) : doc.status === 'REVISION_REQUESTED' ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                          รอแก้ไข
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5 mr-1 text-[#163B70]" />
                          รอการตรวจสอบ
                        </>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="อัปโหลดเอกสารประกอบคำร้อง"
        >
          <form onSubmit={handleUpload} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ประเภทเอกสาร <span className="text-red-500">*</span>
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                {Object.entries(DOCUMENT_TYPES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เลือกไฟล์เอกสาร <span className="text-red-500">*</span>
              </label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.png"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#EAF2FC] file:text-[#163B70] hover:file:bg-blue-100 cursor-pointer"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                รองรับไฟล์ PDF, Word, JPG, PNG (สูงสุด 10MB)
              </p>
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
                disabled={uploading}
                className="px-5 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl shadow-xs"
              >
                {uploading ? 'กำลังอัปโหลด...' : 'ยืนยันอัปโหลด'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
