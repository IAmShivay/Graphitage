import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { OrgChartView } from '@/components/admin/org-chart-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.ORG.TITLE };

export default function OrgChartPage() {
  return <OrgChartView />;
}
