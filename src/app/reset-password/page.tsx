'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('ไม่พบโทเค็นสำหรับการตั้งรหัสผ่านใหม่');
      return;
    }

    if (newPassword.length < 8) {
      setError('รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'ตั้งรหัสผ่านใหม่ไม่สำเร็จ');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#163B70] border border-[#F5C542]/50 flex items-center justify-center text-[#F5C542] font-black text-2xl shadow-md">
            S
          </div>
          <span className="font-extrabold text-3xl tracking-tight text-[#102746]">
            SISNT
          </span>
        </Link>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          ตั้งรหัสผ่านใหม่
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          กรุณากำหนดรหัสผ่านใหม่ที่มีความปลอดภัยอย่างน้อย 8 ตัวอักษร
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-2xl border border-[#DCE3ED]">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-start space-x-3 text-red-800 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-red-500" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-emerald-900 text-base">ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว</h3>
              <p className="text-xs text-emerald-800">
                ระบบกำลังพาท่านไปยังหน้าเข้าสู่ระบบภายใน 3 วินาที...
              </p>
              <Link
                href="/login"
                className="inline-block mt-3 px-4 py-2 bg-[#163B70] text-white text-xs font-bold rounded-xl"
              >
                เข้าสู่ระบบทันที
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  รหัสผ่านใหม่
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="อย่างน้อย 8 ตัวอักษร"
                    className="block w-full pl-10 pr-3.5 py-2.5 sm:py-3 border border-[#DCE3ED] rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163B70] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                  ยืนยันรหัสผ่านใหม่
                </label>
                <div className="relative rounded-xl shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านซ้ำอีกครั้ง"
                    className="block w-full pl-10 pr-3.5 py-2.5 sm:py-3 border border-[#DCE3ED] rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#163B70] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#163B70] hover:bg-[#102746] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#163B70] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span>กำลังบันทึกรหัสผ่าน...</span>
                ) : (
                  <>
                    <span>ยืนยันการตั้งรหัสผ่านใหม่</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-slate-200 text-center">
            <Link
              href="/login"
              className="inline-flex items-center text-xs font-semibold text-[#163B70] hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              กลับไปยังหน้าเข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center">กำลังโหลด...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
