'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { Building2, Plus, Search, MapPin, Phone, Mail, Globe } from 'lucide-react';

export default function FacultyCompaniesPage() {
  const [user, setUser] = useState<any>(null);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [address, setAddress] = useState('');
  const [province, setProvince] = useState('กรุงเทพมหานคร');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchCompanies = async () => {
    try {
      const res = await fetch('/api/companies');
      if (res.ok) {
        const data = await res.json();
        setCompanies(data.companies || []);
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
    fetchCompanies();
  }, []);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName || !address || !contactPerson || !phone || !email) {
      setError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน');
      return;
    }

    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          businessType,
          address,
          province,
          contactPerson,
          phone,
          email,
          website,
          description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึก');
      }

      setModalOpen(false);
      // Reset form
      setCompanyName('');
      setAddress('');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setWebsite('');
      setDescription('');
      fetchCompanies();
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถเพิ่มสถานประกอบการได้');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !user) return <LoadingSpinner text="กำลังโหลดรายชื่อสถานประกอบการ..." />;

  const filtered = companies.filter((c) => {
    const term = search.toLowerCase();
    return (
      c.companyName.toLowerCase().includes(term) ||
      (c.province && c.province.toLowerCase().includes(term)) ||
      (c.businessType && c.businessType.toLowerCase().includes(term))
    );
  });

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
              สถานประกอบการพันธมิตร
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              ฐานข้อมูลบริษัทและหน่วยงานที่ร่วมมือรับนักศึกษาฝึกประสบการณ์วิชาชีพ
            </p>
          </div>

          <button
            onClick={() => {
              setModalOpen(true);
              setError('');
            }}
            className="inline-flex items-center px-4 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl transition-all shadow-sm self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            เพิ่มสถานประกอบการใหม่
          </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อสถานประกอบการ, ประเภทธุรกิจ หรือจังหวัด..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DCE3ED] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="ไม่พบสถานประกอบการ"
            description="ยังไม่มีข้อมูลสถานประกอบการ หรือไม่พบรายการตามคำค้นหา"
            actionText="เพิ่มสถานประกอบการ"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((comp) => (
              <div
                key={comp.id}
                className="bg-white rounded-2xl border border-[#DCE3ED] p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#163B70] text-[10px] font-bold border border-blue-200">
                        {comp.businessType || 'ธุรกิจทั่วไป'}
                      </span>
                      <h3 className="text-base font-bold text-[#102746] mt-1.5">
                        {comp.companyName}
                      </h3>
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70] shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                    {comp.description || 'ไม่มีคำอธิบายเพิ่มเติม'}
                  </p>

                  <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1 text-slate-600">
                    <p className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                      {comp.address} จ.{comp.province}
                    </p>
                    <p className="flex items-center">
                      <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                      {comp.phone} (ติดต่อ: {comp.contactPerson})
                    </p>
                    <p className="flex items-center">
                      <Mail className="w-3.5 h-3.5 mr-1.5 text-slate-400 shrink-0" />
                      {comp.email}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>ผู้ฝึกงานสะสม: {comp._count?.assignments || 0} คน</span>
                  <span className="text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full">
                    สถานะ: พร้อมรับนักศึกษา
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Modal */}
        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title="ลงทะเบียนสถานประกอบการใหม่"
          maxWidth="lg"
        >
          <form onSubmit={handleCreateCompany} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-xl text-xs">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ชื่อสถานประกอบการ <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="เช่น บริษัท ดิจิทัลอินโนเวชั่น จำกัด"
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ประเภทธุรกิจ
                </label>
                <input
                  type="text"
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  placeholder="เช่น ซอฟต์แวร์, โทรคมนาคม"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  จังหวัด <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="เช่น กรุงเทพมหานคร"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ที่อยู่สำนักงาน <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="เลขที่ อาคาร ถนน แขวง/ตำบล เขต/อำเภอ..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ชื่อผู้ประสานงาน / HR <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="เช่น คุณสมศักดิ์ ผู้จัดการฝ่ายบุคคล"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  หมายเลขโทรศัพท์ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="02-xxx-xxxx หรือ 08x-xxx-xxxx"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  อีเมลติดต่อ <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hr@company.com"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  เว็บไซต์
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                รายละเอียดเกี่ยวกับบริษัท
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="ข้อมูลผลิตภัณฑ์ บริการ หรือลักษณะงานที่เปิดรับ..."
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:outline-none focus:ring-2 focus:ring-[#163B70]"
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
                {submitting ? 'กำลังบันทึก...' : 'บันทึกสถานประกอบการ'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
    </AppLayout>
  );
}
