import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { RolesView } from '@/components/admin/roles-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.ROLES.TITLE };

export default function RolesPage() {
  return <RolesView />;
}
