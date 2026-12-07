'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { FIET_FORMS_CATALOG, FIET_REFERENCE_URLS, FIET_DEPARTMENTS } from '@/lib/constants';
import { FileText, ExternalLink, BookMarked, Building2, GraduationCap } from 'lucide-react';

export default function FietFormsCenterPage() {
  const [user, setUser] = useState<any>(null);
  const [filterTrack, setFilterTrack] = useState<'ALL' | 'COOP' | 'TEACHER_PRACTICUM'>('ALL');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9]">
        <LoadingSpinner text="กำลังโหลดศูนย์แบบฟอร์ม FIET RMUTSV..." />
      </div>
    );
  }

  const filteredCatalog = FIET_FORMS_CATALOG.filter(
    (cat) => filterTrack === 'ALL' || cat.track === filterTrack
  );

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#102746] flex items-center space-x-2">
            <BookMarked className="w-6 h-6 text-[#163B70]" />
            <span>ศูนย์แบบฟอร์มและระเบียบ (FIET RMUTSV)</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            รหัสเอกสารมาตรฐานหน่วยฝึกประสบการณ์และสหกิจศึกษา คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย
          </p>
        </div>

        {/* Official Reference Links */}
        <div className="bg-gradient-to-r from-[#102746] to-[#163B70] rounded-2xl p-5 text-white space-y-3">
          <h2 className="text-sm font-bold text-[#F5C542]">แหล่งอ้างอิงเอกสารและประกาศทางการ (fiet.rmutsv.ac.th)</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FIET_REFERENCE_URLS.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors text-xs"
              >
                <span className="font-medium pr-2">{ref.title}</span>
                <ExternalLink className="w-4 h-4 shrink-0 text-[#F5C542]" />
              </a>
            ))}
          </div>
        </div>

        {/* Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterTrack('ALL')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              filterTrack === 'ALL' ? 'bg-[#163B70] text-white' : 'bg-white border border-[#DCE3ED] text-slate-700'
            }`}
          >
            ทั้งหมด
          </button>
          <button
            onClick={() => setFilterTrack('COOP')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 ${
              filterTrack === 'COOP' ? 'bg-[#163B70] text-white' : 'bg-white border border-[#DCE3ED] text-slate-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>สหกิจศึกษา (CO-S / CO-W / CO-A)</span>
          </button>
          <button
            onClick={() => setFilterTrack('TEACHER_PRACTICUM')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 ${
              filterTrack === 'TEACHER_PRACTICUM'
                ? 'bg-[#163B70] text-white'
                : 'bg-white border border-[#DCE3ED] text-slate-700'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>ฝึกประสบการณ์วิชาชีพครู (ค.อ.บ.)</span>
          </button>
        </div>

        {/* Forms Catalog */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredCatalog.map((group) => (
            <div key={group.category} className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-3">
              <h3 className="font-bold text-[#102746] text-base border-b border-slate-100 pb-2">{group.category}</h3>
              <div className="space-y-2.5">
                {group.items.map((item) => (
                  <div
                    key={item.code}
                    className="flex items-start justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 gap-3"
                  >
                    <div className="flex items-start space-x-2.5">
                      <FileText className="w-4 h-4 text-[#163B70] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-bold text-[#163B70]">{item.code}</div>
                        <div className="text-xs text-slate-800 font-medium">{item.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          ผู้รับผิดชอบ: {item.owner} • ขั้นตอน: {item.stage}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* FIET Departments */}
        <div className="bg-white rounded-2xl border border-[#DCE3ED] p-5 space-y-3">
          <h3 className="font-bold text-[#102746] text-sm">สาขาวิชาที่รองรับในคณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี</h3>
          <div className="flex flex-wrap gap-2">
            {FIET_DEPARTMENTS.map((dept) => (
              <span
                key={dept}
                className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#163B70] text-xs font-medium border border-blue-100"
              >
                {dept}
              </span>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
