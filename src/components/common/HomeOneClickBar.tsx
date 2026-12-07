'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, Users, Building2, Award, Zap, ArrowRight } from 'lucide-react';

export function HomeOneClickBar() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  if (process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN !== 'true') {
    return null;
  }

  const handleQuickLogin = async (role: string) => {
    setLoadingRole(role);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quickRole: role }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        router.push(data.user.redirectPath || '/');
        router.refresh();
      } else {
        alert(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
        setLoadingRole(null);
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
      setLoadingRole(null);
    }
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20 max-w-4xl mx-auto shadow-xl">
      <div className="flex items-center justify-center space-x-2 text-[#F5C542] font-bold text-xs sm:text-sm mb-3">
        <Zap className="w-4 h-4 fill-[#F5C542]" />
        <span>เข้าใช้งานระบบได้ทันทีในคลิกเดียว (1-Click Instant Access)</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <button
          onClick={() => handleQuickLogin('STUDENT')}
          disabled={loadingRole !== null}
          className="p-3 rounded-xl bg-white text-slate-800 hover:bg-[#EAF2FC] hover:border-[#163B70] border border-transparent font-bold text-xs transition-all shadow-xs flex flex-col items-center justify-center space-y-1.5 group disabled:opacity-60"
        >
          <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-110 transition-transform">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span>{loadingRole === 'STUDENT' ? 'กำลังเข้า...' : 'บทบาทนักศึกษา'}</span>
        </button>

        <button
          onClick={() => handleQuickLogin('SUPERVISOR')}
          disabled={loadingRole !== null}
          className="p-3 rounded-xl bg-white text-slate-800 hover:bg-[#EAF2FC] hover:border-[#163B70] border border-transparent font-bold text-xs transition-all shadow-xs flex flex-col items-center justify-center space-y-1.5 group disabled:opacity-60"
        >
          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Users className="w-4 h-4" />
          </div>
          <span>{loadingRole === 'SUPERVISOR' ? 'กำลังเข้า...' : 'บทบาทอาจารย์นิเทศ'}</span>
        </button>

        <button
          onClick={() => handleQuickLogin('COMPANY')}
          disabled={loadingRole !== null}
          className="p-3 rounded-xl bg-white text-slate-800 hover:bg-[#EAF2FC] hover:border-[#163B70] border border-transparent font-bold text-xs transition-all shadow-xs flex flex-col items-center justify-center space-y-1.5 group disabled:opacity-60"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-100 text-[#163B70] flex items-center justify-center group-hover:scale-110 transition-transform">
            <Building2 className="w-4 h-4" />
          </div>
          <span>{loadingRole === 'COMPANY' ? 'กำลังเข้า...' : 'บทบาทสถานประกอบการ'}</span>
        </button>

        <button
          onClick={() => handleQuickLogin('FACULTY')}
          disabled={loadingRole !== null}
          className="p-3 rounded-xl bg-white text-slate-800 hover:bg-[#EAF2FC] hover:border-[#163B70] border border-transparent font-bold text-xs transition-all shadow-xs flex flex-col items-center justify-center space-y-1.5 group disabled:opacity-60"
        >
          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Award className="w-4 h-4" />
          </div>
          <span>{loadingRole === 'FACULTY' ? 'กำลังเข้า...' : 'บทบาทคณะ / แอดมิน'}</span>
        </button>
      </div>
    </div>
  );
}
