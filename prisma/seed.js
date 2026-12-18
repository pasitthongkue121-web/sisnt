const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting SISNT Database Seeding...');

  // Safety guard: never wipe a database that already has users, unless
  // SEED_RESET=true is set on purpose. This runs on every deploy, so without
  // this guard each redeploy would delete all real data.
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0 && process.env.SEED_RESET !== 'true') {
    console.log(`✅ Database already has ${existingUsers} users. Skipping seed (set SEED_RESET=true to wipe and reseed).`);
    return;
  }

  // Clean existing data
  await prisma.documentFile.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.workLog.deleteMany();
  await prisma.companyEvaluation.deleteMany();
  await prisma.supervisionRecord.deleteMany();
  await prisma.supervisionSchedule.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.document.deleteMany();
  await prisma.application.deleteMany();
  await prisma.companyUser.deleteMany();
  await prisma.company.deleteMany();
  await prisma.supervisor.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  // In production set SEED_PASSWORD so the starting accounts don't share a public password.
  const seedPassword = process.env.SEED_PASSWORD || 'Password123!';
  if (process.env.NODE_ENV === 'production' && !process.env.SEED_PASSWORD) {
    console.warn('⚠️  SEED_PASSWORD is not set: starting accounts use the public demo password. Change them after first login.');
  }
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  // 1. Users & Profiles
  // 1.1 FACULTY ADMIN
  const facultyUser = await prisma.user.create({
    data: {
      email: 'faculty@sisnt.ac.th',
      passwordHash,
      name: 'ผศ.ดร. ธีรภัทร บริหารการศึกษา',
      role: 'FACULTY',
      status: 'ACTIVE',
      phone: '02-555-0100',
    },
  });

  // 1.2 SUPERVISORS
  const supUser1 = await prisma.user.create({
    data: {
      email: 'somchai.sup@sisnt.ac.th',
      passwordHash,
      name: 'อ.ดร. สมชาย มุ่งมั่นวิชาการ',
      role: 'SUPERVISOR',
      status: 'ACTIVE',
      phone: '081-111-2222',
      supervisorProfile: {
        create: {
          prefix: 'อ.ดร.',
          firstName: 'สมชาย',
          lastName: 'มุ่งมั่นวิชาการ',
          facultyName: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย',
          departmentName: 'สาขาวิชาระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
          academicPosition: 'อาจารย์นิเทศก์สหกิจศึกษาและ CWIE',
          phone: '081-111-2222',
          email: 'somchai.sup@sisnt.ac.th',
        },
      },
    },
    include: { supervisorProfile: true },
  });

  const supUser2 = await prisma.user.create({
    data: {
      email: 'kannika.sup@sisnt.ac.th',
      passwordHash,
      name: 'ผศ. กรรณิการ์ เทคโนสารสนเทศ',
      role: 'SUPERVISOR',
      status: 'ACTIVE',
      phone: '082-333-4444',
      supervisorProfile: {
        create: {
          prefix: 'ผศ.',
          firstName: 'กรรณิการ์',
          lastName: 'เทคโนสารสนเทศ',
          facultyName: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย',
          departmentName: 'สาขาวิชาครุศาสตร์อุตสาหกรรม (วิชาชีพครู)',
          academicPosition: 'อาจารย์นิเทศก์ฝึกประสบการณ์วิชาชีพครู',
          phone: '082-333-4444',
          email: 'kannika.sup@sisnt.ac.th',
        },
      },
    },
    include: { supervisorProfile: true },
  });

  // 1.3 COMPANIES
  const company1 = await prisma.company.create({
    data: {
      companyName: 'บริษัท อินโนเทค ซอฟต์แวร์ โซลูชั่นส์ จำกัด',
      registrationNumber: '0105556012345',
      address: 'เลขที่ 99/1 อาคารไอทีทาวเวอร์ ชั้น 15 ถนนพหลโยธิน แขวงจตุจักร',
      province: 'กรุงเทพมหานคร',
      district: 'จตุจักร',
      postalCode: '10900',
      contactPerson: 'คุณวิมลรัตน์ พัฒนกิจ',
      phone: '02-888-9999',
      email: 'hr@innotek.co.th',
      website: 'https://innotek-demo.co.th',
      description: 'ผู้นำด้านการพัฒนาซอฟต์แวร์ระดับองค์กร Cloud Solution และ Mobile Applications',
      businessType: 'ซอฟต์แวร์และเทคโนโลยีสารสนเทศ',
    },
  });

  const company2 = await prisma.company.create({
    data: {
      companyName: 'บริษัท ไทยดาต้า คลาวด์ เซอร์วิสเซส จำกัด',
      registrationNumber: '0105557098765',
      address: 'เลขที่ 123 อาคารสาทรซิตี้ ทาวเวอร์ ชั้น 20 ถนนสาทรใต้ แขวงทุ่งมหาเมฆ',
      province: 'กรุงเทพมหานคร',
      district: 'สาทร',
      postalCode: '10120',
      contactPerson: 'คุณอรรถพล ข้อมูลไทย',
      phone: '02-777-6655',
      email: 'internship@thaidata.co.th',
      website: 'https://thaidata-demo.co.th',
      description: 'บริการโครงสร้างพื้นฐานคลาวด์ Big Data Analytics และ Cybersecurity',
      businessType: 'โทรคมนาคมและโครงสร้างพื้นฐานคลาวด์',
      institutionType: 'COMPANY',
    },
  });

  const school1 = await prisma.company.create({
    data: {
      companyName: 'วิทยาลัยเทคนิคหาดใหญ่ (สถานศึกษาเครือข่าย)',
      registrationNumber: 'EDU-9011001',
      address: 'เลขที่ 77 ถนนกาญจนวนิช ตำบลหาดใหญ่ อำเภอหาดใหญ่',
      province: 'สงขลา',
      district: 'หาดใหญ่',
      postalCode: '90110',
      contactPerson: 'อ.กิตติศักดิ์ ครูพี่เลี้ยงวิชาชีพ',
      phone: '074-243-000',
      email: 'practicum@htc.ac.th',
      website: 'https://htc.ac.th',
      description: 'สถานศึกษาเครือข่ายรองรับนักศึกษาฝึกประสบการณ์วิชาชีพครู (ค.อ.บ.) สาขาวิชาช่างอุตสาหกรรมและเทคโนโลยี',
      businessType: 'สถานศึกษา / อาชีวศึกษา',
      institutionType: 'SCHOOL',
    },
  });

  // Company Users
  const companyUser1 = await prisma.user.create({
    data: {
      email: 'hr@innotek.co.th',
      passwordHash,
      name: 'คุณวิมลรัตน์ พัฒนกิจ (HR Innotek)',
      role: 'COMPANY',
      status: 'ACTIVE',
      phone: '02-888-9999',
      companyUsers: {
        create: {
          companyId: company1.id,
          position: 'ผู้จัดการฝ่ายทรัพยากรมนุษย์และการสรรหา',
          isPrimaryContact: true,
        },
      },
    },
  });

  const companyUser2 = await prisma.user.create({
    data: {
      email: 'intern@thaidata.co.th',
      passwordHash,
      name: 'คุณอรรถพล ข้อมูลไทย (Thai Data Cloud)',
      role: 'COMPANY',
      status: 'ACTIVE',
      phone: '02-777-6655',
      companyUsers: {
        create: {
          companyId: company2.id,
          position: 'Talent Acquisition Specialist',
          isPrimaryContact: true,
        },
      },
    },
  });

  // 1.4 STUDENTS
  const studentUser1 = await prisma.user.create({
    data: {
      email: 'std.somsak@sisnt.ac.th',
      passwordHash,
      name: 'นายสมศักดิ์ สุขใจ',
      role: 'STUDENT',
      status: 'ACTIVE',
      phone: '089-123-4567',
      studentProfile: {
        create: {
          studentCode: '64010203001',
          prefix: 'นาย',
          firstName: 'สมศักดิ์',
          lastName: 'สุขใจ',
          facultyName: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย',
          departmentName: 'สาขาวิชาระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
          program: 'อส.บ. ระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
          yearLevel: 4,
          gpa: 3.42,
          phone: '089-123-4567',
          address: '45/1 ม.3 ต.คลองหก อ.คลองหลวง จ.ปทุมธานี 12120',
          emergencyContact: 'นางมารศรี สุขใจ (มารดา) โทร. 081-987-6543',
        },
      },
    },
    include: { studentProfile: true },
  });

  const studentUser2 = await prisma.user.create({
    data: {
      email: 'std.chutima@sisnt.ac.th',
      passwordHash,
      name: 'นางสาวชุติมา ดียิ่ง',
      role: 'STUDENT',
      status: 'ACTIVE',
      phone: '086-234-5678',
      studentProfile: {
        create: {
          studentCode: '64010203002',
          prefix: 'นางสาว',
          firstName: 'ชุติมา',
          lastName: 'ดียิ่ง',
          facultyName: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย',
          departmentName: 'สาขาวิชาระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
          program: 'อส.บ. ระบบโทรคมนาคมและเครือข่าย (ต่อเนื่อง)',
          yearLevel: 4,
          gpa: 3.75,
          phone: '086-234-5678',
          address: '88/9 แขวงบางเขน เขตหลักสี่ กรุงเทพมหานคร 10210',
          emergencyContact: 'นายประเสริฐ ดียิ่ง (บิดา) โทร. 089-876-5432',
        },
      },
    },
    include: { studentProfile: true },
  });

  const studentUser3 = await prisma.user.create({
    data: {
      email: 'std.nattapong@sisnt.ac.th',
      passwordHash,
      name: 'นายณัฐพงษ์ วงศ์สว่าง',
      role: 'STUDENT',
      status: 'ACTIVE',
      phone: '087-345-6789',
      studentProfile: {
        create: {
          studentCode: '64010203003',
          prefix: 'นาย',
          firstName: 'ณัฐพงษ์',
          lastName: 'วงศ์สว่าง',
          facultyName: 'คณะครุศาสตร์อุตสาหกรรมและเทคโนโลยี มทร.ศรีวิชัย',
          departmentName: 'สาขาวิชาครุศาสตร์อุตสาหกรรม (วิชาชีพครู)',
          program: 'ค.อ.บ. วิศวกรรมไฟฟ้า (หลักสูตรปรับปรุง พ.ศ. 2563)',
          yearLevel: 4,
          gpa: 2.88,
          phone: '087-345-6789',
          address: '12/4 ซอยพหลโยธิน 48 เขตบางเขน กรุงเทพมหานคร 10220',
          emergencyContact: 'นางนิตยา วงศ์สว่าง (มารดา) โทร. 084-555-6677',
        },
      },
    },
    include: { studentProfile: true },
  });

  // 2. Applications
  // 2.1 Somsak's Application: APPROVED & ASSIGNED & IN_PROGRESS & SUPERVISION_SCHEDULED
  const app1 = await prisma.application.create({
    data: {
      applicationNumber: 'SISNT-2567-0001',
      studentId: studentUser1.studentProfile.id,
      companyId: company1.id,
      academicYear: '2569',
      semester: '1',
      programTrack: 'COOP',
      practicumCourse: 'สหกิจศึกษาและการจัดการศึกษาเชิงบูรณาการกับการทำงาน (CWIE)',
      departmentOrPosition: 'Full-Stack Web Developer & Network CWIE',
      jobOutline: 'พัฒนาระบบติดตามโครงข่ายและเว็บพอร์ทัลองค์กรด้วย Next.js และ RESTful API (CO-W03)',
      startDate: new Date('2026-06-01T09:00:00Z'),
      endDate: new Date('2026-10-15T18:00:00Z'),
      description: 'ฝึกปฏิบัติงานจริงในทีมพัฒนาเว็บแอปพลิเคชันด้วย Next.js, Node.js และ RESTful APIs',
      status: 'SUPERVISION_SCHEDULED',
      submittedAt: new Date('2026-04-10T10:30:00Z'),
      reviewedBy: facultyUser.name,
      reviewedAt: new Date('2026-04-15T14:00:00Z'),
      decisionReason: 'คุณสมบัติครบถ้วนตามหลักเกณฑ์ของคณะ ผ่านเกณฑ์เกรดเฉลี่ย',
      companyDecisionAt: new Date('2026-04-20T11:00:00Z'),
      companyDecisionReason: 'ผ่านการสัมภาษณ์ทางเทคนิคและการทดสอบพื้นฐานการเขียนโปรแกรม',
    },
  });

  // 2.2 Chutima's Application: PENDING_COMPANY
  const app2 = await prisma.application.create({
    data: {
      applicationNumber: 'SISNT-2567-0002',
      studentId: studentUser2.studentProfile.id,
      companyId: company2.id,
      academicYear: '2569',
      semester: '1',
      programTrack: 'INTERNSHIP',
      practicumCourse: 'ฝึกงานทางเทคโนโลยีสื่อสารมวลชน',
      departmentOrPosition: 'Digital Media & Cloud Production Intern',
      startDate: new Date('2026-06-01T09:00:00Z'),
      endDate: new Date('2026-10-15T18:00:00Z'),
      description: 'ฝึกงานในทีม Cloud Infrastructure และระบบ CI/CD Pipeline',
      status: 'PENDING_COMPANY',
      submittedAt: new Date('2026-05-01T08:00:00Z'),
      reviewedBy: facultyUser.name,
      reviewedAt: new Date('2026-05-03T16:00:00Z'),
      decisionReason: 'เอกสารและคุณสมบัติครบถ้วน ส่งต่อให้สถานประกอบการพิจารณา',
    },
  });

  // 2.3 Nattapong's Application: UNDER_REVIEW
  const app3 = await prisma.application.create({
    data: {
      applicationNumber: 'SISNT-2567-0003',
      studentId: studentUser3.studentProfile.id,
      companyId: school1.id,
      academicYear: '2569',
      semester: '1',
      programTrack: 'TEACHER_PRACTICUM',
      practicumCourse: 'ปฏิบัติการสอนในสถานศึกษา 1 (ชั้นปีที่ 4)',
      departmentOrPosition: 'นักศึกษาฝึกปฏิบัติการสอน แผนกวิชาช่างไฟฟ้ากำลัง',
      startDate: new Date('2026-06-15T09:00:00Z'),
      endDate: new Date('2026-10-30T18:00:00Z'),
      description: 'ฝึกปฏิบัติการสอนรายวิชาพื้นฐานไฟฟ้ากำลัง จัดทำแผนการสอนและประเมินสมรรถนะวิชาชีพครูตามเกณฑ์คุรุสภา',
      status: 'UNDER_REVIEW',
      submittedAt: new Date('2026-05-10T14:20:00Z'),
    },
  });

  // 3. Documents for Applications
  await prisma.document.createMany({
    data: [
      {
        applicationId: app1.id,
        studentId: studentUser1.studentProfile.id,
        documentType: 'APPLICATION_FORM',
        fileName: 'app_form_somsak_2567.pdf',
        originalName: 'แบบคำร้องขอฝึกงาน_สมศักดิ์.pdf',
        storagePath: '/uploads/documents/app_form_somsak_2567.pdf',
        mimeType: 'application/pdf',
        fileSize: 245000,
        version: 1,
        status: 'APPROVED',
        uploadedBy: studentUser1.name,
        uploadedAt: new Date('2026-04-10T10:30:00Z'),
        reviewedBy: facultyUser.name,
        reviewComment: 'แบบฟอร์มลงนามครบถ้วน',
        reviewedAt: new Date('2026-04-15T14:00:00Z'),
      },
      {
        applicationId: app1.id,
        studentId: studentUser1.studentProfile.id,
        documentType: 'TRANSCRIPT',
        fileName: 'transcript_somsak.pdf',
        originalName: 'ใบแสดงผลการเรียน_สมศักดิ์.pdf',
        storagePath: '/uploads/documents/transcript_somsak.pdf',
        mimeType: 'application/pdf',
        fileSize: 450000,
        version: 1,
        status: 'APPROVED',
        uploadedBy: studentUser1.name,
        uploadedAt: new Date('2026-04-10T10:32:00Z'),
        reviewedBy: facultyUser.name,
        reviewComment: 'เกรดเฉลี่ยตรงตามฐานข้อมูลสำนักทะเบียน',
        reviewedAt: new Date('2026-04-15T14:00:00Z'),
      },
      {
        applicationId: app1.id,
        studentId: studentUser1.studentProfile.id,
        documentType: 'ACCEPTANCE_LETTER',
        fileName: 'acceptance_innotek_somsak.pdf',
        originalName: 'หนังสือตอบรับ_อินโนเทค_สมศักดิ์.pdf',
        storagePath: '/uploads/documents/acceptance_innotek_somsak.pdf',
        mimeType: 'application/pdf',
        fileSize: 310000,
        version: 1,
        status: 'APPROVED',
        uploadedBy: studentUser1.name,
        uploadedAt: new Date('2026-04-22T09:00:00Z'),
        reviewedBy: facultyUser.name,
        reviewComment: 'หนังสือตอบรับถูกต้องตามแบบฟอร์ม',
        reviewedAt: new Date('2026-04-23T11:00:00Z'),
      },
      {
        applicationId: app2.id,
        studentId: studentUser2.studentProfile.id,
        documentType: 'RESUME',
        fileName: 'resume_chutima.pdf',
        originalName: 'Resume_Chutima_DevOps.pdf',
        storagePath: '/uploads/documents/resume_chutima.pdf',
        mimeType: 'application/pdf',
        fileSize: 180000,
        version: 1,
        status: 'APPROVED',
        uploadedBy: studentUser2.name,
        uploadedAt: new Date('2026-05-01T08:00:00Z'),
        reviewedBy: facultyUser.name,
        reviewComment: 'ประวัติและผลงานดีเยี่ยม',
        reviewedAt: new Date('2026-05-03T16:00:00Z'),
      },
      {
        applicationId: app3.id,
        studentId: studentUser3.studentProfile.id,
        documentType: 'APPLICATION_FORM',
        fileName: 'app_form_nattapong.pdf',
        originalName: 'แบบคำร้อง_ณัฐพงษ์.pdf',
        storagePath: '/uploads/documents/app_form_nattapong.pdf',
        mimeType: 'application/pdf',
        fileSize: 220000,
        version: 1,
        status: 'PENDING',
        uploadedBy: studentUser3.name,
        uploadedAt: new Date('2026-05-10T14:20:00Z'),
      },
    ],
  });

  // 4. Assignment for Somsak -> Supervisor Somchai
  const assignment1 = await prisma.assignment.create({
    data: {
      applicationId: app1.id,
      studentId: studentUser1.studentProfile.id,
      supervisorId: supUser1.supervisorProfile.id,
      companyId: company1.id,
      academicYear: '2567',
      semester: '1',
      assignedDate: new Date('2026-04-25T10:00:00Z'),
      assignedBy: facultyUser.name,
      status: 'ACTIVE',
      notes: 'มอบหมาย อ.ดร.สมชาย เป็นอาจารย์นิเทศหลัก ประจำสถานประกอบการอินโนเทค ซอฟต์แวร์',
    },
  });

  // 5. Supervision Schedule & Records
  const schedule1 = await prisma.supervisionSchedule.create({
    data: {
      assignmentId: assignment1.id,
      supervisorId: supUser1.supervisorProfile.id,
      studentId: studentUser1.studentProfile.id,
      companyId: company1.id,
      scheduledAt: new Date('2026-08-15T13:30:00Z'),
      supervisionType: 'ON_SITE',
      locationOrLink: 'อาคารไอทีทาวเวอร์ ชั้น 15 แผนก Engineering บริษัท อินโนเทค',
      status: 'SCHEDULED',
      description: 'นิเทศกลางภาค ติดตามความก้าวหน้าโครงงานและการปรับตัวในสถานประกอบการ',
      notes: 'นัดหมายกับคุณวิมลรัตน์ HR และพี่เลี้ยงประจำทีมพัฒนาซอฟต์แวร์',
      createdBy: supUser1.name,
    },
  });

  // Previous Supervision Record (e.g. early check-in)
  await prisma.supervisionRecord.create({
    data: {
      scheduleId: schedule1.id,
      assignmentId: assignment1.id,
      studentId: studentUser1.studentProfile.id,
      supervisorId: supUser1.supervisorProfile.id,
      actualDate: new Date('2026-07-02T14:00:00Z'),
      progressEvaluation: 'นักศึกษาปรับตัวได้ดีมาก สามารถทำงานร่วมกับทีมได้ตามแผนงาน sprint แรก มีความกระตือรือร้นในการเรียนรู้ tech stack ใหม่',
      issuesFound: 'ช่วงแรกมีข้อติดขัดเล็กน้อยเรื่องการเข้าถึง VPN ของสถานประกอบการ แต่ได้รับการแก้ไขเรียบร้อยแล้ว',
      recommendations: 'ให้อ่านเอกสาร Code Convention ของทีมอย่างเคร่งครัด และฝึกเขียน Unit Test เพิ่มเติม',
      studentStrengths: 'มีทักษะการสื่อสารดี เรียนรู้เทคโนโลยีได้รวดเร็ว',
      studentImprovements: 'การบริหารเวลาในการทำงานร่วมกับทีมขนาดใหญ่',
      nextFollowUpDate: new Date('2026-08-15T13:30:00Z'),
      status: 'FINALIZED',
    },
  });

  // 6. Company Evaluation (Mid-term)
  await prisma.companyEvaluation.create({
    data: {
      assignmentId: assignment1.id,
      studentId: studentUser1.studentProfile.id,
      companyId: company1.id,
      evaluatorName: 'คุณวิมลรัตน์ พัฒนกิจ',
      evaluatorPosition: 'ผู้จัดการฝ่ายทรัพยากรมนุษย์ / พี่เลี้ยงผู้ควบคุมการฝึก',
      scoreWorkQuality: 18,
      scoreDiscipline: 19,
      scoreTeamwork: 19,
      scoreInitiative: 18,
      totalScore: 74,
      feedback: 'สมศักดิ์มีความรับผิดชอบสูง ตรงต่อเวลา ทำงานที่ได้รับมอบหมายเสร็จทันเวลาและมีคุณภาพ มีแววที่ดีหากประสงค์ร่วมงานหลังสำเร็จการศึกษา',
      evaluationDate: new Date('2026-07-25T10:00:00Z'),
    },
  });

  // 6.5 WorkLogs & LeaveRequests (สมุดบันทึกการปฏิบัติงาน & ใบลา)
  await prisma.workLog.createMany({
    data: [
      {
        assignmentId: assignment1.id,
        studentId: studentUser1.studentProfile.id,
        logDate: new Date('2026-06-05T17:00:00Z'),
        weekNumber: 1,
        workTitle: 'ปฐมนิเทศและศึกษาโครงสร้างระบบเครือข่ายองค์กร (CO-W02-2)',
        workDetail: 'ศึกษาระบบฐานข้อมูล API และจัดทำแผนการปฏิบัติงานร่วมกับพี่เลี้ยงในสถานประกอบการ',
        hoursWorked: 8,
        learningOutcome: 'เข้าใจสถาปัตยกรรมระบบงานจริงและขั้นตอน Git Workflow ของทีมพัฒนา',
        supervisorNote: 'เริ่มต้นได้ดี ควรจัดทำโครงร่างรายงาน CO-W03 ภายในสัปดาห์ที่ 3',
        status: 'APPROVED',
      },
      {
        assignmentId: assignment1.id,
        studentId: studentUser1.studentProfile.id,
        logDate: new Date('2026-06-12T17:00:00Z'),
        weekNumber: 2,
        workTitle: 'พัฒนาโมดูลแสดงผลข้อมูล Telemetry แบบ Real-time',
        workDetail: 'เขียนหน้า Dashboard และเชื่อมต่อ REST API เพื่อติดตามสถานะอุปกรณ์เครือข่าย',
        hoursWorked: 8,
        learningOutcome: 'ฝึกการใช้ TypeScript และออกแบบ Component ให้โหลดข้อมูลได้รวดเร็วขึ้น',
        status: 'PENDING',
      },
    ],
  });

  await prisma.leaveRequest.create({
    data: {
      assignmentId: assignment1.id,
      studentId: studentUser1.studentProfile.id,
      leaveType: 'SICK',
      startDate: new Date('2026-06-18T00:00:00Z'),
      endDate: new Date('2026-06-18T00:00:00Z'),
      totalDays: 1,
      reason: 'มีไข้และปวดศีรษะ มีใบรับรองแพทย์ประกอบการลา',
      status: 'APPROVED',
      approvedBy: supUser1.name,
      reviewComment: 'รับทราบการลาป่วย ดูแลสุขภาพและชดเชยชั่วโมงงานตามแผน',
    },
  });

  // 7. Notifications
  await prisma.notification.createMany({
    data: [
      {
        recipientUserId: studentUser1.id,
        senderUserId: facultyUser.id,
        type: 'APPLICATION',
        title: 'คำร้องขอฝึกงานได้รับการอนุมัติแล้ว',
        message: 'คณะได้อนุมัติคำร้องหมายเลข SISNT-2567-0001 และมอบหมายอาจารย์นิเทศให้เรียบร้อยแล้ว',
        link: '/student/applications/' + app1.id,
        createdAt: new Date('2026-04-25T10:05:00Z'),
      },
      {
        recipientUserId: studentUser1.id,
        senderUserId: supUser1.id,
        type: 'SUPERVISION',
        title: 'แจ้งกำหนดการนิเทศงาน',
        message: 'อ.ดร.สมชาย มุ่งมั่นวิชาการ ได้กำหนดการนิเทศ ณ สถานประกอบการ ในวันที่ 15 ส.ค. 2567 เวลา 13:30 น.',
        link: '/student/supervision',
        createdAt: new Date('2026-07-10T11:00:00Z'),
      },
      {
        recipientUserId: supUser1.id,
        senderUserId: facultyUser.id,
        type: 'APPLICATION',
        title: 'มอบหมายนักศึกษาในความดูแล',
        message: 'ท่านได้รับมอบหมายให้เป็นอาจารย์นิเทศของ นายสมศักดิ์ สุขใจ ณ บริษัท อินโนเทค ซอฟต์แวร์ โซลูชั่นส์ จำกัด',
        link: '/supervisor/students',
        createdAt: new Date('2026-04-25T10:02:00Z'),
      },
      {
        recipientUserId: companyUser1.id,
        senderUserId: facultyUser.id,
        type: 'APPLICATION',
        title: 'อนุมัติการส่งตัวนักศึกษาฝึกงาน',
        message: 'คณะได้จัดส่งเอกสารและยืนยันการฝึกงานของ นายสมศักดิ์ สุขใจ ในตำแหน่ง Full-Stack Web Developer Intern',
        link: '/company/students',
        createdAt: new Date('2026-04-25T10:10:00Z'),
      },
      {
        recipientUserId: companyUser2.id,
        senderUserId: facultyUser.id,
        type: 'APPLICATION',
        title: 'มีคำร้องขอฝึกงานรอการพิจารณา',
        message: 'นางสาวชุติมา ดียิ่ง ได้ยื่นขอฝึกงานในตำแหน่ง Cloud & DevOps Intern กรุณาตรวจสอบและแจ้งผลการพิจารณา',
        link: '/company/applications',
        createdAt: new Date('2026-05-03T16:05:00Z'),
      },
    ],
  });

  // 8. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        actorUserId: studentUser1.id,
        actorName: studentUser1.name,
        actorRole: 'STUDENT',
        action: 'SUBMIT_APPLICATION',
        entityType: 'Application',
        entityId: app1.id,
        details: JSON.stringify({ applicationNumber: 'SISNT-2567-0001', company: 'บริษัท อินโนเทค ซอฟต์แวร์ โซลูชั่นส์ จำกัด' }),
        ipAddress: '127.0.0.1',
        createdAt: new Date('2026-04-10T10:30:00Z'),
      },
      {
        actorUserId: facultyUser.id,
        actorName: facultyUser.name,
        actorRole: 'FACULTY',
        action: 'APPROVE_APPLICATION',
        entityType: 'Application',
        entityId: app1.id,
        details: JSON.stringify({ status: 'APPROVED', reason: 'คุณสมบัติครบถ้วน' }),
        ipAddress: '127.0.0.1',
        createdAt: new Date('2026-04-15T14:00:00Z'),
      },
      {
        actorUserId: facultyUser.id,
        actorName: facultyUser.name,
        actorRole: 'FACULTY',
        action: 'ASSIGN_SUPERVISOR',
        entityType: 'Assignment',
        entityId: assignment1.id,
        details: JSON.stringify({ supervisor: 'อ.ดร. สมชาย มุ่งมั่นวิชาการ', student: 'นายสมศักดิ์ สุขใจ' }),
        ipAddress: '127.0.0.1',
        createdAt: new Date('2026-04-25T10:00:00Z'),
      },
      {
        actorUserId: supUser1.id,
        actorName: supUser1.name,
        actorRole: 'SUPERVISOR',
        action: 'CREATE_SUPERVISION_SCHEDULE',
        entityType: 'SupervisionSchedule',
        entityId: schedule1.id,
        details: JSON.stringify({ scheduledAt: '2026-08-15T13:30:00Z', type: 'ON_SITE' }),
        ipAddress: '127.0.0.1',
        createdAt: new Date('2026-07-10T10:55:00Z'),
      },
    ],
  });

  console.log('✅ SISNT Database Seed Completed Successfully!');
  console.log('Accounts prepared:');
  console.log(' - Faculty:    faculty@sisnt.ac.th       (Password: Password123!)');
  console.log(' - Supervisor: somchai.sup@sisnt.ac.th   (Password: Password123!)');
  console.log(' - Supervisor: kannika.sup@sisnt.ac.th   (Password: Password123!)');
  console.log(' - Company:    hr@innotek.co.th          (Password: Password123!)');
  console.log(' - Company:    intern@thaidata.co.th     (Password: Password123!)');
  console.log(' - Student:    std.somsak@sisnt.ac.th    (Password: Password123!)');
  console.log(' - Student:    std.chutima@sisnt.ac.th   (Password: Password123!)');
  console.log(' - Student:    std.nattapong@sisnt.ac.th (Password: Password123!)');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
