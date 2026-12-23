import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { PeopleView } from '@/components/admin/people-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.PEOPLE.TITLE };

export default function PeoplePage() {
  return <PeopleView />;
}
