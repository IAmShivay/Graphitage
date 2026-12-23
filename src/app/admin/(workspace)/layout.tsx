import { Suspense } from 'react';
import { AuthGate } from '@/components/admin/auth-gate';
import { AdminShell } from '@/components/admin/admin-shell';

export const instant = false;

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <AuthGate>
        <AdminShell>{children}</AdminShell>
      </AuthGate>
    </Suspense>
  );
}
