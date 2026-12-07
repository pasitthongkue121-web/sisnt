'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatThaiDate } from '@/lib/utils';
import {
  Star,
  Award,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  UserCheck,
  Send,
} from 'lucide-react';

interface EvaluationManagerProps {
  assignments: any[];
  evaluations: any[];
}

export function EvaluationManager({
  assignments,
  evaluations,
}: EvaluationManagerProps) {
  const router = useRouter();
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [evaluationType, setEvaluationType] = useState<'COMPANY_COOP' | 'TEACHER_COMPETENCY'>('COMPANY_COOP');
  const [evaluatorName, setEvaluatorName] = useState('');
  const [evaluatorPosition, setEvaluatorPosition] = useState('ผู้ควบคุมการฝึกงาน');
  const [qScore, setQScore] = useState(18);
  const [dScore, setDScore] = useState(19);
  const [tScore, setTScore] = useState(18);
  const [iScore, setIScore] = useState(17);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);

  const totalScore = Number(qScore) + Number(dScore) + Number(tScore) + Number(iScore);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!selectedAssignmentId) {
      setError('กรุณาเลือกนักศึกษาที่ต้องการประเมิน');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/evaluations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assignmentId: selectedAssignmentId,
          evaluationType,
          evaluatorName,
          evaluatorPosition,
          scoreWorkQuality: qScore,
          scoreDiscipline: dScore,
          scoreTeamwork: tScore,
          scoreInitiative: iScore,
          feedback,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกการประเมิน');
      }

      setMessage('บันทึกผลการประเมินเรียบร้อยแล้ว');
      setShowModal(false);
      setFeedback('');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            ประเมินผลการฝึกงานของนักศึกษา (Intern Evaluations)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            บันทึกคะแนนและประเมินทักษะการปฏิบัติงาน วินัย การทำงานเป็นทีม และความคิดริเริ่ม
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-[#F5C542] hover:bg-[#E4B42F] text-[#102746] text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 mr-1.5" />
          ทำแบบประเมินใหม่
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center space-x-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#102746]">
                แบบประเมินการฝึกงาน
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  เลือกนักศึกษา <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={selectedAssignmentId}
                  onChange={(e) => setSelectedAssignmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:ring-2 focus:ring-[#163B70]"
                >
                  <option value="">-- กรุณาเลือกนักศึกษา --</option>
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.student.studentCode} - {a.student.firstName} {a.student.lastName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ชื่อ-นามสกุล ผู้ประเมิน <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={evaluatorName}
                    onChange={(e) => setEvaluatorName(e.target.value)}
                    placeholder="เช่น คุณวิมลรัตน์"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:ring-2 focus:ring-[#163B70]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ตำแหน่งผู้ประเมิน
                  </label>
                  <input
                    type="text"
                    value={evaluatorPosition}
                    onChange={(e) => setEvaluatorPosition(e.target.value)}
                    placeholder="เช่น ผู้จัดการแผนก / พี่เลี้ยง"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:ring-2 focus:ring-[#163B70]"
                  />
                </div>
              </div>

              {/* Score Sliders / Inputs */}
              <div className="p-4 bg-slate-50 rounded-xl space-y-3 border border-slate-100">
                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                  <span>เกณฑ์การให้คะแนน (เต็มด้านละ 20 คะแนน)</span>
                  <span className="text-emerald-700 font-extrabold text-sm">
                    รวม: {totalScore} / 80 คะแนน
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="pb-2 mb-2 border-b border-slate-200">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">รูปแบบแบบประเมิน (FIET RMUTSV)</label>
                    <select
                      value={evaluationType}
                      onChange={(e) => setEvaluationType(e.target.value as 'COMPANY_COOP' | 'TEACHER_COMPETENCY')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[#DCE3ED] bg-white text-xs font-semibold text-[#102746]"
                    >
                      <option value="COMPANY_COOP">แบบประเมินผลนักศึกษาสหกิจศึกษา / ฝึกงาน (CO-W04)</option>
                      <option value="TEACHER_COMPETENCY">แบบประเมินสมรรถนะวิชาชีพครู (ปฏิบัติงาน / ปฏิบัติตน - คุรุสภา)</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      {evaluationType === 'TEACHER_COMPETENCY'
                        ? '1. ด้านการปฏิบัติงานและการจัดการเรียนรู้:'
                        : '1. คุณภาพและความถูกต้องของงาน (CO-W04):'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={qScore}
                      onChange={(e) => setQScore(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-center font-bold border rounded-lg"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      {evaluationType === 'TEACHER_COMPETENCY'
                        ? '2. ด้านการปฏิบัติตน จรรยาบรรณและวินัยครู:'
                        : '2. ความมีวินัยและความตรงต่อเวลา:'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={dScore}
                      onChange={(e) => setDScore(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-center font-bold border rounded-lg"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      {evaluationType === 'TEACHER_COMPETENCY'
                        ? '3. ความร่วมมือกับสถานศึกษาและชุมชน:'
                        : '3. มนุษยสัมพันธ์และการทำงานร่วมกับผู้อื่น:'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={tScore}
                      onChange={(e) => setTScore(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-center font-bold border rounded-lg"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">
                      {evaluationType === 'TEACHER_COMPETENCY'
                        ? '4. การพัฒนาตนเองและนวัตกรรมการสอน:'
                        : '4. ความคิดริเริ่มและการแก้ปัญหา:'}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={iScore}
                      onChange={(e) => setIScore(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-center font-bold border rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ความคิดเห็น ข้อเสนอแนะ หรือจุดเด่นของนักศึกษา
                </label>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="ระบุข้อเสนอแนะเพื่อให้นักศึกษาและอาจารย์นำไปพัฒนาต่อ..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-xl text-xs text-slate-600 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#163B70] text-white rounded-xl text-xs font-bold hover:bg-[#102746] flex items-center disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 mr-1" />
                  {loading ? 'กำลังบันทึก...' : 'ส่งผลการประเมิน'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-sm text-[#102746]">
            ประวัติการประเมินที่ส่งแล้ว ({evaluations.length})
          </h3>
        </div>

        {evaluations.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            ยังไม่มีการประเมินนักศึกษา คลิกปุ่ม &quot;ทำแบบประเมินใหม่&quot; เพื่อเริ่มต้น
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {evaluations.map((ev) => (
              <div key={ev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-[#102746]">
                      {ev.student.firstName} {ev.student.lastName} ({ev.student.studentCode})
                    </span>
                    <span className="text-xs text-slate-400">• {formatThaiDate(ev.evaluationDate)}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    ผู้ประเมิน: {ev.evaluatorName} ({ev.evaluatorPosition || 'พี่เลี้ยง'})
                  </div>
                  {ev.feedback && (
                    <div className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <strong>ความคิดเห็น:</strong> {ev.feedback}
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="inline-flex items-center px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full font-bold text-xs">
                    <Star className="w-3.5 h-3.5 text-amber-500 mr-1 fill-amber-500" />
                    คะแนน: {ev.totalScore} / 80
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
