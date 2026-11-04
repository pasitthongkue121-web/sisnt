import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Lock, Database, Eye } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-[#DCE3ED] p-8 sm:p-12">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-semibold text-[#163B70] hover:underline mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          กลับสู่หน้าหลัก
        </Link>

        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102746]">
              นโยบายความเป็นส่วนตัว (Privacy Policy)
            </h1>
            <p className="text-xs text-slate-500">
              ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ (SISNT)
            </p>
          </div>
        </div>

        <div className="prose prose-slate max-w-none text-sm text-slate-700 space-y-6 leading-relaxed">
          <p>
            ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ (SISNT) ให้ความสำคัญสูงสุดต่อการคุ้มครองข้อมูลส่วนบุคคลของนักศึกษา คณาจารย์ ผู้ควบคุมการฝึก และผู้ประสานงานสถานประกอบการ ตามพระราชบัญญัติคุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)
          </p>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-[#102746] flex items-center">
              <Database className="w-4 h-4 mr-2 text-[#163B70]" />
              1. ข้อมูลส่วนบุคคลที่จัดเก็บ
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
              <li>ข้อมูลประจำตัวนักศึกษา: รหัสนักศึกษา, ชื่อ-นามสกุล, สาขาวิชา, ผลการเรียน (GPA), หมายเลขโทรศัพท์ และข้อมูลผู้ติดต่อฉุกเฉิน</li>
              <li>ข้อมูลการฝึกงาน: สถานประกอบการ, ตำแหน่งงาน, ช่วงเวลาฝึกงาน และเอกสารประกอบคำร้อง</li>
              <li>ข้อมูลผลการนิเทศ: บันทึกการติดตามความก้าวหน้า, ข้อเสนอแนะ และผลการประเมินการฝึกงาน</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-[#102746] flex items-center">
              <Lock className="w-4 h-4 mr-2 text-[#163B70]" />
              2. มาตรการรักษาความมั่นคงปลอดภัย
            </h3>
            <p className="text-xs sm:text-sm">
              ระบบใช้การควบคุมสิทธิ์ตามบทบาท (Role-Based Access Control) อย่างเคร่งครัด รหัสผ่านทั้งหมดได้รับการเข้ารหัสด้วยอัลกอริทึม Bcrypt ที่ปลอดภัย และมีการบันทึก Audit Logs สำหรับการเข้าถึงและแก้ไขข้อมูลสำคัญทุกรายการ
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-base font-bold text-[#102746] flex items-center">
              <Eye className="w-4 h-4 mr-2 text-[#163B70]" />
              3. ขอบเขตการเปิดเผยข้อมูล
            </h3>
            <p className="text-xs sm:text-sm">
              ข้อมูลจะถูกเปิดเผยเฉพาะผู้มีส่วนเกี่ยวข้องในกระบวนการนิเทศเท่านั้น ได้แก่ นักศึกษาเจ้าของข้อมูล, อาจารย์นิเทศที่ได้รับมอบหมาย, สถานประกอบการที่รับนักศึกษาเข้าฝึกงาน และคณะผู้กำกับดูแล โดยไม่มีการเปิดเผยข้อมูลแก่บุคคลภายนอกโดยไม่ได้รับอนุญาต
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
