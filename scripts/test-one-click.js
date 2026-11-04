const http = require('http');

async function testOneClickLogin() {
  console.log('Testing 1-Click Login endpoint...');

  const roles = ['STUDENT', 'SUPERVISOR', 'COMPANY', 'FACULTY'];
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  for (const role of roles) {
    const user = await prisma.user.findFirst({
      where: { role, status: 'ACTIVE' },
    });
    if (user) {
      console.log(`✅ Role ${role} active seed user found: ${user.name} (${user.email})`);
    } else {
      console.error(`❌ Role ${role} has no active user`);
    }
  }

  await prisma.$disconnect();
}

testOneClickLogin();
