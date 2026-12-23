"use client";

import { useId } from "react";
import { ADMIN_STRINGS, PASSWORD_CHARACTER_CLASSES, PASSWORD_LIMITS, PASSWORD_STRENGTH_LEVELS, PASSWORD_STRENGTH_SEGMENTS, TONE_STYLES } from "@/constants/index";
import { Field, PasswordInput } from "./ui";

type Strength = keyof typeof PASSWORD_STRENGTH_LEVELS;

function strengthOf(value: string): Strength {
  if (value.length < PASSWORD_LIMITS.MIN) return "short";
  const variety = PASSWORD_CHARACTER_CLASSES.filter((pattern) => pattern.test(value)).length;
  return value.length >= PASSWORD_LIMITS.STRONG_LENGTH || variety >= PASSWORD_LIMITS.STRONG_VARIETY ? "strong" : "fair";
}

export const isPasswordLengthValid = (value: string) => value.length >= PASSWORD_LIMITS.MIN && value.length <= PASSWORD_LIMITS.MAX;

function StrengthMeter({ value, id }: { value: string; id: string }) {
  if (!value) {
    return (
      <p id={id} className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
        {ADMIN_STRINGS.PASSWORD.HINT(PASSWORD_LIMITS.MIN)}
      </p>
    );
  }
  const strength = strengthOf(value);
  const level = PASSWORD_STRENGTH_LEVELS[strength];
  const color = TONE_STYLES[level.tone].color;
  const label = strength === "short" ? ADMIN_STRINGS.PASSWORD.SHORT(PASSWORD_LIMITS.MIN - value.length) : strength === "fair" ? ADMIN_STRINGS.PASSWORD.FAIR : ADMIN_STRINGS.PASSWORD.STRONG;

  return (
    <div id={id} className="mt-1.5" aria-live="polite">
      <div aria-hidden className="flex gap-1">
        {Array.from({ length: PASSWORD_STRENGTH_SEGMENTS }, (_, index) => (
          <span key={index} className="h-1 flex-1 rounded-full" style={{ backgroundColor: index < level.segments ? color : "var(--card-border)" }} />
        ))}
      </div>
      <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
        <span className="sr-only">{ADMIN_STRINGS.PASSWORD.STRENGTH_LABEL}{" "}</span>
        <span style={{ color }}>{label}</span>
      </p>
    </div>
  );
}

export function NewPasswordFields({ next, confirm, onNext, onConfirm, autoFocus = false }: { next: string; confirm: string; onNext: (value: string) => void; onConfirm: (value: string) => void; autoFocus?: boolean }) {
  const meterId = useId();

  return (
    <>
      <Field label={ADMIN_STRINGS.ACCOUNT.NEW}>
        {(id) => (
          <>
            <PasswordInput id={id} autoComplete="new-password" autoFocus={autoFocus} maxLength={PASSWORD_LIMITS.MAX} aria-describedby={meterId} value={next} onChange={(event) => onNext(event.target.value)} />
            <StrengthMeter value={next} id={meterId} />
          </>
        )}
      </Field>
      <Field label={ADMIN_STRINGS.ACCOUNT.CONFIRM}>
        {(id) => <PasswordInput id={id} autoComplete="new-password" maxLength={PASSWORD_LIMITS.MAX} value={confirm} onChange={(event) => onConfirm(event.target.value)} />}
      </Field>
    </>
  );
}
