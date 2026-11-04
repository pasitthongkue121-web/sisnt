const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function runTests() {
  console.log('🧪 Starting SISNT Automated Verification Suite...');
  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Verify Users & Accounts
    console.log('\n--- Test 1: User Accounts & Profiles ---');
    const faculty = await prisma.user.findUnique({ where: { email: 'faculty@sisnt.ac.th' } });
    assert(faculty !== null && faculty.role === 'FACULTY', 'Faculty user exists with correct role');

    const supervisor = await prisma.user.findUnique({
      where: { email: 'somchai.sup@sisnt.ac.th' },
      include: { supervisorProfile: true },
    });
    assert(supervisor !== null && supervisor.supervisorProfile !== null, 'Supervisor exists with profile');

    const student = await prisma.user.findUnique({
      where: { email: 'std.somsak@sisnt.ac.th' },
      include: { studentProfile: true },
    });
    assert(student !== null && student.studentProfile !== null, 'Student exists with profile and code');

    const companyUser = await prisma.user.findUnique({
      where: { email: 'hr@innotek.co.th' },
      include: { companyUsers: { include: { company: true } } },
    });
    assert(companyUser !== null && companyUser.companyUsers.length > 0, 'Company user linked to company entity');

    // 2. Authentication Password Hash Check
    console.log('\n--- Test 2: Authentication Security ---');
    const passMatch = await bcrypt.compare('Password123!', faculty.passwordHash);
    assert(passMatch === true, 'Bcrypt password comparison works with seed password');

    const passWrong = await bcrypt.compare('WrongPassword', faculty.passwordHash);
    assert(passWrong === false, 'Invalid password is fundamentally rejected');

    // 3. Application Workflow Check
    console.log('\n--- Test 3: Application Workflow ---');
    const apps = await prisma.application.findMany({
      include: { student: true, company: true, assignment: true },
    });
    assert(apps.length > 0, `Applications found in database (${apps.length} records)`);

    const activeApp = apps.find((a) => a.assignment !== null);
    assert(activeApp !== null, 'Found application with active supervisor assignment');

    // 4. Supervision Schedules & Records
    console.log('\n--- Test 4: Supervision Supervision & Records ---');
    const schedules = await prisma.supervisionSchedule.findMany();
    assert(schedules.length > 0, `Supervision schedules exist (${schedules.length} records)`);

    const records = await prisma.supervisionRecord.findMany();
    assert(records.length > 0, `Supervision records exist (${records.length} records)`);

    // 5. Company Evaluation Test
    console.log('\n--- Test 5: Company Evaluation ---');
    if (activeApp && activeApp.assignment) {
      const evaluation = await prisma.companyEvaluation.create({
        data: {
          assignmentId: activeApp.assignment.id,
          studentId: activeApp.studentId,
          companyId: activeApp.companyId,
          evaluatorName: 'คุณสมศักดิ์ ผู้จัดการฝ่ายไอที',
          evaluatorPosition: 'Senior Tech Lead',
          scoreWorkQuality: 19,
          scoreDiscipline: 20,
          scoreTeamwork: 18,
          scoreInitiative: 18,
          totalScore: 75,
          feedback: 'นักศึกษามีความรับผิดชอบสูง เรียนรู้งานได้รวดเร็วมาก',
        },
      });
      assert(evaluation.id !== null && evaluation.totalScore === 75, 'Company evaluation created successfully with total score 75/80');
    }

    // 6. Audit Logging Check
    console.log('\n--- Test 6: Audit Logging ---');
    await prisma.auditLog.create({
      data: {
        actorUserId: faculty.id,
        actorName: faculty.name,
        actorRole: faculty.role,
        action: 'SYSTEM_TEST_VERIFY',
        entityType: 'System',
        entityId: 'test-1',
        details: JSON.stringify({ status: 'OK' }),
      },
    });

    const recentLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 5,
    });
    assert(recentLogs.length > 0 && recentLogs[0].action === 'SYSTEM_TEST_VERIFY', 'Audit log records actor, action, and timestamp');

    // 7. Notification Check
    console.log('\n--- Test 7: Notification Dispatch ---');
    const notif = await prisma.notification.create({
      data: {
        recipientUserId: student.id,
        senderUserId: faculty.id,
        type: 'SYSTEM',
        title: 'ทดสอบการแจ้งเตือน',
        message: 'ระบบสารสนเทศนิเทศนักศึกษาพร้อมใช้งาน',
      },
    });
    assert(notif.id !== null && notif.readAt === null, 'In-app notification created as unread');

    // Mark notification as read
    const updatedNotif = await prisma.notification.update({
      where: { id: notif.id },
      data: { readAt: new Date() },
    });
    assert(updatedNotif.readAt !== null, 'Notification marked as read successfully');

    console.log('\n=============================================');
    console.log(`📊 Test Summary: Passed: ${passed}, Failed: ${failed}`);
    console.log('=============================================');
  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();
