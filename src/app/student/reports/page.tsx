import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatThaiDate } from '@/lib/utils';
import {
  FileText,
  Download,
  Building2,
  Calendar,
  CheckCircle2,
  UserCheck,
  Star,
} from 'lucide-react';

export default async function StudentReportsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = await prisma.student.findUnique({
    where: { userId: user.userId },
    include: {
      applications: {
        include: {
          company: true,
          assignment: {
            include: {
              supervisor: true,
              schedules: true,
              records: true,
              evaluations: true,
            },
          },
          documents: true,
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  const latestApp = student?.applications[0];
  const assignment = latestApp?.assignment;
  const evaluation = assignment?.evaluations?.[0];

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
              รายงานและสรุปผลการฝึกประสบการณ์วิชาชีพ
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              สรุปภาพรวมคำร้อง ผลการตรวจเอกสาร การนิเทศงาน และผลการประเมินจากสถานประกอบการ
            </p>
          </div>

          <div>
            <a
              href="/api/reports?export=applications"
              className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all inline-flex items-center"
            >
              <Download className="w-4 h-4 mr-1.5" />
              ส่งออกประวัติคำร้อง (CSV)
            </a>
          </div>
        </div>

        {!latestApp ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-[#DCE3ED]">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">ยังไม่มีข้อมูลการฝึกงาน</h3>
            <p className="text-xs text-slate-500 mt-1">
              เมื่อท่านยื่นคำร้องและได้รับการอนุมัติ รายงานสรุปผลจะแสดงในหน้านี้
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overview Card */}
            <div className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div>
                  <span className="text-xs text-slate-400">เลขที่คำร้อง: {latestApp.applicationNumber}</span>
                  <h2 className="text-lg font-bold text-[#102746] mt-0.5">
                    {latestApp.company.companyName}
                  </h2>
                  <p className="text-xs text-slate-600">ตำแหน่ง / แผนก: {latestApp.departmentOrPosition}</p>
                </div>
                <StatusBadge status={latestApp.status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-xs block">ช่วงเวลาฝึกงาน</span>
                  <span className="font-semibold text-slate-800 mt-1 block">
                    {formatThaiDate(latestApp.startDate)} - {formatThaiDate(latestApp.endDate)}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-xs block">อาจารย์นิเทศประจำตัว</span>
                  <span className="font-semibold text-slate-800 mt-1 block">
                    {assignment?.supervisor
                      ? `${assignment.supervisor.prefix || ''}${assignment.supervisor.firstName} ${assignment.supervisor.lastName}`
                      : 'ยังไม่มอบหมาย'}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-slate-400 text-xs block">เอกสารที่ส่งในระบบ</span>
                  <span className="font-semibold text-slate-800 mt-1 block">
                    {latestApp.documents.length} ฉบับ
                  </span>
                </div>
              </div>
            </div>

            {/* Evaluation Summary from Company */}
            {evaluation && (
              <div className="bg-white p-6 rounded-2xl border border-emerald-200 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2 text-emerald-800 font-bold">
                    <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <span>ผลการประเมินจากสถานประกอบการ ({evaluation.totalScore}/80 คะแนน)</span>
                  </div>
                  <span className="text-xs text-slate-400">
                    ผู้ประเมิน: {evaluation.evaluatorName} ({evaluation.evaluatorPosition || 'หัวหน้างาน'})
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center mb-4">
                  <div className="p-3 bg-emerald-50 rounded-xl">
                    <div className="text-xs text-slate-500">คุณภาพงาน</div>
                    <div className="text-lg font-bold text-emerald-900 mt-1">
                      {evaluation.scoreWorkQuality} / 20
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl">
                    <div className="text-xs text-slate-500">วินัยและความตรงต่อเวลา</div>
                    <div className="text-lg font-bold text-emerald-900 mt-1">
                      {evaluation.scoreDiscipline} / 20
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl">
                    <div className="text-xs text-slate-500">การทำงานร่วมกับผู้อื่น</div>
                    <div className="text-lg font-bold text-emerald-900 mt-1">
                      {evaluation.scoreTeamwork} / 20
                    </div>
                  </div>

                  <div className="p-3 bg-emerald-50 rounded-xl">
                    <div className="text-xs text-slate-500">ความกระตือรือร้น</div>
                    <div className="text-lg font-bold text-emerald-900 mt-1">
                      {evaluation.scoreInitiative} / 20
                    </div>
                  </div>
                </div>

                {evaluation.feedback && (
                  <div className="p-4 bg-slate-50 rounded-xl text-xs sm:text-sm text-slate-700">
                    <span className="font-semibold block text-slate-800 mb-1">ความคิดเห็นเพิ่มเติม:</span>
                    {evaluation.feedback}
                  </div>
                )}
              </div>
            )}

            {/* Supervision Records Summary */}
            <div className="bg-white p-6 rounded-2xl border border-[#DCE3ED] shadow-xs">
              <h3 className="font-bold text-sm text-[#102746] mb-4">
                บันทึกการนิเทศงานของอาจารย์
              </h3>
              {assignment?.records && assignment.records.length > 0 ? (
                <div className="space-y-4">
                  {assignment.records.map((r, idx) => (
                    <div key={r.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#163B70]">การนิเทศครั้งที่ {idx + 1}</span>
                        <span className="text-slate-500">{formatThaiDate(r.actualDate)}</span>
                      </div>
                      <div className="text-xs text-slate-700">
                        <strong className="text-slate-800">ผลการติดตาม:</strong> {r.progressEvaluation}
                      </div>
                      {r.recommendations && (
                        <div className="text-xs text-slate-700">
                          <strong className="text-slate-800">ข้อเสนอแนะ:</strong> {r.recommendations}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-4">ยังไม่มีบันทึกการนิเทศงาน</p>
              )}
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
