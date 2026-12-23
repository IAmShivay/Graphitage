'use client';

import { useEffect } from 'react';
import { PALETTE, SEO_STRINGS, UI_MESSAGES } from '../constants/index';
import { PRIMARY_ACTION, PRIMARY_STYLE, StatusScreen } from '@/components/status-screen';
import './globals.css';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={SEO_STRINGS.LANGUAGE} {...{ [PALETTE.ATTRIBUTE]: PALETTE.DEFAULT }}>
      <body className="min-h-screen antialiased" style={{ backgroundColor: 'var(--background)', color: 'var(--foreground)' }}>
        <StatusScreen
          code={UI_MESSAGES.ERROR_CODE}
          title={UI_MESSAGES.GLOBAL_ERROR_TITLE}
          subtitle={UI_MESSAGES.GLOBAL_ERROR_SUBTITLE}
          footnote={error.digest ? `${UI_MESSAGES.ERROR_REFERENCE} ${error.digest}` : undefined}
          actions={
            <button type="button" onClick={() => reset()} className={PRIMARY_ACTION} style={PRIMARY_STYLE}>
              {UI_MESSAGES.TRY_AGAIN_BUTTON}
            </button>
          }
        />
      </body>
    </html>
  );
}
