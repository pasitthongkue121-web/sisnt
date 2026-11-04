import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotificationCenterView } from '@/components/common/NotificationCenterView';

export default async function CompanyNotificationsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  return (
    <AppLayout user={user}>
      <NotificationCenterView />
    </AppLayout>
  );
}
