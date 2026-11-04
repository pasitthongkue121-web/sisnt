import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { FacultyUsersClient } from './FacultyUsersClient';

export default async function FacultyUsersPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const [users, companies] = await Promise.all([
    prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        phone: true,
        createdAt: true,
        studentProfile: {
          select: { studentCode: true, departmentName: true },
        },
        supervisorProfile: {
          select: { academicPosition: true, departmentName: true },
        },
        companyUsers: {
          include: { company: { select: { companyName: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.company.findMany({
      select: { id: true, companyName: true },
      orderBy: { companyName: 'asc' },
    }),
  ]);

  return (
    <AppLayout user={user}>
      <FacultyUsersClient initialUsers={users} companies={companies} currentUserId={user.userId} />
    </AppLayout>
  );
}
