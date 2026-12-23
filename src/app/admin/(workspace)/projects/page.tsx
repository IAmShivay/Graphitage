import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { ProjectsView } from '@/components/admin/projects-view';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.PROJECTS.TITLE };

export default function ProjectsPage() {
  return <ProjectsView />;
}
