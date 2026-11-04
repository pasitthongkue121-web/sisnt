'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { formatThaiDate } from '@/lib/utils';
import { UserCheck, Search, Plus, Building2, User, CheckCircle2 } from 'lucide-react';

export default function FacultyAssignmentsPage() {
  const [user, setUser] = useState<any>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Assign Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [appId, setAppId] = useState('');
  const [supervisorId, setSupervisorId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [resAsg, resApp, resSup] = await Promise.all([
        fetch('/api/assignments'),
        fetch('/api/applications?status=APPROVED'),
        fetch('/api/supervisors'),
      ]);

      if (resAsg.ok) {
        const d = await resAsg.json();
        setAssignments(d.assignments || []);
      }
      if (resApp.ok) {
        const d = await resApp.json();
        setApplications(d.applications || []);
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
  }, []);

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId || !supervisorId) {
      setError('กรุณาเลือกคำร้องและอาจารย์นิเทศ');
      return;
    }
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: appId, supervisorId, notes }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการมอบหมาย');
      }

      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถมอบหมายได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดข้อมูลการมอบหมายอาจารย์นิเทศ..." />;

  const filtered = assignments.filter((a) => {
    const term = search.toLowerCase();
    const sName = `${a.student.firstName} ${a.student.lastName}`.toLowerCase();
    const supName = `${a.supervisor.firstName} ${a.supervisor.lastName}`.toLowerCase();
    const cName = a.company.companyName.toLowerCase();
    return sName.includes(term) || supName.includes(term) || cName.includes(term);
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              การมอบหมายอาจารย์นิเทศ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              จัดการความสัมพันธ์ระหว่างนักศึกษา สถานประกอบการ และอาจารย์นิเทศ
            </p>
          </div>

          <button
            onClick={() => {
              setModalOpen(true);
              setError('');
            }}
            className="inline-flex items-center px-4 py-2.5 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            มอบหมายอาจารย์นิเทศใหม่
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อนักศึกษา, อาจารย์นิเทศ หรือสถานประกอบการ..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="ยังไม่มีรายการมอบหมายอาจารย์นิเทศ"
            description="เมื่อคำร้องได้รับการอนุมัติแล้ว ท่านสามารถเริ่มมอบหมายอาจารย์นิเทศได้ทันที"
            actionText="มอบหมายอาจารย์นิเทศ"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#F5F7FB] border-b border-[#DCE3ED] text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="px-5 py-3.5">นักศึกษา</th>
                    <th className="px-5 py-3.5">สถานประกอบการ</th>
                    <th className="px-5 py-3.5">อาจารย์นิเทศ</th>
                    <th className="px-5 py-3.5">วันที่มอบหมาย</th>
                    <th className="px-5 py-3.5">ผู้มอบหมาย</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((asg) => (
                    <tr key={asg.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">
                          {asg.student.prefix} {asg.student.firstName} {asg.student.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {asg.student.studentCode}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-800">{asg.company.companyName}</div>
                        <div className="text-[11px] text-slate-400">จ.{asg.company.province}</div>
                      </td>
                      <td className="px-5 py-4 font-bold text-[#163B70]">
                        {asg.supervisor.prefix} {asg.supervisor.firstName} {asg.supervisor.lastName}
                        <div className="text-[11px] text-slate-400 font-normal">
                          {asg.supervisor.departmentName}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {formatThaiDate(asg.assignedDate)}
                      </td>
                      <td className="px-5 py-4 text-slate-500">
                        {asg.assignedBy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Assign Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="มอบหมายอาจารย์นิเทศประจำตัวนักศึกษา"
        >
          <form onSubmit={handleAssignSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                เลือกคำร้องฝึกงาน <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="">-- กรุณาเลือกคำร้อง --</option>
                {applications.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.student.firstName} {app.student.lastName} ({app.student.studentCode}) - {app.company.companyName}
                  </option>
                ))}
              </select>
            </div>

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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                หมายเหตุการมอบหมาย (ถ้ามี)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="ระบุข้อความหรือคำแนะนำเพิ่มเติมในการนิเทศ..."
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
                {submitting ? 'กำลังบันทึก...' : 'ยืนยันการมอบหมาย'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
