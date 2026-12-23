"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { BOOKING_STRINGS, HTTP_STATUS } from "@/constants/index";
import { ApiClientError } from "@/lib/api-client";
import { createBooking, type BookedDetails, type BookingSlot } from "@/lib/booking-api";
import { getBookingPrefill } from "@/lib/booking-store";
import { FIELD_CLASS as FIELD, FIELD_STYLE, FieldLabel, Spinner, SUBMIT_CLASS, SUBMIT_STYLE } from "./form-field";

type Status = { kind: "idle" } | { kind: "submitting" } | { kind: "error"; message: string; taken?: boolean };

interface BookingFormProps {
  slot: BookingSlot;
  ndaRequested: boolean;
  onBooked: (details: BookedDetails) => void;
  onTaken: () => void;
}

function errorFor(error: unknown): Status {
  if (error instanceof ApiClientError) {
    if (error.statusCode === HTTP_STATUS.CONFLICT) return { kind: "error", message: BOOKING_STRINGS.FORM_TAKEN, taken: true };
    if (error.statusCode === HTTP_STATUS.BAD_REQUEST) return { kind: "error", message: error.message };
    if (error.statusCode === HTTP_STATUS.TOO_MANY_REQUESTS) return { kind: "error", message: BOOKING_STRINGS.FORM_RATE_LIMITED };
  }
  return { kind: "error", message: BOOKING_STRINGS.FORM_FAILED };
}

export function BookingForm({ slot, ndaRequested, onBooked, onTaken }: BookingFormProps) {
  const nameId = useId();
  const emailId = useId();
  const notesId = useId();
  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const [prefill] = useState(getBookingPrefill);
  const [name, setName] = useState(prefill.name ?? "");
  const [email, setEmail] = useState(prefill.email ?? "");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const submitting = status.kind === "submitting";
  const nameInvalid = touched && !name.trim();
  const emailInvalid = touched && !BOOKING_STRINGS.EMAIL_PATTERN.test(email.trim());

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setTouched(true);
    const badName = !name.trim();
    const badEmail = !BOOKING_STRINGS.EMAIL_PATTERN.test(email.trim());
    if (badName || badEmail) {
      setStatus({ kind: "error", message: badName ? BOOKING_STRINGS.ERROR_NAME_REQUIRED : BOOKING_STRINGS.ERROR_EMAIL_INVALID });
      if (badName) nameRef.current?.focus();
      else emailRef.current?.focus();
      return;
    }
    setStatus({ kind: "submitting" });
    try {
      const confirmation = await createBooking({
        name: name.trim(),
        email: email.trim(),
        start: slot.start,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        notes: notes.trim() || undefined,
        nda: ndaRequested,
      });
      onBooked({ ...confirmation, name: name.trim(), email: email.trim() });
    } catch (error) {
      setStatus(errorFor(error));
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 px-5 py-4 sm:gap-4 sm:px-6 sm:py-5">
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <div>
          <FieldLabel htmlFor={nameId} text={BOOKING_STRINGS.FORM_NAME} required />
          <input
            ref={nameRef}
            id={nameId}
            autoComplete="name"
            value={name}
            required
            aria-invalid={nameInvalid}
            maxLength={BOOKING_STRINGS.NAME_MAX}
            placeholder={BOOKING_STRINGS.FORM_NAME_PLACEHOLDER}
            onChange={(event) => {
              setName(event.target.value);
              if (status.kind === "error") setStatus({ kind: "idle" });
            }}
            className={FIELD}
            style={{ ...FIELD_STYLE, borderColor: nameInvalid ? "var(--signal)" : FIELD_STYLE.borderColor }}
          />
          {nameInvalid && (
            <p className="mt-1 text-xs font-medium" style={{ color: "var(--signal)" }}>
              {BOOKING_STRINGS.ERROR_NAME_REQUIRED}
            </p>
          )}
        </div>
        <div>
          <FieldLabel htmlFor={emailId} text={BOOKING_STRINGS.FORM_EMAIL} required />
          <input
            ref={emailRef}
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            required
            aria-invalid={emailInvalid}
            placeholder={BOOKING_STRINGS.FORM_EMAIL_PLACEHOLDER}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status.kind === "error") setStatus({ kind: "idle" });
            }}
            className={FIELD}
            style={{ ...FIELD_STYLE, borderColor: emailInvalid ? "var(--signal)" : FIELD_STYLE.borderColor }}
          />
          {emailInvalid && (
            <p className="mt-1 text-xs font-medium" style={{ color: "var(--signal)" }}>
              {BOOKING_STRINGS.ERROR_EMAIL_INVALID}
            </p>
          )}
        </div>
      </div>

      <div>
        <FieldLabel htmlFor={notesId} text={BOOKING_STRINGS.FORM_NOTES} required={false} />
        <textarea
          id={notesId}
          rows={2}
          value={notes}
          maxLength={BOOKING_STRINGS.FIELD_MAX}
          onChange={(event) => setNotes(event.target.value)}
          className={`${FIELD} resize-none`}
          style={FIELD_STYLE}
        />
      </div>

      {status.kind === "error" && (
        <p role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium" style={{ color: "var(--signal)" }}>
          <span>{status.message}</span>
          {status.taken && (
            <button type="button" onClick={onTaken} className="underline underline-offset-4">
              {BOOKING_STRINGS.CHANGE_TIME}
            </button>
          )}
        </p>
      )}

      <div className="flex flex-col gap-2">
        <button
          type="submit"
          disabled={submitting}
          className={SUBMIT_CLASS}
          style={SUBMIT_STYLE}
        >
          {submitting ? (
            <>
              <Spinner />
              <span>{BOOKING_STRINGS.FORM_SUBMITTING}</span>
            </>
          ) : (
            <>
              <span>{BOOKING_STRINGS.FORM_SUBMIT}</span>
              <ArrowRight aria-hidden className="h-4 w-4" />
            </>
          )}
        </button>
        <p className="hidden text-center text-[11px] sm:block" style={{ color: "var(--text-muted)" }}>
          {BOOKING_STRINGS.FORM_NOTE}
        </p>
      </div>
    </form>
  );
}
