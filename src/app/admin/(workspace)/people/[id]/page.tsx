import { Suspense } from 'react';
import { PersonView } from '@/components/admin/person-view';
import { Skeleton } from '@/components/admin/ui';

export const instant = false;

export default function PersonPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <PersonView />
    </Suspense>
  );
}
