import { requireAdminPage } from '@/lib/admin-access';
import PageClient from './page-client';
export default async function Page() {
  await requireAdminPage(['ADMIN', 'EDITOR', 'VIEWER']);
  return <PageClient />;
}
