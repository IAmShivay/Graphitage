"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { env } from "@/config/env";
import { ADMIN_ROUTES, ADMIN_STRINGS, API_ROUTES, BOOKING_STRINGS, CONTACT_STRINGS, HTTP_HEADERS, HTTP_STATUS } from "@/constants/index";
import type { ApiEnvelope } from "@/lib/workspace-types";
import { FIELD_CLASS, FIELD_STYLE, FieldLabel, Spinner, SUBMIT_CLASS, SUBMIT_STYLE } from "./form-field";

const T = ADMIN_STRINGS.TRACK;

export function TrackLookupForm({ onFound, autoFocus = false }: { onFound?: () => void; autoFocus?: boolean }) {
  const router = useRouter();
  const codeId = useId();
  const emailId = useId();
  const codeRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "searching" | "opening">("idle");
  const [error, setError] = useState<string | null>(null);
  const busy = status !== "idle";
  const codeInvalid = touched && !code.trim();
  const emailInvalid = touched && !BOOKING_STRINGS.EMAIL_PATTERN.test(email.trim());

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setTouched(true);
    const badCode = !code.trim();
    const badEmail = !BOOKING_STRINGS.EMAIL_PATTERN.test(email.trim());
    if (badCode || badEmail) {
      setError(T.LOOKUP_INVALID);
      if (badCode) codeRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }
    setStatus("searching");
    setError(null);
    try {
      const response = await fetch(`${env.apiUrl}${API_ROUTES.TRACK_LOOKUP}`, {
        method: "POST",
        headers: { [HTTP_HEADERS.CONTENT_TYPE]: HTTP_HEADERS.APPLICATION_JSON },
        body: JSON.stringify({ code: code.trim(), email: email.trim() }),
      });
      if (response.ok) {
        const body = (await response.json()) as ApiEnvelope<{ trackingToken: string }>;
        setStatus("opening");
        router.push(ADMIN_ROUTES.track(body.data.trackingToken));
        onFound?.();
        return;
      }
      setError(response.status === HTTP_STATUS.TOO_MANY_REQUESTS ? T.LOOKUP_LIMITED : T.LOOKUP_FAILED);
    } catch {
      setError(T.LOOKUP_FAILED);
    }
    setStatus("idle");
  };

  return (
    <form onSubmit={(event) => void submit(event)} noValidate className="flex flex-col gap-3 sm:gap-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-4">
        <div>
          <FieldLabel htmlFor={codeId} text={T.LOOKUP_CODE} required />
          <input
            ref={codeRef}
            id={codeId}
            autoFocus={autoFocus}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            aria-invalid={codeInvalid}
            maxLength={T.CODE_MAX}
            placeholder={T.LOOKUP_CODE_PLACEHOLDER}
            value={code}
            onChange={(event) => {
              setCode(event.target.value.toUpperCase());
              if (error) setError(null);
            }}
            className={`${FIELD_CLASS} font-mono tracking-wider`}
            style={{ ...FIELD_STYLE, borderColor: codeInvalid ? "var(--signal)" : FIELD_STYLE.borderColor }}
          />
        </div>
        <div>
          <FieldLabel htmlFor={emailId} text={T.LOOKUP_EMAIL} required />
          <input
            ref={emailRef}
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={emailInvalid}
            placeholder={T.LOOKUP_EMAIL_PLACEHOLDER}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            className={FIELD_CLASS}
            style={{ ...FIELD_STYLE, borderColor: emailInvalid ? "var(--signal)" : FIELD_STYLE.borderColor }}
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium" style={{ color: "var(--signal)" }}>
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className={SUBMIT_CLASS} style={SUBMIT_STYLE}>
        {busy ? (
          <>
            <Spinner />
            <span>{status === "opening" ? T.LOOKUP_OPENING : T.LOOKUP_SEARCHING}</span>
          </>
        ) : (
          <>
            <span>{T.LOOKUP_SUBMIT}</span>
            <ArrowRight aria-hidden className="h-4 w-4" />
          </>
        )}
      </button>

      <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
        {T.LOOKUP_HELP}{" "}
        <a href={`mailto:${CONTACT_STRINGS.EMAIL}`} className="font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
          {CONTACT_STRINGS.EMAIL}
        </a>
      </p>
    </form>
  );
}

export function TrackLookup() {
  return (
    <section className="relative flex min-h-[calc(100svh-6rem)] items-center justify-center px-5 py-24">
      <div aria-hidden className="grain absolute inset-0" />
      <div className="relative w-full max-w-xl">
        <p className="font-hand text-lg -rotate-2" style={{ color: "var(--text-muted)" }}>{T.LOOKUP_NOTE}</p>
        <h1 className="mt-2 font-display text-4xl font-black uppercase leading-[0.95] tracking-[-0.02em] sm:text-5xl">{T.LOOKUP_TITLE}</h1>
        <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--text-muted)" }}>{T.LOOKUP_SUBTITLE}</p>
        <div className="mt-8 rounded-[24px] border p-5 sm:p-6" style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)" }}>
          <TrackLookupForm />
        </div>
      </div>
    </section>
  );
}
