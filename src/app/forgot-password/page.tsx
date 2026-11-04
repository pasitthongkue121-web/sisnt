'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [resetLink, setResetLink] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setResetLink('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการส่งคำขอ');
      }

      setMessage(data.message || 'ส่งลิงก์สำหรับตั้งรหัสผ่านใหม่เรียบร้อยแล้ว');
      if (data.resetLink) {
        setResetLink(data.resetLink);
      }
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
          ขอตั้งรหัสผ่านใหม่
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          กรอกอีเมลที่ใช้ลงทะเบียนในระบบ SISNT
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

          {message && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm">
              <div className="flex items-center space-x-2 font-semibold">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>สำเร็จ</span>
              </div>
              <p className="mt-1">{message}</p>
              {resetLink && (
                <div className="mt-3 pt-3 border-t border-emerald-200">
                  <p className="text-xs text-slate-600 mb-1">ลิงก์ทดสอบสำหรับสภาพแวดล้อมระบบ:</p>
                  <Link
                    href={resetLink}
                    className="inline-flex items-center font-bold text-[#163B70] underline hover:text-[#285EA8]"
                  >
                    คลิกที่นี่เพื่อตั้งรหัสผ่านใหม่ทันที →
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-slate-700 mb-1.5">
                อีเมลที่ลงทะเบียน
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

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-[#163B70] hover:bg-[#102746] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#163B70] transition-all disabled:opacity-50"
            >
              {loading ? (
                <span>กำลังดำเนินการ...</span>
              ) : (
                <>
                  <span>ส่งคำขอตั้งรหัสผ่าน</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </button>
          </form>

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
