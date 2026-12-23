import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { StagesView } from '@/components/admin/stages-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.STAGES.TITLE };

export default function StagesPage() {
  return <StagesView />;
}
