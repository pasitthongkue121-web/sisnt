import { redirect } from 'next/navigation';

export default function CompanyApplicationRedirectPage({
  params,
}: {
  params: { id: string };
}) {
  redirect('/company/applications');
}
