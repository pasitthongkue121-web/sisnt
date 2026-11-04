import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { AppLayout } from '@/components/layout/AppLayout';
import { NotificationCenterView } from '@/components/common/NotificationCenterView';

export default async function SupervisorNotificationsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'SUPERVISOR') {
    redirect('/login');
  }

  return (
    <AppLayout user={user}>
      <NotificationCenterView />
    </AppLayout>
  );
}
