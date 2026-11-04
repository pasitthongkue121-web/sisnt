'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Phone, MapPin, AlertCircle, CheckCircle2, Save, LifeBuoy } from 'lucide-react';

interface ProfileEditorProps {
  initialData: {
    phone: string;
    address: string;
    emergencyContact: string;
    email: string;
  };
}

export function ProfileEditor({ initialData }: ProfileEditorProps) {
  const router = useRouter();
  const [phone, setPhone] = useState(initialData.phone);
  const [address, setAddress] = useState(initialData.address);
  const [emergencyContact, setEmergencyContact] = useState(initialData.emergencyContact);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          address,
          emergencyContact,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }

      setMessage('บันทึกข้อมูลส่วนตัวสำเร็จเรียบร้อยแล้ว');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#DCE3ED] shadow-xs">
      <h3 className="text-base font-bold text-[#102746] mb-1">
        ข้อมูลการติดต่อและที่อยู่
      </h3>
      <p className="text-xs text-slate-500 mb-6">
        ข้อมูลนี้จะถูกนำไปใช้ในเอกสารคำร้องและเพื่อให้อาจารย์นิเทศและสถานประกอบการติดต่อท่านระหว่างฝึกงาน
      </p>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-800 text-xs">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {message && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start space-x-3 text-emerald-800 text-xs">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
            อีเมลสำหรับใช้งานในระบบ (ไม่สามารถแก้ไขได้)
          </label>
          <input
            type="email"
            disabled
            value={initialData.email}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
            เบอร์โทรศัพท์ที่ติดต่อได้สะดวก <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="08X-XXX-XXXX"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
            ที่พักอาศัยระหว่างการฝึกประสบการณ์วิชาชีพ
          </label>
          <div className="relative">
            <div className="absolute top-3 left-3.5 pointer-events-none text-slate-400">
              <MapPin className="w-4 h-4" />
            </div>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="ที่อยู่ หอพัก หรือบ้านพัก..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
            ผู้ติดต่อกรณีฉุกเฉิน (ชื่อ-นามสกุล, ความสัมพันธ์, เบอร์โทรศัพท์)
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <LifeBuoy className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="เช่น มารดา (คุณสมใจ 081-999-XXXX)"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#DCE3ED] text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
            />
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center disabled:opacity-50"
          >
            <Save className="w-4 h-4 mr-1.5" />
            {loading ? 'กำลังบันทึก...' : 'บันทึกการเปลี่ยนแปลง'}
          </button>
        </div>
      </form>
    </div>
  );
}
