import React from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { AppLayout } from '@/components/layout/AppLayout';
import { EvaluationManager } from './EvaluationManager';

export default async function CompanyEvaluationsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== 'COMPANY') {
    redirect('/login');
  }

  const companyId = user.companyId;
  if (!companyId) {
    redirect('/login');
  }

  const [assignments, evaluations] = await Promise.all([
    prisma.assignment.findMany({
      where: { companyId },
      include: {
        student: true,
        evaluations: true,
      },
    }),
    prisma.companyEvaluation.findMany({
      where: { companyId },
      include: {
        student: true,
        assignment: true,
      },
      orderBy: { evaluationDate: 'desc' },
    }),
  ]);

  return (
    <AppLayout user={user}>
      <EvaluationManager
        assignments={assignments}
        evaluations={evaluations}
      />
    </AppLayout>
  );
}
