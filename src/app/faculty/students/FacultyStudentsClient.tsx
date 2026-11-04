'use client';

import React, { useState } from 'react';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  Users,
  Search,
  Filter,
  GraduationCap,
  Building2,
  Phone,
  Mail,
  UserCheck,
  Download,
} from 'lucide-react';

interface FacultyStudentsClientProps {
  initialStudents: any[];
}

export function FacultyStudentsClient({ initialStudents }: FacultyStudentsClientProps) {
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');

  const departments = Array.from(
    new Set(initialStudents.map((s) => s.departmentName).filter(Boolean))
  );

  const filtered = initialStudents.filter((s) => {
    if (departmentFilter !== 'ALL' && s.departmentName !== departmentFilter) {
      return false;
    }
    if (yearFilter !== 'ALL' && s.yearLevel.toString() !== yearFilter) {
      return false;
    }
    if (search) {
      const q = search.toLowerCase();
      const matchName = `${s.firstName} ${s.lastName}`.toLowerCase().includes(q);
      const matchCode = s.studentCode.toLowerCase().includes(q);
      const matchDept = (s.departmentName || '').toLowerCase().includes(q);
      if (!matchName && !matchCode && !matchDept) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            ทะเบียนนักศึกษา (Student Management)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ข้อมูลนักศึกษาในสังกัดคณะ สาขาวิชา ชั้นปี และสถานะการฝึกประสบการณ์วิชาชีพ
          </p>
        </div>

        <a
          href="/api/reports?export=students_in_training"
          className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center self-start sm:self-auto"
        >
          <Download className="w-4 h-4 mr-1.5" />
          ส่งออกรายชื่อ (CSV)
        </a>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาด้วยชื่อ-นามสกุล, รหัสนักศึกษา หรือสาขาวิชา..."
            className="w-full pl-10 pr-4 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="px-3 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          >
            <option value="ALL">ทุกสาขาวิชา</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="px-3 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          >
            <option value="ALL">ทุกชั้นปี</option>
            <option value="3">ชั้นปีที่ 3</option>
            <option value="4">ชั้นปีที่ 4</option>
          </select>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <span className="font-bold text-xs sm:text-sm text-[#102746]">
            รายชื่อนักศึกษาทั้งหมด ({filtered.length} คน)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">รหัสนักศึกษา</th>
                <th className="px-5 py-3">ชื่อ-นามสกุล</th>
                <th className="px-5 py-3">สาขาวิชา</th>
                <th className="px-5 py-3">สถานประกอบการ</th>
                <th className="px-5 py-3">อาจารย์นิเทศ</th>
                <th className="px-5 py-3">สถานะคำร้อง</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => {
                const latestApp = s.applications[0];
                const assignment = s.assignments[0];

                return (
                  <tr key={s.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-medium text-slate-900">
                      {s.studentCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-800">
                        {s.prefix || ''}{s.firstName} {s.lastName}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {s.phone || s.user.email}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      <div>{s.departmentName}</div>
                      <span className="text-[11px] text-slate-400">ชั้นปีที่ {s.yearLevel}</span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {latestApp?.company ? (
                        <div className="font-semibold text-slate-800">
                          {latestApp.company.companyName}
                        </div>
                      ) : (
                        <span className="text-slate-400">ยังไม่ระบุ</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {assignment?.supervisor ? (
                        <div className="font-semibold text-[#163B70]">
                          {assignment.supervisor.prefix || ''}{assignment.supervisor.firstName} {assignment.supervisor.lastName}
                        </div>
                      ) : (
                        <span className="text-amber-600 font-medium">ยังไม่มอบหมาย</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {latestApp ? (
                        <StatusBadge status={latestApp.status} />
                      ) : (
                        <span className="text-slate-400 text-xs">ยังไม่ยื่นคำร้อง</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
