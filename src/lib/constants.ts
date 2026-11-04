export const APP_CONFIG = {
  name: 'SISNT',
  nameTh: 'ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ',
  nameEn: 'Student Internship Supervision & Tracking System',
  version: '1.0.0',
};

export const ROLES = {
  STUDENT: 'STUDENT',
  SUPERVISOR: 'SUPERVISOR',
  COMPANY: 'COMPANY',
  FACULTY: 'FACULTY',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;

export type RoleType = keyof typeof ROLES;

export const ROLE_LABELS: Record<string, string> = {
  STUDENT: 'นักศึกษา',
  SUPERVISOR: 'อาจารย์นิเทศ',
  COMPANY: 'สถานประกอบการ',
  FACULTY: 'คณะ / เจ้าหน้าที่',
  SUPER_ADMIN: 'ผู้ดูแลระบบสูงสุด',
};

export const APPLICATION_STATUS = {
  DRAFT: {
    code: 'DRAFT',
    labelTh: 'แบบร่าง',
    color: 'bg-slate-100 text-slate-700 border-slate-300',
    badgeVariant: 'secondary',
  },
  SUBMITTED: {
    code: 'SUBMITTED',
    labelTh: 'ส่งคำร้องแล้ว',
    color: 'bg-sky-100 text-sky-800 border-sky-300',
    badgeVariant: 'info',
  },
  UNDER_REVIEW: {
    code: 'UNDER_REVIEW',
    labelTh: 'คณะกำลังตรวจสอบ',
    color: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    badgeVariant: 'info',
  },
  REVISION_REQUIRED: {
    code: 'REVISION_REQUIRED',
    labelTh: 'รอแก้ไขข้อมูล/เอกสาร',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
    badgeVariant: 'warning',
  },
  PENDING_COMPANY: {
    code: 'PENDING_COMPANY',
    labelTh: 'รอสถานประกอบการพิจารณา',
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    badgeVariant: 'primary',
  },
  COMPANY_ACCEPTED: {
    code: 'COMPANY_ACCEPTED',
    labelTh: 'สถานประกอบการตอบรับ',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    badgeVariant: 'success',
  },
  COMPANY_REJECTED: {
    code: 'COMPANY_REJECTED',
    labelTh: 'สถานประกอบการปฏิเสธ',
    color: 'bg-rose-100 text-rose-800 border-rose-300',
    badgeVariant: 'danger',
  },
  APPROVED: {
    code: 'APPROVED',
    labelTh: 'คณะอนุมัติการฝึกงาน',
    color: 'bg-teal-100 text-teal-800 border-teal-300',
    badgeVariant: 'success',
  },
  ASSIGNED: {
    code: 'ASSIGNED',
    labelTh: 'มอบหมายอาจารย์นิเทศแล้ว',
    color: 'bg-cyan-100 text-cyan-800 border-cyan-300',
    badgeVariant: 'info',
  },
  IN_PROGRESS: {
    code: 'IN_PROGRESS',
    labelTh: 'กำลังฝึกประสบการณ์วิชาชีพ',
    color: 'bg-blue-100 text-[#163B70] border-blue-300 font-semibold',
    badgeVariant: 'primary',
  },
  SUPERVISION_SCHEDULED: {
    code: 'SUPERVISION_SCHEDULED',
    labelTh: 'นัดหมายการนิเทศแล้ว',
    color: 'bg-violet-100 text-violet-800 border-violet-300',
    badgeVariant: 'info',
  },
  SUPERVISION_COMPLETED: {
    code: 'SUPERVISION_COMPLETED',
    labelTh: 'ได้รับการนิเทศแล้ว',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    badgeVariant: 'success',
  },
  COMPLETED: {
    code: 'COMPLETED',
    labelTh: 'เสร็จสิ้นกระบวนการฝึกงาน',
    color: 'bg-green-100 text-green-800 border-green-300 font-bold',
    badgeVariant: 'success',
  },
  REJECTED: {
    code: 'REJECTED',
    labelTh: 'ไม่อนุมัติ',
    color: 'bg-red-100 text-red-800 border-red-300',
    badgeVariant: 'danger',
  },
  CANCELLED: {
    code: 'CANCELLED',
    labelTh: 'ยกเลิกคำร้อง',
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    badgeVariant: 'secondary',
  },
} as const;

export const DOCUMENT_TYPES: Record<string, string> = {
  APPLICATION_FORM: 'แบบฟอร์มคำร้องฝึกงาน (คพ.01)',
  RESUME: 'เรซูเม่ / ประวัติส่วนตัว (Resume)',
  TRANSCRIPT: 'ใบแสดงผลการเรียน (Transcript)',
  ACCEPTANCE_LETTER: 'หนังสือตอบรับจากสถานประกอบการ',
  PARENT_CONSENT: 'หนังสือยินยอมจากผู้ปกครอง',
  REPORT: 'รายงานความก้าวหน้า / รายงานสรุปการฝึกงาน',
  EVALUATION: 'แบบประเมินผลการฝึกงาน',
  OTHER: 'เอกสารประกอบอื่นๆ',
};

export const SUPERVISION_TYPES: Record<string, string> = {
  ON_SITE: 'นิเทศ ณ สถานประกอบการ (On-site)',
  ONLINE: 'นิเทศออนไลน์ (Online Meeting)',
  HYBRID: 'นิเทศแบบผสมผสาน (Hybrid)',
};
