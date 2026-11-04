'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Building2, MapPin, Phone, Mail, Globe, Search, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function StudentCompaniesPage() {
  const [user, setUser] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('ALL');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.authenticated) setUser(data.user);
      });
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('search', search);
      if (selectedProvince !== 'ALL') query.set('province', selectedProvince);

      const res = await fetch(`/api/companies?${query.toString()}`);
      const data = await res.json();
      setCompanies(data.companies || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [selectedProvince]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCompanies();
  };

  if (!user) return <LoadingSpinner text="กำลังตรวจสอบสิทธิ์..." />;

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            ค้นหาสถานประกอบการที่เปิดรับฝึกงาน
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            เลือกสถานประกอบการที่ตรงกับสาขาวิชาและความสนใจเพื่อยื่นคำร้องขอฝึกประสบการณ์วิชาชีพ
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ค้นหาชื่อบริษัท, ประเภทธุรกิจ, จังหวัด..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            </div>

            <div className="flex space-x-2">
              <select
                value={selectedProvince}
                onChange={(e) => setSelectedProvince(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#DCE3ED] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="ALL">ทุกจังหวัด</option>
                <option value="กรุงเทพมหานคร">กรุงเทพมหานคร</option>
                <option value="ปทุมธานี">ปทุมธานี</option>
                <option value="นนทบุรี">นนทบุรี</option>
                <option value="สมุทรปราการ">สมุทรปราการ</option>
                <option value="ชลบุรี">ชลบุรี</option>
              </select>

              <button
                type="submit"
                className="px-5 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shrink-0"
              >
                ค้นหา
              </button>
            </div>
          </form>
        </div>

        {/* Company Cards Grid */}
        {loading ? (
          <LoadingSpinner text="กำลังโหลดรายชื่อสถานประกอบการ..." />
        ) : companies.length === 0 ? (
          <EmptyState
            title="ไม่พบสถานประกอบการตามเงื่อนไขที่ค้นหา"
            description="ลองเปลี่ยนคำค้นหาหรือตัวกรองจังหวัดเพื่อค้นหาใหม่อีกครั้ง"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {companies.map((comp) => (
              <div
                key={comp.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#163B70] text-[11px] font-semibold border border-blue-200">
                        {comp.businessType || 'ธุรกิจทั่วไป'}
                      </span>
                      <h3 className="text-base font-bold text-[#102746] mt-2 line-clamp-1">
                        {comp.companyName}
                      </h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-[#EAF2FC] text-[#163B70] flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {comp.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
                  </p>

                  <div className="mt-4 space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
                    <div className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      <span className="truncate">{comp.address} จ.{comp.province}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      <span>{comp.phone} (ผู้ประสานงาน: {comp.contactPerson})</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-3.5 h-3.5 mr-2 text-slate-400 shrink-0" />
                      <span className="truncate">{comp.email}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    นักศึกษาที่เคยฝึกงาน: {comp._count?.assignments || 0} คน
                  </span>
                  <Link
                    href={`/student/applications/new?companyId=${comp.id}`}
                    className="inline-flex items-center px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl transition-all shadow-xs"
                  >
                    ยื่นคำร้องกับที่นี่
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
