export const APP_CONFIG = {
  name: 'SISNT',
  nameTh: 'ระบบสารสนเทศนิเทศนักศึกษาและสหกิจศึกษา (FIET RMUTSV)',
  nameEn: 'Student Internship Supervision & CWIE Tracking System',
  facultyTh: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี',
  universityTh: 'มหาวิทยาลัยเทคโนโลยีราชมงคลศรีวิชัย (มทร.ศรีวิชัย)',
  unitTh: 'หน่วยฝึกประสบการณ์และสหกิจศึกษา',
  version: '2.0.0',
};

export const PROGRAM_TRACKS = {
  TEACHER_PRACTICUM: {
    code: 'TEACHER_PRACTICUM',
    labelTh: 'ฝึกประสบการณ์วิชาชีพครู (ค.อ.บ.)',
    shortTh: 'วิชาชีพครู',
    desc: 'ฝึกประสบการณ์วิชาชีพครู 1-3 และปฏิบัติการสอนในสถานศึกษา ตามมาตรฐานคุรุสภา',
    color: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  INTERNSHIP: {
    code: 'INTERNSHIP',
    labelTh: 'ฝึกงานทางวิศวกรรมและเทคโนโลยี',
    shortTh: 'ฝึกงาน',
    desc: 'ฝึกปฏิบัติงานภาคฤดูร้อน/ภาคการศึกษา ในสถานประกอบการด้านวิศวกรรมและเทคโนโลยี',
    color: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  COOP: {
    code: 'COOP',
    labelTh: 'สหกิจศึกษาและการศึกษาเชิงบูรณาการกับการทำงาน (CWIE)',
    shortTh: 'สหกิจศึกษา (CWIE)',
    desc: 'ปฏิบัติงานเสมือนพนักงานเต็มเวลา 1 ภาคการศึกษา พร้อมโครงงานสหกิจศึกษา',
    color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
  },
} as const;

export const FIET_DEPARTMENTS = [
  'สาขาวิชาวิศวกรรมอุตสาหการ',
  'สาขาวิชาวิศวกรรมไฟฟ้า',
  'สาขาวิชาวิศวกรรมเมคคาทรอนิกส์',
  'สาขาวิชาระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
  'สาขาวิชาเทคโนโลยีสื่อสารมวลชน',
  'สาขาวิชาเทคโนโลยีปิโตรเลียม',
  'สาขาวิชาครุศาสตร์อุตสาหกรรม (วิชาชีพครู)',
];

export const PRACTICUM_COURSES: Record<string, string[]> = {
  TEACHER_PRACTICUM: [
    'ฝึกประสบการณ์วิชาชีพครู 1 (ชั้นปีที่ 1)',
    'ฝึกประสบการณ์วิชาชีพครู 2 (ชั้นปีที่ 2)',
    'ฝึกประสบการณ์วิชาชีพครู 3 (ชั้นปีที่ 3)',
    'ปฏิบัติการสอนในสถานศึกษา 1 (ชั้นปีที่ 4)',
    'ปฏิบัติการสอนในสถานศึกษา 2 (ชั้นปีที่ 5)',
  ],
  INTERNSHIP: [
    'ฝึกงานทางวิศวกรรมและเทคโนโลยี',
    'ฝึกงานทางเทคโนโลยีสื่อสารมวลชน',
    'ฝึกงานทางเทคโนโลยีปิโตรเลียม',
  ],
  COOP: [
    'สหกิจศึกษาและการศึกษาเชิงบูรณาการกับการทำงาน (CWIE)',
    'เตรียมสหกิจศึกษา / WIL',
  ],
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
  CO_S01: 'CO-S01 ขอเข้าร่วมโครงการสหกิจศึกษา',
  CO_S02: 'CO-S02 ขอความอนุเคราะห์สมัครงานสหกิจศึกษา',
  CO_S03: 'CO-S03 ใบสมัครงานสหกิจศึกษา',
  CO_S04: 'CO-S04 ขออนุญาตผู้ปกครองเพื่อฝึกสหกิจศึกษา',
  CO_W01: 'CO-W01 แบบตอบรับนักศึกษาสหกิจศึกษา',
  CO_W02: 'CO-W02 แบบแจ้งรายละเอียดงาน / แผนปฏิบัติงาน (CO-W02-2)',
  CO_W03: 'CO-W03 แบบแจ้งโครงร่างรายงานการปฏิบัติงาน',
  CO_W04: 'CO-W04 แบบประเมินผลนักศึกษาสหกิจศึกษา',
  CO_W05: 'CO-W05 แบบประเมินรายงานสหกิจศึกษา',
  CO_A01: 'CO-A01 ขอเบิกค่าเดินทางนิเทศสหกิจ',
  CO_A02: 'CO-A02 แจ้งยืนยันนิเทศสหกิจ ครั้งที่ 1',
  CO_A03: 'CO-A03 แบบบันทึกการนิเทศสหกิจศึกษา ครั้งที่ 1',
  CO_A04: 'CO-A04 แจ้งยืนยันการนิเทศงานนักศึกษาสหกิจศึกษา ครั้งที่ 2',
  TEACHER_INTENT: 'แบบแจ้งความจำนงขอออกปฏิบัติการสอน',
  TEACHER_COMPETENCY: 'แบบประเมินสมรรถนะวิชาชีพครู (ปฏิบัติงาน/ปฏิบัติตน)',
  APPLICATION_FORM: 'แบบฟอร์มคำร้องฝึกงาน / ปฏิบัติการสอน',
  RESUME: 'เรซูเม่ / ประวัติส่วนตัว (Resume)',
  TRANSCRIPT: 'ใบแสดงผลการเรียน (Transcript)',
  ACCEPTANCE_LETTER: 'หนังสือตอบรับจากสถานประกอบการ / สถานศึกษา',
  PARENT_CONSENT: 'หนังสือยินยอมจากผู้ปกครอง',
  REPORT: 'รายงานความก้าวหน้า / รายงานการปฏิบัติงาน',
  EVALUATION: 'แบบประเมินผลการฝึกประสบการณ์',
  OTHER: 'เอกสารประกอบอื่นๆ',
};

export const FIET_FORMS_CATALOG = [
  {
    category: 'สหกิจศึกษา: สำหรับนักศึกษา (CO-S)',
    track: 'COOP',
    items: [
      { code: 'CO-S01', title: 'แบบขอเข้าร่วมโครงการสหกิจศึกษา', owner: 'นักศึกษา', stage: 'ก่อนออกสหกิจ' },
      { code: 'CO-S02', title: 'แบบขอความอนุเคราะห์สมัครงานสหกิจศึกษา', owner: 'นักศึกษา / คณะ', stage: 'ยื่นสมัคร' },
      { code: 'CO-S03', title: 'ใบสมัครงานสหกิจศึกษา', owner: 'นักศึกษา', stage: 'ยื่นสมัคร' },
      { code: 'CO-S04', title: 'แบบขออนุญาตผู้ปกครองเพื่อฝึกสหกิจศึกษา', owner: 'นักศึกษา / ผู้ปกครอง', stage: 'ก่อนออกสหกิจ' },
      { code: 'LOGBOOK', title: 'สมุดบันทึกการปฏิบัติงานสหกิจศึกษา (บันทึกในระบบออนไลน์)', owner: 'นักศึกษา', stage: 'ระหว่างปฏิบัติงาน' },
    ],
  },
  {
    category: 'สหกิจศึกษา: สำหรับสถานประกอบการ (CO-W)',
    track: 'COOP',
    items: [
      { code: 'CO-W01', title: 'แบบตอบรับนักศึกษาสหกิจศึกษา', owner: 'สถานประกอบการ', stage: 'ตอบรับนักศึกษา' },
      { code: 'CO-W02 / CO-W02-2', title: 'แบบแจ้งรายละเอียดงานและแผนการปฏิบัติงาน', owner: 'สถานประกอบการ / พี่เลี้ยง', stage: 'สัปดาห์แรก' },
      { code: 'CO-W03', title: 'แบบแจ้งโครงร่างรายงานการปฏิบัติงาน', owner: 'สถานประกอบการ / นักศึกษา', stage: 'ระหว่างปฏิบัติงาน' },
      { code: 'CO-W04', title: 'แบบประเมินผลนักศึกษาสหกิจศึกษา (ประเมินออนไลน์ได้ในระบบ)', owner: 'สถานประกอบการ', stage: 'สิ้นสุดการฝึก' },
      { code: 'CO-W05', title: 'แบบประเมินรายงานสหกิจศึกษา', owner: 'อาจารย์นิเทศ / สถานประกอบการ', stage: 'สิ้นสุดการฝึก' },
    ],
  },
  {
    category: 'สหกิจศึกษา: สำหรับอาจารย์นิเทศก์ (CO-A)',
    track: 'COOP',
    items: [
      { code: 'CO-A01', title: 'แบบขอเบิกค่าเดินทางนิเทศสหกิจ', owner: 'อาจารย์นิเทศ', stage: 'ก่อนนิเทศ' },
      { code: 'CO-A02', title: 'แบบแจ้งยืนยันนิเทศสหกิจ ครั้งที่ 1', owner: 'อาจารย์นิเทศ', stage: 'นิเทศครั้งที่ 1' },
      { code: 'CO-A03', title: 'แบบบันทึกการนิเทศสหกิจศึกษา ครั้งที่ 1', owner: 'อาจารย์นิเทศ', stage: 'นิเทศครั้งที่ 1' },
      { code: 'CO-A04', title: 'แบบแจ้งยืนยันการนิเทศงานนักศึกษาสหกิจศึกษา ครั้งที่ 2', owner: 'อาจารย์นิเทศ', stage: 'นิเทศครั้งที่ 2' },
    ],
  },
  {
    category: 'ฝึกประสบการณ์วิชาชีพครู (ค.อ.บ. ตามมาตรฐานคุรุสภา)',
    track: 'TEACHER_PRACTICUM',
    items: [
      { code: 'TEACHER-01', title: 'แบบแจ้งความจำนงขอออกปฏิบัติการสอน (วิชาชีพครู 1 / ปฏิบัติการสอน)', owner: 'นักศึกษา ค.อ.บ.', stage: 'ก่อนออกฝึกสอน' },
      { code: 'TEACHER-02', title: 'แบบฟอร์มบันทึกการฝึกปฏิบัติการสอน (บันทึกออนไลน์ในสมุดบันทึก)', owner: 'นักศึกษา ค.อ.บ.', stage: 'ระหว่างฝึกสอน' },
      { code: 'TEACHER-LEAVE', title: 'ใบลาป่วย / ลากิจ ระหว่างฝึกประสบการณ์วิชาชีพครู', owner: 'นักศึกษา ค.อ.บ.', stage: 'ระหว่างฝึกสอน' },
      { code: 'TEACHER-EVAL', title: 'แบบประเมินสมรรถนะทางวิชาชีพครู (ด้านการปฏิบัติงาน และด้านการปฏิบัติตน)', owner: 'ครูพี่เลี้ยง / อาจารย์นิเทศ', stage: 'ประเมินผล' },
    ],
  },
];

export const FIET_REFERENCE_URLS = [
  {
    title: 'ศูนย์ฝึกประสบการณ์วิชาชีพครู (ค.อ.บ.) FIET RMUTSV',
    url: 'https://fiet.rmutsv.ac.th/ruts/%e0%b8%9d%e0%b8%b6%e0%b8%81%e0%b8%9b%e0%b8%a3%e0%b8%b0%e0%b8%aa%e0%b8%9a%e0%b8%81%e0%b8%b2%e0%b8%a3%e0%b8%93%e0%b9%8c%e0%b8%a7%e0%b8%b4%e0%b8%8a%e0%b8%b2%e0%b8%8a%e0%b8%b5%e0%b8%9e%e0%b8%84%e0%b8%a3/',
  },
  {
    title: 'ศูนย์สหกิจศึกษาและฝึกงาน (CWIE / WIL) FIET RMUTSV',
    url: 'https://fiet.rmutsv.ac.th/ruts/internship/',
  },
  {
    title: 'หน่วยฝึกประสบการณ์และสหกิจศึกษา (ประกาศและระเบียบ) FIET RMUTSV',
    url: 'https://fiet.rmutsv.ac.th/ruts/internship-and-cooperative-education/',
  },
];

export const SUPERVISION_TYPES: Record<string, string> = {
  ON_SITE: 'นิเทศ ณ สถานประกอบการ / สถานศึกษา (On-site)',
  ONLINE: 'นิเทศออนไลน์ (Online Meeting)',
  HYBRID: 'นิเทศแบบผสมผสาน (Hybrid)',
};
