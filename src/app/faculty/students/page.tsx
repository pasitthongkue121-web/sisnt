import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { FacultyStudentsClient } from './FacultyStudentsClient';

export default async function FacultyStudentsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  const students = await prisma.student.findMany({
    include: {
      user: true,
      applications: {
        include: {
          company: true,
          assignment: { include: { supervisor: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
      assignments: {
        include: {
          supervisor: true,
          company: true,
        },
      },
    },
    orderBy: { studentCode: 'asc' },
  });

  return (
    <AppLayout user={user}>
      <FacultyStudentsClient initialStudents={students} />
    </AppLayout>
  );
}
