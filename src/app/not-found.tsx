import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowLeft, LayoutGrid } from 'lucide-react';
import { ROUTES, SEO_STRINGS, UI_MESSAGES } from '../constants/index';
import { SiteShell } from '@/components/site-shell';
import { PRIMARY_ACTION, PRIMARY_STYLE, SECONDARY_ACTION, SECONDARY_STYLE, StatusScreen } from '@/components/status-screen';

export const metadata: Metadata = {
  title: SEO_STRINGS.NOT_FOUND_TITLE,
  description: SEO_STRINGS.NOT_FOUND_DESCRIPTION,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <SiteShell>
      <StatusScreen
        code={UI_MESSAGES.NOT_FOUND_CODE}
        note={UI_MESSAGES.NOT_FOUND_NOTE}
        title={UI_MESSAGES.NOT_FOUND_TITLE}
        subtitle={UI_MESSAGES.NOT_FOUND_SUBTITLE}
        actions={
          <>
            <Link href={ROUTES.HOME} className={PRIMARY_ACTION} style={PRIMARY_STYLE}>
              <ArrowLeft className="h-4 w-4" />
              <span>{UI_MESSAGES.GO_HOME_BUTTON}</span>
            </Link>
            <Link href={ROUTES.SERVICES} className={SECONDARY_ACTION} style={SECONDARY_STYLE}>
              <LayoutGrid className="h-4 w-4" style={{ color: 'var(--accent-ink)' }} />
              <span>{UI_MESSAGES.SERVICES_BUTTON}</span>
            </Link>
          </>
        }
      />
    </SiteShell>
  );
}
