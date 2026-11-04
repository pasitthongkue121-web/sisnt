import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { FacultySettingsClient } from './FacultySettingsClient';

export default async function FacultySettingsPage() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'FACULTY' && user.role !== 'SUPER_ADMIN')) {
    redirect('/login');
  }

  return (
    <AppLayout user={user}>
      <FacultySettingsClient />
    </AppLayout>
  );
}
