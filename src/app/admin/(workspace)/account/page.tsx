import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { AccountView } from '@/components/admin/account-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.ACCOUNT.TITLE };

export default function AccountPage() {
  return <AccountView />;
}
