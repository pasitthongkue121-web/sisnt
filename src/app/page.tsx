import React from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  Building2,
  Users,
  ShieldCheck,
  FileCheck2,
  CalendarCheck,
  Award,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { HomeOneClickBar } from '@/components/common/HomeOneClickBar';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col font-sans">
      {/* Navigation */}
      <nav className="bg-[#102746] border-b border-[#163B70] text-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#163B70] to-[#285EA8] border border-[#F5C542]/50 flex items-center justify-center text-[#F5C542] font-black text-2xl shadow-md">
              S
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-2xl tracking-tight text-white">SISNT</span>
                <span className="px-2 py-0.5 text-xs font-bold bg-[#F5C542] text-[#102746] rounded-md">
                  FIET RMUTSV
                </span>
              </div>
              <p className="text-xs text-slate-300">
                หน่วยฝึกประสบการณ์และสหกิจศึกษา คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/help"
              className="text-sm text-slate-300 hover:text-white transition-colors hidden sm:inline"
            >
              คู่มือการใช้งาน
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-slate-300 hover:text-white transition-colors hidden sm:inline"
            >
              นโยบายความเป็นส่วนตัว
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center px-5 py-2.5 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-sm font-bold rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              เข้าสู่ระบบ
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-[#102746] via-[#163B70] to-[#1e4887] text-white py-16 sm:py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#F5C542_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-xs text-[#F5C542] text-xs font-semibold mb-6 border border-[#F5C542]/30">
            <ShieldCheck className="w-4 h-4 mr-2" />
            แพลตฟอร์มบริหารจัดการการฝึกงานและนิเทศงานแบบครบวงจร
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            เชื่อมโยง <span className="text-[#F5C542]">นักศึกษา อาจารย์ สถานประกอบการ</span> และคณะ เข้าด้วยกัน
          </h1>
          <p className="mt-6 text-base sm:text-xl text-slate-200 max-w-3xl mx-auto leading-relaxed font-light">
            ติดตามสถานะคำร้อง ตรวจสอบเอกสาร การนัดหมายและการบันทึกผลการนิเทศ ตลอดจนการประเมินผล
            ด้วยระบบข้อมูลกลางที่โปร่งใสและตรวจสอบได้จริง
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/login"
              className="px-8 py-3.5 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-base font-bold rounded-xl transition-all shadow-lg hover:shadow-xl inline-flex items-center"
            >
              เข้าสู่ระบบ SISNT
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
            <Link
              href="/help"
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white text-base font-medium rounded-xl transition-all border border-white/20 inline-flex items-center"
            >
              ดูขั้นตอนการดำเนินงาน
            </Link>
          </div>

          <div className="mt-10">
            <HomeOneClickBar />
          </div>
        </div>
      </section>

      {/* 4 Roles Grid */}
      <section className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Student */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-[#DCE3ED] hover:shadow-xl transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70] mb-4">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#102746] mb-2">นักศึกษา (Student)</h3>
            <p className="text-sm text-slate-600 mb-4 flex-1">
              ค้นหาสถานประกอบการ ยื่นคำร้องฝึกงาน อัปโหลดเอกสาร ติดตามสถานะแบบเรียลไทม์ และดูกำหนดการนิเทศ
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ยื่นคำร้องและอัปโหลดเอกสาร</li>
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ตรวจสอบสถานะการอนุมัติ</li>
            </ul>
          </div>

          {/* Supervisor */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-[#DCE3ED] hover:shadow-xl transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-[#B7791F] mb-4">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#102746] mb-2">อาจารย์นิเทศ (Supervisor)</h3>
            <p className="text-sm text-slate-600 mb-4 flex-1">
              ดูแลนักศึกษาในความรับผิดชอบ ตรวจสอบเอกสาร นัดหมายการนิเทศ บันทึกผลและให้ข้อเสนอแนะ
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ตรวจสอบเอกสารความก้าวหน้า</li>
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> บันทึกผลการนิเทศและข้อเสนอแนะ</li>
            </ul>
          </div>

          {/* Company */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-[#DCE3ED] hover:shadow-xl transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-[#285EA8] mb-4">
              <Building2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#102746] mb-2">สถานประกอบการ (Company)</h3>
            <p className="text-sm text-slate-600 mb-4 flex-1">
              พิจารณาคำร้องและตอบรับนักศึกษา จัดการข้อมูลผู้ควบคุมการฝึก ประสานงาน และประเมินผลการฝึกงาน
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ตอบรับหรือปฏิเสธคำร้อง</li>
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ประเมินสมรรถนะนักศึกษา</li>
            </ul>
          </div>

          {/* Faculty */}
          <div className="bg-white rounded-2xl p-6 shadow-md border border-[#DCE3ED] hover:shadow-xl transition-all flex flex-col">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-700 mb-4">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#102746] mb-2">คณะ / ผู้ดูแล (Faculty)</h3>
            <p className="text-sm text-slate-600 mb-4 flex-1">
              กำกับดูแลภาพรวม ตรวจสอบคุณสมบัติ อนุมัติคำร้อง มอบหมายอาจารย์นิเทศ และจัดทำรายงานสรุป
            </p>
            <ul className="text-xs text-slate-500 space-y-1.5 pt-3 border-t border-slate-100">
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> อนุมัติและมอบหมายอาจารย์นิเทศ</li>
              <li className="flex items-center"><CheckCircle className="w-3.5 h-3.5 text-[#16845B] mr-1.5 shrink-0" /> ส่งออกรายงานและตรวจสอบ Audit Log</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-12 bg-white border-y border-[#DCE3ED]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#102746]">
              มาตรฐานกระบวนการนิเทศที่โปร่งใสและตรวจสอบได้
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              ออกแบบตามหลักธรรมาภิบาลข้อมูลทางการศึกษา พร้อมความปลอดภัยระดับสูง
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start space-x-4">
              <div className="p-3 bg-[#EAF2FC] text-[#163B70] rounded-xl shrink-0">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#102746] mb-1">State-Based Workflow</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  ควบคุมการเปลี่ยนสถานะคำร้องอย่างรัดกุม ป้องกันการข้ามขั้นตอน และบันทึกประวัติการตัดสินใจทุกครั้ง
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-3 bg-amber-50 text-[#B7791F] rounded-xl shrink-0">
                <CalendarCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#102746] mb-1">Supervision Tracking</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  จัดตารางนิเทศทั้งแบบ On-site และ Online ตรวจสอบการนัดหมายซ้ำ และบันทึกผลการติดตามความก้าวหน้า
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="p-3 bg-emerald-50 text-[#16845B] rounded-xl shrink-0">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-[#102746] mb-1">RBAC & Audit Trail</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  จำกัดสิทธิ์การเข้าถึงข้อมูลตามบทบาทและความรับผิดชอบอย่างเคร่งครัด พร้อมบันทึก Audit Logs ทุกการดำเนินการ
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#102746] text-white py-8 border-t border-[#163B70]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© 2026 SISNT - Student Internship Supervision & Tracking System. สงวนลิขสิทธิ์.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <Link href="/privacy" className="hover:text-white transition-colors">
              นโยบายความเป็นส่วนตัว
            </Link>
            <Link href="/help" className="hover:text-white transition-colors">
              คู่มือและวิธีใช้งาน
            </Link>
            <Link href="/login" className="hover:text-[#F5C542] transition-colors">
              เข้าสู่ระบบ
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
