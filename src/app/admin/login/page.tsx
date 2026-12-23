import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { LoginForm } from '@/components/admin/login-form';

export const instant = false;

export const metadata: Metadata = { title: ADMIN_STRINGS.LOGIN.SUBMIT };

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
