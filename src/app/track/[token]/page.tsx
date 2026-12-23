import { Suspense } from 'react';
import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { SiteShell } from '@/components/site-shell';
import { TrackView } from '@/components/track-view';

export const instant = false;

export const metadata: Metadata = {
  title: ADMIN_STRINGS.TRACK.META_TITLE,
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  referrer: 'no-referrer',
};

export default function TrackPage() {
  return (
    <SiteShell>
      <Suspense>
        <TrackView />
      </Suspense>
    </SiteShell>
  );
}
