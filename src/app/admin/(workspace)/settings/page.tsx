import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { SettingsIndex } from '@/components/admin/settings-index';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.NAV.SETTINGS };

export default function SettingsPage() {
  return <SettingsIndex />;
}
