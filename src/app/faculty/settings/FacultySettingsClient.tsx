'use client';

import React, { useState } from 'react';
import {
  Settings,
  Calendar,
  Building2,
  FileCheck,
  Save,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';

export function FacultySettingsClient() {
  const [academicYear, setAcademicYear] = useState('2567');
  const [semester, setSemester] = useState('1');
  const [facultyName, setFacultyName] = useState('คณะวิทยาศาสตร์และเทคโนโลยี');
  const [minTrainingDays, setMinTrainingDays] = useState('60');
  const [requireEvaluation, setRequireEvaluation] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
          การตั้งค่าระบบและการศึกษา (Academic Settings)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          กำหนดปีการศึกษา ภาคเรียน นโยบายเอกสาร และข้อกำหนดการฝึกงานของคณะ
        </p>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center space-x-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>บันทึกการตั้งค่าเรียบร้อยแล้ว</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Academic Period Settings */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#102746] uppercase tracking-wider flex items-center pb-2 border-b border-slate-100">
            <Calendar className="w-4 h-4 mr-2 text-[#163B70]" />
            ปีการศึกษาและภาคเรียนปัจจุบัน
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ปีการศึกษา (พ.ศ.)
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ภาคเรียน
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] bg-white focus:ring-2 focus:ring-[#163B70]"
              >
                <option value="1">ภาคเรียนที่ 1</option>
                <option value="2">ภาคเรียนที่ 2</option>
                <option value="3">ภาคฤดูร้อน (Summer)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Organization Information */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#DCE3ED] shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-[#102746] uppercase tracking-wider flex items-center pb-2 border-b border-slate-100">
            <Building2 className="w-4 h-4 mr-2 text-[#163B70]" />
            ข้อมูลคณะและหน่วยงาน
          </h3>

          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                ชื่อคณะ
              </label>
              <input
                type="text"
                value={facultyName}
                onChange={(e) => setFacultyName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  จำนวนวันฝึกงานขั้นต่ำ (วันทำการ)
                </label>
                <input
                  type="number"
                  value={minTrainingDays}
                  onChange={(e) => setMinTrainingDays(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ข้อกำหนดผลการประเมิน
                </label>
                <div className="pt-2 flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="requireEval"
                    checked={requireEvaluation}
                    onChange={(e) => setRequireEvaluation(e.target.checked)}
                    className="w-4 h-4 rounded text-[#163B70]"
                  />
                  <label htmlFor="requireEval" className="text-xs text-slate-700">
                    ต้องมีผลการประเมินจากสถานประกอบการก่อนปิดกระบวนการ (Completed)
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center"
          >
            <Save className="w-4 h-4 mr-1.5" />
            บันทึกการตั้งค่า
          </button>
        </div>
      </form>
    </div>
  );
}
