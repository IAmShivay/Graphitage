"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Check, Copy, FileSignature, KeyRound, Mail, MessagesSquare, RotateCw, X } from "lucide-react";
import { env } from "@/config/env";
import { BOOKING_STRINGS, CONTACT_STRINGS, FUNNEL_STRINGS, UI_MESSAGES } from "@/constants/index";
import { closeBooking, useBookingOpen } from "@/lib/booking-store";
import { trapDialogFocus } from "@/lib/focus-trap";
import { setBackgroundPaused, setScrollLocked } from "@/lib/section-scroll";
import { EASE_OUT_EXPO } from "./reveal";
import { PickerSkeleton, SlotPicker, useBookingSlots } from "./slot-picker";
import { BookingForm } from "./booking-form";
import type { BookedDetails, BookingSlot } from "@/lib/booking-api";

const ASSURANCE_ICONS = [KeyRound, FileSignature, MessagesSquare];

function NdaToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer select-none items-center gap-3 border-b px-5 py-3 sm:px-6" style={{ borderColor: "var(--card-border)" }}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2"
        style={checked ? { backgroundColor: "var(--brand-accent)", borderColor: "var(--brand-accent)", color: "var(--brand-contrast)" } : { borderColor: "var(--text-muted)" }}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="text-sm font-medium leading-snug">{BOOKING_STRINGS.NDA_LABEL}</span>
    </label>
  );
}

function PickedBar({ slot, onChange }: { slot: BookingSlot; onChange: () => void }) {
  const start = new Date(slot.start);
  return (
    <div className="flex items-center gap-3 border-b px-5 py-2.5 sm:px-6" style={{ borderColor: "var(--card-border)" }}>
      <button
        type="button"
        onClick={onChange}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--brand-accent)]"
        style={{ borderColor: "var(--card-border)" }}
      >
        <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
        <span>{BOOKING_STRINGS.CHANGE_TIME}</span>
      </button>
      <p className="min-w-0 truncate text-sm font-semibold">
        {start.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
        <span style={{ color: "var(--accent-ink)" }}> {start.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</span>
      </p>
    </div>
  );
}

function SlotsUnavailable({ onRetry }: { onRetry: () => void }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="max-w-xs text-sm font-semibold">{BOOKING_STRINGS.SLOTS_FAILED}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-black uppercase tracking-wider"
          style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
        >
          <RotateCw aria-hidden className="h-3.5 w-3.5" />
          <span>{BOOKING_STRINGS.SLOTS_RETRY}</span>
        </button>
        <a
          href={`mailto:${CONTACT_STRINGS.EMAIL}`}
          className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-black uppercase tracking-wider transition-colors hover:border-[var(--brand-accent)]"
          style={{ borderColor: "var(--card-border)" }}
        >
          <Mail aria-hidden className="h-3.5 w-3.5" />
          <span>{BOOKING_STRINGS.NO_SLOTS_ACTION}</span>
        </a>
        <button
          type="button"
          onClick={() => void navigator.clipboard?.writeText(CONTACT_STRINGS.EMAIL).then(() => setCopied(true))}
          className="inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors hover:border-[var(--brand-accent)]"
          style={{ borderColor: "var(--card-border)" }}
        >
          {copied ? <Check aria-hidden className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
          <span>{copied ? UI_MESSAGES.EMAIL_COPIED : UI_MESSAGES.COPY_EMAIL}</span>
        </button>
      </div>
    </div>
  );
}

function BookingFlow({ ndaRequested, onBooked }: { ndaRequested: boolean; onBooked: (details: BookedDetails) => void }) {
  const { state: slots, reload } = useBookingSlots();
  const [picked, setPicked] = useState<BookingSlot | null>(null);

  if (picked) {
    return (
      <div className="flex h-full flex-col">
        <PickedBar slot={picked} onChange={() => setPicked(null)} />
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <BookingForm
            slot={picked}
            ndaRequested={ndaRequested}
            onBooked={onBooked}
            onTaken={() => {
              setPicked(null);
              reload();
            }}
          />
        </div>
      </div>
    );
  }
  if (slots.status === "failed") return <SlotsUnavailable onRetry={reload} />;
  return (
    <div className="no-scrollbar h-full overflow-y-auto overscroll-contain">
      {slots.status === "loading" ? <PickerSkeleton /> : <SlotPicker slots={slots.slots} onPick={setPicked} />}
    </div>
  );
}

function CopyMeetLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(link).then(() => setCopied(true));
      }}
      className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-black uppercase tracking-wider"
      style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
    >
      {copied ? <Check aria-hidden className="h-3.5 w-3.5" strokeWidth={3} /> : <Copy aria-hidden className="h-3.5 w-3.5" />}
      <span>{copied ? BOOKING_STRINGS.DONE_COPIED : BOOKING_STRINGS.DONE_COPY_LINK}</span>
    </button>
  );
}

function BookedState({ details, ndaRequested }: { details: BookedDetails; ndaRequested: boolean }) {
  const start = new Date(details.start);
  const end = new Date(details.end);
  const firstName = details.name.split(" ")[0];
  const time = (date: Date) => date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: "long" }).formatToParts(start).find((part) => part.type === "timeZoneName")?.value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="no-scrollbar flex h-full flex-col overflow-y-auto px-6 py-5 text-center"
    >
      <div className="m-auto flex w-full flex-col items-center gap-3.5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}>
        <Check className="h-6 w-6" strokeWidth={3} />
      </span>
      <p className="font-display text-2xl font-black uppercase tracking-[-0.02em] sm:text-3xl">
        {firstName ? BOOKING_STRINGS.DONE_TITLE_NAMED(firstName) : BOOKING_STRINGS.DONE_TITLE}
      </p>

      <div className="w-full max-w-sm rounded-2xl border px-4 py-3" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}>
        <p className="text-base font-bold">{start.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
        <p className="mt-0.5 text-sm" style={{ color: "var(--text-muted)" }}>
          <span style={{ color: "var(--accent-ink)" }} className="font-semibold">
            {time(start)} – {time(end)}
          </span>
          {zone && <span> · {zone}</span>}
        </p>
      </div>

      <p className="max-w-sm text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
        {BOOKING_STRINGS.DONE_SENT_TO} <span className="font-semibold" style={{ color: "var(--foreground)" }}>{details.email}</span>
      </p>

      <div className="w-full max-w-sm text-left">
        <p className="mb-2 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          {BOOKING_STRINGS.DONE_NEXT_LABEL}
        </p>
        <ol className="flex flex-col gap-2">
          {[...BOOKING_STRINGS.DONE_NEXT_STEPS, ...(ndaRequested ? [BOOKING_STRINGS.DONE_NDA_STEP] : [])].map((step, i) => (
            <li key={step} className="flex gap-2.5 text-sm leading-snug">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold tabular-nums"
                style={{ borderColor: "var(--card-border)", color: "var(--accent-ink)" }}
              >
                {i + 1}
              </span>
              <span>
                {step}
                {step === BOOKING_STRINGS.DONE_NDA_STEP && env.ndaUrl && (
                  <>
                    {" "}
                    <a
                      href={env.ndaUrl}
                      target={FUNNEL_STRINGS.NEW_TAB_TARGET}
                      rel={FUNNEL_STRINGS.NEW_TAB_REL}
                      className="inline-flex items-center gap-0.5 font-semibold underline underline-offset-4"
                      style={{ color: "var(--accent-ink)" }}
                    >
                      {BOOKING_STRINGS.DONE_NDA_LINK}
                      <ArrowUpRight aria-hidden className="h-3.5 w-3.5" />
                    </a>
                  </>
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {details.meetLink && <CopyMeetLink link={details.meetLink} />}
        <button
          type="button"
          onClick={closeBooking}
          className="rounded-full border px-7 py-2.5 text-xs font-black uppercase tracking-wider transition-colors hover:border-[var(--brand-accent)]"
          style={{ borderColor: "var(--card-border)" }}
        >
          {BOOKING_STRINGS.DONE_BUTTON}
        </button>
      </div>
      </div>
    </motion.div>
  );
}

function AssuranceFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t px-5 py-3 text-[11px] font-medium" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
      {BOOKING_STRINGS.ASSURE_POINTS.map((point, i) => {
        const Icon = ASSURANCE_ICONS[i];
        return (
          <span key={point} className="inline-flex items-center gap-1.5">
            <Icon aria-hidden className="h-3.5 w-3.5" style={{ color: "var(--accent-ink)" }} />
            <span>{point}</span>
          </span>
        );
      })}
    </footer>
  );
}

export function BookingModal() {
  const open = useBookingOpen();
  const [booked, setBooked] = useState<BookedDetails | null>(null);
  const [ndaRequested, setNdaRequested] = useState(false);
  const dialogRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const resumeBackground = setBackgroundPaused();
    const untrap = dialogRef.current ? trapDialogFocus(dialogRef.current, closeBooking) : undefined;
    return () => {
      setScrollLocked(false);
      resumeBackground();
      untrap?.();
    };
  }, [open]);

  return (
    <AnimatePresence onExitComplete={() => setBooked(null)}>
      {open && (
        <motion.div
          key="booking"
          className="fixed inset-0 z-[80] flex items-end justify-center md:items-center md:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button type="button" tabIndex={-1} aria-label={BOOKING_STRINGS.CLOSE_LABEL} onClick={closeBooking} className="absolute inset-0 cursor-default bg-black/70" />
          <motion.section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={BOOKING_STRINGS.DIALOG_LABEL}
            initial={{ y: 32, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="relative flex h-[86svh] w-full flex-col overflow-hidden rounded-t-[24px] border md:h-[min(40rem,88svh)] md:w-[min(42rem,100%)] md:rounded-[24px]"
            style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            <header className="flex items-start justify-between gap-4 border-b px-5 pb-3.5 pt-4 sm:px-6" style={{ borderColor: "var(--card-border)" }}>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-black uppercase leading-tight tracking-[-0.01em] sm:text-xl">{BOOKING_STRINGS.TITLE}</h2>
                <p className="mt-1 flex flex-wrap gap-x-2 text-xs" style={{ color: "var(--text-muted)" }}>
                  {BOOKING_STRINGS.META_POINTS.map((point, i) => (
                    <span key={point} className={i === BOOKING_STRINGS.META_POINTS.length - 1 ? "hidden sm:inline" : undefined}>
                      {i > 0 && <span aria-hidden className="mr-2 opacity-50">/</span>}
                      {point}
                    </span>
                  ))}
                </p>
              </div>
              <button
                type="button"
                onClick={closeBooking}
                aria-label={BOOKING_STRINGS.CLOSE_LABEL}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors hover:text-[var(--accent-ink)]"
                style={{ borderColor: "var(--card-border)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            {!booked && <NdaToggle checked={ndaRequested} onChange={setNdaRequested} />}

            <div className="relative min-h-0 flex-1">
              {booked ? (
                <BookedState details={booked} ndaRequested={ndaRequested} />
              ) : (
                <BookingFlow ndaRequested={ndaRequested} onBooked={setBooked} />
              )}
            </div>

            {!booked && <AssuranceFooter />}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
