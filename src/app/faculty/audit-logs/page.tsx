'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { formatThaiDateTime } from '@/lib/utils';
import { History, Search, ShieldCheck, User } from 'lucide-react';

export default function FacultyAuditLogsPage() {
  const [user, setUser] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchLogs = async () => {
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);

      const res = await fetch(`/api/audit-logs?${query.toString()}`);
      if (res.ok) {
        const d = await res.json();
        setLogs(d.logs || []);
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
    fetchLogs();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchLogs();
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดบันทึกการทำงาน (Audit Logs)..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            บันทึกประวัติการดำเนินงาน (Audit Logs)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            ระบบจัดเก็บบันทึกการเข้าใช้งาน การอนุมัติ การเปลี่ยนสถานะ และการดำเนินงานสำคัญเพื่อความโปร่งใส
          </p>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อผู้กระทำ, การกระทำ (Action) หรือประเภทข้อมูล..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all"
            >
              ค้นหา
            </button>
          </form>
        </div>

        {logs.length === 0 ? (
          <EmptyState title="ไม่พบบันทึก Audit Logs ตามเงื่อนไข" />
        ) : (
          <div className="bg-white rounded-2xl border border-[#DCE3ED] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-[#F5F7FB] border-b border-[#DCE3ED] text-slate-600 font-semibold uppercase text-[11px]">
                  <tr>
                    <th className="px-5 py-3.5">วันและเวลา</th>
                    <th className="px-5 py-3.5">ผู้ดำเนินการ</th>
                    <th className="px-5 py-3.5">บทบาท</th>
                    <th className="px-5 py-3.5">การกระทำ (Action)</th>
                    <th className="px-5 py-3.5">ประเภทข้อมูล</th>
                    <th className="px-5 py-3.5">รายละเอียดเพิ่มเติม</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap text-slate-500 font-sans">
                        {formatThaiDateTime(log.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 font-sans font-bold text-slate-900">
                        {log.actorName}
                      </td>
                      <td className="px-5 py-3.5 font-sans">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {log.actorRole}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#163B70]">
                        {log.action}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 font-sans">
                        {log.entityType}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 max-w-xs truncate" title={log.details || ''}>
                        {log.details || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
