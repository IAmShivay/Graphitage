import type { Metadata } from 'next';
import { StoreProvider } from '@/redux/provider';
import { ADMIN_STRINGS, SEO_STRINGS } from '@/constants/index';

export const instant = false;

export const metadata: Metadata = {
  title: { default: ADMIN_STRINGS.META_TITLE, template: SEO_STRINGS.TITLE_TEMPLATE },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <StoreProvider>{children}</StoreProvider>;
}
