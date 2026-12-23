import type { Metadata } from 'next';
import { ADMIN_STRINGS } from '@/constants/index';
import { SiteShell } from '@/components/site-shell';
import { TrackLookup } from '@/components/track-lookup';

export const metadata: Metadata = {
  title: ADMIN_STRINGS.TRACK.LOOKUP_TITLE,
  description: ADMIN_STRINGS.TRACK.LOOKUP_META_DESCRIPTION,
  robots: { index: false, follow: true },
};

export default function TrackLookupPage() {
  return (
    <SiteShell>
      <TrackLookup />
    </SiteShell>
  );
}
