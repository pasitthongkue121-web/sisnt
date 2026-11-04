import React from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, CheckCircle2, ChevronRight } from 'lucide-react';

export default function HelpPage() {
  const steps = [
    {
      step: '1',
      title: 'นักศึกษายื่นคำร้อง (Submission)',
      desc: 'นักศึกษาเลือกสถานประกอบการ กรอกรายละเอียดตำแหน่งงาน และอัปโหลดเอกสารที่คณะกำหนด (สถานะ: SUBMITTED)',
    },
    {
      step: '2',
      title: 'คณะตรวจสอบเอกสาร (Review)',
      desc: 'คณะตรวจสอบคุณสมบัติและเอกสาร หากไม่ครบถ้วนส่งกลับแก้ไข หรือส่งต่อให้สถานประกอบการพิจารณา (สถานะ: UNDER_REVIEW / PENDING_COMPANY)',
    },
    {
      step: '3',
      title: 'สถานประกอบการตอบรับ (Company Decision)',
      desc: 'สถานประกอบการตรวจสอบประวัติและแจ้งผลตอบรับหรือปฏิเสธผ่านระบบ (สถานะ: COMPANY_ACCEPTED)',
    },
    {
      step: '4',
      title: 'คณะอนุมัติและมอบหมายอาจารย์นิเทศ (Assignment)',
      desc: 'คณะอนุมัติการฝึกงานและกำหนดอาจารย์นิเทศประจำตัวนักศึกษา (สถานะ: APPROVED → ASSIGNED)',
    },
    {
      step: '5',
      title: 'เริ่มฝึกงานและนัดหมายนิเทศ (Supervision)',
      desc: 'อาจารย์นิเทศจัดตารางนัดหมายและลงพื้นที่นิเทศหรือจัดประชุมออนไลน์ พร้อมบันทึกผลการนิเทศในระบบ (สถานะ: IN_PROGRESS → SUPERVISION_SCHEDULED → SUPERVISION_COMPLETED)',
    },
    {
      step: '6',
      title: 'ปิดกระบวนการฝึกงาน (Completion)',
      desc: 'สถานประกอบการประเมินผล คณะตรวจสอบความครบถ้วนของเอกสารและรายงานเพื่อปิดกระบวนการ (สถานะ: COMPLETED)',
    },
  ];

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
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#102746]">
              คู่มือและขั้นตอนการดำเนินงาน (User Guide)
            </h1>
            <p className="text-xs text-slate-500">
              ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ (SISNT)
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <p className="text-sm text-slate-700 leading-relaxed">
            กระบวนการฝึกงานและนิเทศงานในระบบ SISNT ขับเคลื่อนด้วย State-Based Workflow ทั้งหมด 6 ขั้นตอนหลัก เพื่อสร้างมาตรฐานที่ชัดเจนและความเข้าใจที่ตรงกันระหว่างทุกฝ่าย
          </p>

          <div className="space-y-4">
            {steps.map((item) => (
              <div
                key={item.step}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-colors flex items-start space-x-4"
              >
                <div className="w-8 h-8 rounded-full bg-[#163B70] text-[#F5C542] flex items-center justify-center font-bold text-sm shrink-0">
                  {item.step}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-[#102746] mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-6 rounded-2xl bg-[#163B70] text-white">
            <h4 className="font-bold text-base mb-2 text-[#F5C542]">ต้องการความช่วยเหลือเพิ่มเติม?</h4>
            <p className="text-xs text-slate-200 mb-4 leading-relaxed">
              หากพบบัญหาการใช้งานระบบ หรือมีข้อสงสัยเกี่ยวกับเกณฑ์การฝึกประสบการณ์วิชาชีพ สามารถติดต่อสำนักงานคณะวิทยาศาสตร์และเทคโนโลยี ในวันและเวลาราชการ
            </p>
            <Link
              href="/login"
              className="inline-flex items-center px-4 py-2 bg-[#F5C542] text-[#102746] text-xs font-bold rounded-lg hover:bg-[#E4B42F] transition-all"
            >
              เข้าสู่ระบบเพื่อดำเนินการ
              <ChevronRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
