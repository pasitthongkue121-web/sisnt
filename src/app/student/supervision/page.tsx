import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { EmptyState } from '@/components/common/EmptyState';
import { formatThaiDate, formatThaiDateTime } from '@/lib/utils';
import { SUPERVISION_TYPES } from '@/lib/constants';
import { Calendar, UserCheck, CheckCircle2, MessageSquare, Award, Clock } from 'lucide-react';

export default async function StudentSupervisionPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'STUDENT') {
    redirect('/login');
  }

  const student = await prisma.student.findUnique({
    where: { userId: user.userId },
    include: {
      assignments: {
        include: {
          supervisor: true,
          company: true,
          schedules: {
            orderBy: { scheduledAt: 'desc' },
          },
          records: {
            orderBy: { actualDate: 'desc' },
          },
          evaluations: true,
        },
      },
    },
  });

  const assignment = student?.assignments[0];
  const schedules = assignment?.schedules || [];
  const records = assignment?.records || [];
  const evaluations = assignment?.evaluations || [];

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#102746]">
            ผลการนิเทศและการประเมินสมรรถนะ
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            ติดตามกำหนดการนิเทศ ข้อเสนอแนะจากอาจารย์นิเทศ และผลการประเมินจากสถานประกอบการ
          </p>
        </div>

        {!assignment ? (
          <EmptyState
            title="ยังไม่มีข้อมูลการนิเทศงาน"
            description="ข้อมูลการนิเทศจะปรากฏเมื่อคำร้องขอฝึกงานได้รับการอนุมัติและแต่งตั้งอาจารย์นิเทศแล้ว"
          />
        ) : (
          <div className="space-y-6">
            {/* Supervisor & Company Card */}
            <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#EAF2FC] flex items-center justify-center text-[#163B70] font-bold text-lg">
                  {assignment.supervisor.firstName.charAt(0)}
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-400">อาจารย์นิเทศประจำตัว</span>
                  <h3 className="text-base font-bold text-[#102746]">
                    {assignment.supervisor.prefix} {assignment.supervisor.firstName} {assignment.supervisor.lastName}
                  </h3>
                  <p className="text-xs text-slate-500">{assignment.supervisor.academicPosition} • โทร. {assignment.supervisor.phone || '-'}</p>
                </div>
              </div>

              <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                <span className="text-xs font-semibold text-slate-400">สถานประกอบการ</span>
                <p className="text-sm font-bold text-slate-800">{assignment.company.companyName}</p>
                <p className="text-xs text-slate-500">ปีการศึกษา {assignment.academicYear}/{assignment.semester}</p>
              </div>
            </div>

            {/* Upcoming / Past Schedules */}
            <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#102746] flex items-center">
                <Calendar className="w-4 h-4 mr-2 text-[#163B70]" />
                กำหนดการนัดหมายการนิเทศ
              </h3>

              {schedules.length === 0 ? (
                <p className="text-xs text-slate-400 italic p-4 bg-slate-50 rounded-xl text-center">
                  ยังไม่มีการนัดหมายกำหนดการนิเทศในขณะนี้
                </p>
              ) : (
                <div className="space-y-3">
                  {schedules.map((sch) => (
                    <div
                      key={sch.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-800 text-sm">
                            {formatThaiDateTime(sch.scheduledAt)}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-[#163B70]">
                            {SUPERVISION_TYPES[sch.supervisionType] || sch.supervisionType}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-1">
                          สถานที่ / ลิงก์: <strong>{sch.locationOrLink || 'ตามที่นัดหมาย'}</strong>
                        </p>
                        {sch.description && (
                          <p className="text-slate-500 mt-0.5">วัตถุประสงค์: {sch.description}</p>
                        )}
                      </div>

                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold self-start sm:self-center ${
                          sch.status === 'COMPLETED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-violet-100 text-violet-800'
                        }`}
                      >
                        {sch.status === 'COMPLETED' ? 'นิเทศเรียบร้อยแล้ว' : 'นัดหมายแล้ว'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Supervision Records & Feedback */}
            <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[#102746] flex items-center">
                <MessageSquare className="w-4 h-4 mr-2 text-[#163B70]" />
                บันทึกผลการนิเทศและข้อเสนอแนะจากอาจารย์นิเทศ
              </h3>

              {records.length === 0 ? (
                <p className="text-xs text-slate-400 italic p-4 bg-slate-50 rounded-xl text-center">
                  ยังไม่มีการบันทึกผลการนิเทศ
                </p>
              ) : (
                <div className="space-y-4">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="p-5 rounded-xl border border-[#DCE3ED] bg-slate-50/50 space-y-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="font-bold text-[#102746]">
                          วันที่มีการนิเทศ: {formatThaiDate(rec.actualDate)}
                        </span>
                        <span className="text-xs text-slate-400">สถานะ: บันทึกสมบูรณ์</span>
                      </div>

                      <div>
                        <h5 className="font-bold text-slate-700 text-xs">ผลการติดตามความก้าวหน้า:</h5>
                        <p className="text-slate-600 mt-0.5 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                          {rec.progressEvaluation}
                        </p>
                      </div>

                      {rec.issuesFound && (
                        <div>
                          <h5 className="font-bold text-amber-800 text-xs">ปัญหาหรืออุปสรรคที่พบ:</h5>
                          <p className="text-slate-600 mt-0.5 leading-relaxed bg-white p-3 rounded-lg border border-slate-200">
                            {rec.issuesFound}
                          </p>
                        </div>
                      )}

                      {rec.recommendations && (
                        <div>
                          <h5 className="font-bold text-[#163B70] text-xs">ข้อเสนอแนะเพื่อการพัฒนา:</h5>
                          <p className="text-slate-600 mt-0.5 leading-relaxed bg-blue-50/60 p-3 rounded-lg border border-blue-100">
                            {rec.recommendations}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Company Evaluation Summary if available */}
            {evaluations.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#DCE3ED] p-6 shadow-xs space-y-4">
                <h3 className="text-sm font-bold text-[#102746] flex items-center">
                  <Award className="w-4 h-4 mr-2 text-[#163B70]" />
                  ผลการประเมินจากสถานประกอบการ
                </h3>
                {evaluations.map((ev) => (
                  <div key={ev.id} className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 text-xs space-y-2">
                    <div className="flex items-center justify-between font-bold text-emerald-950">
                      <span>ผู้ประเมิน: {ev.evaluatorName} ({ev.evaluatorPosition || 'พี่เลี้ยง'})</span>
                      <span className="text-sm bg-emerald-200 px-3 py-1 rounded-full">
                        คะแนนรวม: {ev.totalScore}/80 คะแนน
                      </span>
                    </div>
                    {ev.feedback && (
                      <p className="text-slate-700 pt-2 border-t border-emerald-100">
                        <strong>ความเห็นของสถานประกอบการ:</strong> {ev.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
