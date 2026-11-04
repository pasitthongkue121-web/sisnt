'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_LABELS } from '@/lib/constants';
import { formatThaiDate } from '@/lib/utils';
import {
  Users,
  Search,
  UserPlus,
  Shield,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Lock,
  UserX,
  UserCheck,
} from 'lucide-react';

interface FacultyUsersClientProps {
  initialUsers: any[];
  companies: any[];
  currentUserId: string;
}

export function FacultyUsersClient({
  initialUsers,
  companies,
  currentUserId,
}: FacultyUsersClientProps) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('Password123!');

  // Form states for Create User
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState('STUDENT');
  const [formPhone, setFormPhone] = useState('');
  const [formStudentCode, setFormStudentCode] = useState('');
  const [formDept, setFormDept] = useState('สาขาวิชาวิทยาการคอมพิวเตอร์');
  const [formCompanyId, setFormCompanyId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          role: formRole,
          phone: formPhone,
          studentCode: formStudentCode,
          departmentName: formDept,
          companyId: formCompanyId,
          password: 'Password123!',
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'เกิดข้อผิดพลาดในการสร้างบัญชี');
      }

      setMessage('สร้างบัญชีผู้ใช้ใหม่สำเร็จ (รหัสผ่านเริ่มต้น: Password123!)');
      setShowCreateModal(false);
      setFormName('');
      setFormEmail('');
      setFormPhone('');
      setFormStudentCode('');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (user: any) => {
    const nextStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    if (!confirm(`คุณต้องการเปลี่ยนสถานะบัญชีของ ${user.name} เป็น ${nextStatus} หรือไม่?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u))
      );
      setMessage(`อัปเดตสถานะบัญชีของ ${user.name} เป็น ${nextStatus} สำเร็จ`);
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาด');
    }
  };

  const handleResetPassword = async (userId: string) => {
    if (!newPassword || newPassword.length < 8) {
      alert('รหัสผ่านต้องมีความยาวอย่างน้อย 8 ตัวอักษร');
      return;
    }

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetPassword: newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      alert('รีเซ็ตรหัสผ่านสำเร็จเรียบร้อยแล้ว');
      setShowResetModal(null);
      setNewPassword('Password123!');
    } catch (err: any) {
      alert(err.message || 'เกิดข้อผิดพลาด');
    }
  };

  const filtered = users.filter((u) => {
    if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
    if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      const matchName = u.name.toLowerCase().includes(q);
      const matchEmail = u.email.toLowerCase().includes(q);
      const matchCode = u.studentProfile?.studentCode?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchCode) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            จัดการบัญชีผู้ใช้งาน (User Management)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ควบคุมสิทธิ์การเข้าใช้งาน ระงับ/เปิดใช้งานบัญชี และรีเซ็ตรหัสผ่าน
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2 bg-[#163B70] hover:bg-[#102746] text-white text-xs sm:text-sm font-bold rounded-xl shadow-xs transition-all flex items-center self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4 mr-1.5" />
          สร้างบัญชีผู้ใช้ใหม่
        </button>
      </div>

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center space-x-2 text-xs text-emerald-800">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Filter / Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#DCE3ED] shadow-xs flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ค้นหาชื่อ, อีเมล หรือรหัสนักศึกษา..."
            className="w-full pl-10 pr-4 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          >
            <option value="ALL">ทุกบทบาท (Roles)</option>
            <option value="STUDENT">นักศึกษา</option>
            <option value="SUPERVISOR">อาจารย์นิเทศ</option>
            <option value="COMPANY">สถานประกอบการ</option>
            <option value="FACULTY">คณะ</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-[#DCE3ED] rounded-xl text-xs sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#163B70]"
          >
            <option value="ALL">ทุกสถานะ</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">ชื่อ-นามสกุล / อีเมล</th>
                <th className="px-5 py-3">บทบาท</th>
                <th className="px-5 py-3">สังกัด / รายละเอียด</th>
                <th className="px-5 py-3">สถานะ</th>
                <th className="px-5 py-3 text-right">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => {
                const isSelf = u.id === currentUserId;
                const roleBadgeColor =
                  u.role === 'FACULTY'
                    ? 'bg-purple-100 text-purple-800'
                    : u.role === 'SUPERVISOR'
                    ? 'bg-amber-100 text-amber-800'
                    : u.role === 'COMPANY'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-emerald-100 text-emerald-800';

                return (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-800">{u.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${roleBadgeColor}`}>
                        {ROLE_LABELS[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {u.studentProfile && (
                        <span>รหัส: {u.studentProfile.studentCode} ({u.studentProfile.departmentName})</span>
                      )}
                      {u.supervisorProfile && (
                        <span>{u.supervisorProfile.academicPosition} • {u.supervisorProfile.departmentName}</span>
                      )}
                      {u.companyUsers?.[0]?.company && (
                        <span>{u.companyUsers[0].company.companyName}</span>
                      )}
                      {u.role === 'FACULTY' && <span>คณะวิทยาศาสตร์และเทคโนโลยี</span>}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          u.status === 'ACTIVE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => setShowResetModal(u.id)}
                        className="px-2.5 py-1 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold"
                        title="รีเซ็ตรหัสผ่าน"
                      >
                        รีเซ็ตรหัส
                      </button>

                      {!isSelf && (
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                            u.status === 'ACTIVE'
                              ? 'text-rose-700 bg-rose-50 hover:bg-rose-100'
                              : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                          }`}
                        >
                          {u.status === 'ACTIVE' ? 'ระงับบัญชี' : 'เปิดใช้งาน'}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create User */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-[#102746]">
                เพิ่มบัญชีผู้ใช้ใหม่
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  บทบาท (Role) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                >
                  <option value="STUDENT">นักศึกษา (STUDENT)</option>
                  <option value="SUPERVISOR">อาจารย์นิเทศ (SUPERVISOR)</option>
                  <option value="COMPANY">สถานประกอบการ (COMPANY)</option>
                  <option value="FACULTY">เจ้าหน้าที่คณะ (FACULTY)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ชื่อ-นามสกุล <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="เช่น สมชาย ใจดี"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  อีเมลสำหรับเข้าสู่ระบบ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="user@sisnt.ac.th"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              {formRole === 'STUDENT' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    รหัสนักศึกษา <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formStudentCode}
                    onChange={(e) => setFormStudentCode(e.target.value)}
                    placeholder="เช่น 640112345"
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                  />
                </div>
              )}

              {formRole === 'COMPANY' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    สังกัดสถานประกอบการ <span className="text-rose-500">*</span>
                  </label>
                  <select
                    required
                    value={formCompanyId}
                    onChange={(e) => setFormCompanyId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                  >
                    <option value="">-- เลือกสถานประกอบการ --</option>
                    {companies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-semibold text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="08X-XXX-XXXX"
                  className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] focus:ring-2 focus:ring-[#163B70]"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl text-amber-900 text-[11px] border border-amber-200">
                รหัสผ่านเริ่มต้นสำหรับบัญชีใหม่คือ: <strong>Password123!</strong> (ผู้ใช้สามารถเปลี่ยนได้ในภายหลัง)
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border rounded-xl text-slate-600 hover:bg-slate-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-[#163B70] text-white rounded-xl font-bold hover:bg-[#102746] disabled:opacity-50"
                >
                  {loading ? 'กำลังบันทึก...' : 'บันทึกบัญชี'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reset Password */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <h3 className="font-extrabold text-sm text-[#102746]">
              ตั้งรหัสผ่านใหม่ให้ผู้ใช้
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                กำหนดรหัสผ่านใหม่
              </label>
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DCE3ED] text-xs focus:ring-2 focus:ring-[#163B70]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowResetModal(null)}
                className="px-3 py-1.5 border rounded-lg text-xs"
              >
                ยกเลิก
              </button>
              <button
                onClick={() => handleResetPassword(showResetModal)}
                className="px-4 py-1.5 bg-[#163B70] text-white rounded-lg text-xs font-bold hover:bg-[#102746]"
              >
                ยืนยันการตั้งรหัสใหม่
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
