import { BOOKING_STRINGS } from "@/constants/index";

export const FIELD_CLASS = "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--brand-accent)]";
export const FIELD_STYLE = { borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)", color: "var(--foreground)" };
export const SUBMIT_CLASS = "inline-flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-black uppercase tracking-wider transition-opacity disabled:opacity-70";
export const SUBMIT_STYLE = { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" };

export function FieldLabel({ htmlFor, text, required }: { htmlFor: string; text: string; required: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
      {text}
      {!required && <span className="font-normal opacity-70"> ({BOOKING_STRINGS.FORM_OPTIONAL})</span>}
    </label>
  );
}

export function Spinner() {
  return <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />;
}
