import { UI_MESSAGES } from '../constants/index';

export default function Loading() {
  return (
    <div role="status" className="flex min-h-[50vh] items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
      <span
        aria-hidden
        className="h-8 w-8 animate-spin rounded-full border-[3px]"
        style={{ borderColor: 'var(--card-border)', borderTopColor: 'var(--brand-accent)' }}
      />
      <span className="sr-only">{UI_MESSAGES.LOADING_LABEL}</span>
    </div>
  );
}
