import { Suspense } from 'react';
import { ProjectView } from '@/components/admin/project-view';
import { Skeleton } from '@/components/admin/ui';

export const instant = false;

export default function ProjectPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96" />}>
      <ProjectView />
    </Suspense>
  );
}
