'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, RotateCw } from 'lucide-react';
import { ROUTES, UI_MESSAGES } from '../constants/index';
import { PRIMARY_ACTION, PRIMARY_STYLE, SECONDARY_ACTION, SECONDARY_STYLE, StatusScreen } from '@/components/status-screen';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      code={UI_MESSAGES.ERROR_CODE}
      title={UI_MESSAGES.ERROR_TITLE}
      subtitle={UI_MESSAGES.ERROR_SUBTITLE}
      footnote={error.digest ? `${UI_MESSAGES.ERROR_REFERENCE} ${error.digest}` : undefined}
      actions={
        <>
          <button type="button" onClick={() => reset()} className={PRIMARY_ACTION} style={PRIMARY_STYLE}>
            <RotateCw className="h-4 w-4" />
            <span>{UI_MESSAGES.TRY_AGAIN_BUTTON}</span>
          </button>
          <Link href={ROUTES.HOME} className={SECONDARY_ACTION} style={SECONDARY_STYLE}>
            <ArrowLeft className="h-4 w-4" style={{ color: 'var(--accent-ink)' }} />
            <span>{UI_MESSAGES.GO_HOME_BUTTON}</span>
          </Link>
        </>
      }
    />
  );
}
