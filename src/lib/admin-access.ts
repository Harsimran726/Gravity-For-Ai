import { redirect } from 'next/navigation';
import { getAdminSession, type Role } from './auth';

export async function requireAdminPage(roles: Role[]) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  if (!roles.includes(session.role)) redirect('/admin');
  return session;
}
