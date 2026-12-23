import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { ClientsView } from '@/components/admin/clients-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.CLIENTS.TITLE };

export default function ClientsPage() {
  return <ClientsView />;
}
