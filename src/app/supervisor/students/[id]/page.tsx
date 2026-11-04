import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Calendar,
  FileText,
  Phone,
  Mail,
  GraduationCap,
  ClipboardCheck,
  Star,
  PlusCircle,
  ExternalLink,
} from 'lucide-react';

export default async function SupervisorStudentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPERVISOR') {
    redirect('/login');
  }

  const supervisorId = user.supervisorId;
  if (!supervisorId) {
    redirect('/login');
  }

  // Find assignment for this student under this supervisor
  const assignment = await prisma.assignment.findFirst({
    where: {
      studentId: params.id,
      supervisorId,
    },
    include: {
      student: { include: { user: true } },
      company: true,
      application: {
        include: { documents: true },
      },
      schedules: {
        orderBy: { scheduledAt: 'desc' },
      },
      records: {
        orderBy: { actualDate: 'desc' },
      },
      evaluations: true,
    },
  });

  if (!assignment) {
    // If not assigned to this supervisor, 404/denied
    notFound();
  }

  const student = assignment.student;
  const company = assignment.company;
  const evaluation = assignment.evaluations[0];

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <Link
            href="/supervisor/students"
            className="inline-flex items-center text-xs font-semibold text-[#163B70] hover:underline mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            กลับไปหน้ารายชื่อนักศึกษาในความดูแล
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#163B70] to-[#285EA8] border-2 border-[#F5C542] flex items-center justify-center text-white font-black text-xl shadow-md">
                {student.firstName[0]}
                {student.lastName[0]}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
                  {student.prefix || ''}{student.firstName} {student.lastName}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  รหัสประจำตัว: {student.studentCode} • {student.departmentName}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/supervisor/schedule`}
                className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs font-bold rounded-xl shadow-xs transition-all flex items-center"
              >
                <PlusCircle className="w-4 h-4 mr-1.5" />
                นัดหมายนิเทศ
              </Link>
              <Link
                href={`/supervisor/supervision`}
                className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center"
              >
                <ClipboardCheck className="w-4 h-4 mr-1.5" />
                บันทึกผลนิเทศ
              </Link>
            </div>
          </div>
        </div>

        {/* 3-Column Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Student Profile Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#102746] uppercase tracking-wider border-b border-slate-100 pb-2">
              ข้อมูลนักศึกษา
            </h3>
            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 block">หลักสูตร / ชั้นปี:</span>
                <span className="font-semibold text-slate-800">{student.program} (ปี {student.yearLevel})</span>
              </div>
              <div>
                <span className="text-slate-400 block">เบอร์โทรศัพท์:</span>
                <span className="font-semibold text-slate-800">{student.phone || '-'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">ผู้ติดต่อฉุกเฉิน:</span>
                <span className="font-semibold text-slate-800">{student.emergencyContact || '-'}</span>
              </div>
              <div>
                <span className="text-slate-400 block">ที่อยู่ช่วงฝึกงาน:</span>
                <span className="text-slate-700">{student.address || '-'}</span>
              </div>
            </div>
          </div>

          {/* Company Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#102746] uppercase tracking-wider border-b border-slate-100 pb-2">
              สถานประกอบการฝึกงาน
            </h3>
            <div className="space-y-2 text-xs">
              <div className="font-bold text-slate-900 text-sm">{company.companyName}</div>
              <div>
                <span className="text-slate-400 block">ตำแหน่งฝึกงาน:</span>
                <span className="font-semibold text-slate-800">{assignment.application.departmentOrPosition}</span>
              </div>
              <div>
                <span className="text-slate-400 block">ผู้ประสานงาน / พี่เลี้ยง:</span>
                <span className="font-semibold text-slate-800">{company.contactPerson} ({company.phone})</span>
              </div>
              <div>
                <span className="text-slate-400 block">ที่ตั้ง:</span>
                <span className="text-slate-700">{company.province}</span>
              </div>
            </div>
          </div>

          {/* Internship Status Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-[#102746] uppercase tracking-wider border-b border-slate-100 pb-2">
              สถานะการฝึกงาน
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-400 block mb-1">สถานะคำร้อง:</span>
                <StatusBadge status={assignment.application.status} />
              </div>
              <div>
                <span className="text-slate-400 block">ระยะเวลา:</span>
                <span className="font-semibold text-slate-800">
                  {formatThaiDate(assignment.application.startDate)} - {formatThaiDate(assignment.application.endDate)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">จำนวนการนิเทศที่ดำเนินการแล้ว:</span>
                <span className="font-bold text-[#163B70] text-sm">{assignment.records.length} ครั้ง</span>
              </div>
            </div>
          </div>
        </div>

        {/* Company Evaluation (If Submitted) */}
        {evaluation && (
          <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-emerald-800 font-bold text-sm">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                <span>ผลการประเมินจากสถานประกอบการ ({evaluation.totalScore}/80 คะแนน)</span>
              </div>
              <span className="text-xs text-slate-500">
                ประเมินโดย: {evaluation.evaluatorName} ({evaluation.evaluatorPosition || 'พี่เลี้ยง'})
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mb-4">
              <div className="p-3 bg-emerald-50 rounded-xl">
                <div className="text-xs text-slate-500">คุณภาพงาน</div>
                <div className="text-base font-bold text-emerald-900 mt-0.5">{evaluation.scoreWorkQuality}/20</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <div className="text-xs text-slate-500">วินัยและความตรงต่อเวลา</div>
                <div className="text-base font-bold text-emerald-900 mt-0.5">{evaluation.scoreDiscipline}/20</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <div className="text-xs text-slate-500">การทำงานร่วมกับผู้อื่น</div>
                <div className="text-base font-bold text-emerald-900 mt-0.5">{evaluation.scoreTeamwork}/20</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl">
                <div className="text-xs text-slate-500">ความคิดริเริ่ม</div>
                <div className="text-base font-bold text-emerald-900 mt-0.5">{evaluation.scoreInitiative}/20</div>
              </div>
            </div>

            {evaluation.feedback && (
              <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700">
                <strong>ความคิดเห็นพี่เลี้ยง:</strong> {evaluation.feedback}
              </div>
            )}
          </div>
        )}

        {/* Documents & Supervision History Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Documents */}
          <div className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-[#102746]">
                เอกสารที่นักศึกษาส่ง ({assignment.application.documents.length})
              </h3>
              <Link
                href="/supervisor/documents"
                className="text-xs text-[#163B70] font-semibold hover:underline"
              >
                หน้าตรวจสอบเอกสาร →
              </Link>
            </div>

            {assignment.application.documents.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">ยังไม่มีการส่งเอกสาร</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {assignment.application.documents.map((doc) => (
                  <div key={doc.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-800">{doc.originalName}</div>
                      <div className="text-slate-400 text-[11px] mt-0.5">
                        {doc.documentType} • {formatThaiDate(doc.uploadedAt)}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          doc.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : doc.status === 'REVISION_REQUESTED'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {doc.status}
                      </span>
                      <a
                        href={doc.storagePath}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-[#163B70] hover:bg-slate-100 rounded-lg"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Supervision Records History */}
          <div className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-[#102746]">
              ประวัติการนิเทศงาน ({assignment.records.length})
            </h3>

            {assignment.records.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">ยังไม่มีบันทึกการนิเทศงาน</p>
            ) : (
              <div className="space-y-3">
                {assignment.records.map((rec, i) => (
                  <div key={rec.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#163B70]">ครั้งที่ {assignment.records.length - i}</span>
                      <span className="text-slate-400">{formatThaiDate(rec.actualDate)}</span>
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong>ผลการติดตาม:</strong> {rec.progressEvaluation}
                    </p>
                    {rec.recommendations && (
                      <p className="text-xs text-slate-600">
                        <strong>ข้อเสนอแนะ:</strong> {rec.recommendations}
                      </p>
                    )}
                    <Link
                      href={`/supervisor/supervision/${rec.id}`}
                      className="text-[11px] font-bold text-[#163B70] hover:underline inline-block mt-1"
                    >
                      ดูบันทึกฉบับเต็ม →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
