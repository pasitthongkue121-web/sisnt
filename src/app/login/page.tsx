'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  GraduationCap,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Users,
  Building2,
  Award,
  Zap,
  CheckCircle2,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeQuickRole, setActiveQuickRole] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
      }

      router.push(data.user.redirectPath || '/');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
      setLoading(false);
    }
  };

  const handleOneClickLogin = async (role: string) => {
    setError('');
    setActiveQuickRole(role);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quickRole: role }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เข้าสู่ระบบไม่สำเร็จ');
      }

      router.push(data.user.redirectPath || '/');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
      setLoading(false);
      setActiveQuickRole(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link href="/" className="inline-flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#163B70] border border-[#F5C542]/50 flex items-center justify-center text-[#F5C542] font-black text-2xl shadow-md">
            S
          </div>
          <span className="font-extrabold text-3xl tracking-tight text-[#102746]">
            SISNT
          </span>
        </Link>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          เข้าสู่ระบบสารสนเทศนิเทศนักศึกษา
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Student Internship Supervision & Tracking System
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-[#DCE3ED] space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-800 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {/* ONE-CLICK INSTANT LOGIN SECTION (Only shown when NEXT_PUBLIC_ENABLE_DEMO_LOGIN === 'true') */}
          {process.env.NEXT_PUBLIC_ENABLE_DEMO_LOGIN === 'true' && (
            <>
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#102746] to-[#163B70] text-white shadow-md border border-[#285EA8]">
            <div className="flex items-center space-x-2 text-[#F5C542] font-bold text-xs sm:text-sm mb-1">
              <Zap className="w-4 h-4 fill-[#F5C542]" />
              <span>เข้าสู่ระบบทันทีในคลิกเดียว (1-Click Demo Login)</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-200 mb-4">
              คลิกบทบาทที่ต้องการ เพื่อเข้าใช้งานระบบได้ทันทีโดยไม่ต้องกรอกรหัสผ่าน:
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleOneClickLogin('STUDENT')}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-emerald-400/40 text-left transition-all group hover:scale-[1.02] disabled:opacity-50"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-white group-hover:text-[#F5C542]">
                      นักศึกษา
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {activeQuickRole === 'STUDENT' ? 'กำลังเข้าสู่ระบบ...' : 'std.somsak@sisnt...'}
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleOneClickLogin('SUPERVISOR')}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-400/40 text-left transition-all group hover:scale-[1.02] disabled:opacity-50"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-white group-hover:text-[#F5C542]">
                      อาจารย์นิเทศ
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {activeQuickRole === 'SUPERVISOR' ? 'กำลังเข้าสู่ระบบ...' : 'somchai.sup@sisnt...'}
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleOneClickLogin('COMPANY')}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-blue-400/40 text-left transition-all group hover:scale-[1.02] disabled:opacity-50"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-blue-500 text-white flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-white group-hover:text-[#F5C542]">
                      สถานประกอบการ
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {activeQuickRole === 'COMPANY' ? 'กำลังเข้าสู่ระบบ...' : 'hr@innotek.co.th'}
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleOneClickLogin('FACULTY')}
                className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-purple-400/40 text-left transition-all group hover:scale-[1.02] disabled:opacity-50"
              >
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-purple-500 text-white flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-white group-hover:text-[#F5C542]">
                      คณะ / แอดมิน
                    </div>
                    <div className="text-[10px] text-slate-300 truncate">
                      {activeQuickRole === 'FACULTY' ? 'กำลังเข้าสู่ระบบ...' : 'faculty@sisnt.ac.th'}
                    </div>
                  </div>
                </div>
              </button>
            </div>
          </div>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink mx-4 text-xs font-semibold text-slate-400">
                  หรือเข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
                </span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>
            </>
          )}

          {/* MANUAL LOGIN FORM */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                อีเมลหรือชื่อผู้ใช้
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@sisnt.ac.th"
                  className="block w-full pl-10 pr-3.5 py-2.5 sm:py-3 border border-[#DCE3ED] rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163B70] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                รหัสผ่าน
              </label>
              <div className="relative rounded-xl shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3.5 py-2.5 sm:py-3 border border-[#DCE3ED] rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163B70] focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <Link href="/forgot-password" className="font-medium text-[#163B70] hover:underline">
                ลืมรหัสผ่าน?
              </Link>
              <Link href="/help" className="font-medium text-slate-500 hover:text-slate-800">
                คู่มือการใช้งาน
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#163B70] hover:bg-[#102746] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#163B70] transition-all disabled:opacity-50"
            >
              {loading && !activeQuickRole ? (
                <span>กำลังเข้าสู่ระบบ...</span>
              ) : (
                <>
                  <span>เข้าสู่ระบบ</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="text-xs text-slate-500 hover:text-slate-800 transition-colors"
          >
            ← กลับสู่หน้าหลัก SISNT
          </Link>
        </div>
      </div>
    </div>
  );
}
