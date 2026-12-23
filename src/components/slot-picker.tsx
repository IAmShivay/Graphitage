"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, Globe, Mail } from "lucide-react";
import { BOOKING_STRINGS, CONTACT_STRINGS, UI_MESSAGES } from "@/constants/index";
import { fetchBookingSlots, type BookingSlot } from "@/lib/booking-api";

export type SlotsState = { status: "loading" } | { status: "ready"; slots: BookingSlot[] } | { status: "failed" };

const dayKey = (date: Date) => date.toLocaleDateString(BOOKING_STRINGS.DATE_KEY_LOCALE);
const WEEK_START_MONDAY = 6;

export function useBookingSlots() {
  const [state, setState] = useState<SlotsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchBookingSlots()
      .then((slots) => active && setState({ status: "ready", slots }))
      .catch(() => active && setState({ status: "failed" }));
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = () => {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  };

  return { state, reload };
}

function useSlotsByDay(slots: BookingSlot[]) {
  return useMemo(() => {
    const byDay = new Map<string, BookingSlot[]>();
    for (const slot of slots) {
      const key = dayKey(new Date(slot.start));
      byDay.set(key, [...(byDay.get(key) ?? []), slot]);
    }
    return byDay;
  }, [slots]);
}

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + WEEK_START_MONDAY) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  return [...Array.from({ length: offset }, () => null), ...Array.from({ length: total }, (_, i) => new Date(year, month, i + 1))];
}

function MonthGrid({
  view,
  canPrev,
  canNext,
  onMonth,
  byDay,
  selected,
  onSelect,
}: {
  view: Date;
  canPrev: boolean;
  canNext: boolean;
  onMonth: (step: number) => void;
  byDay: Map<string, BookingSlot[]>;
  selected: string | null;
  onSelect: (key: string) => void;
}) {
  const today = dayKey(new Date());
  const cells = monthCells(view.getFullYear(), view.getMonth());
  const weekdayNames = useMemo(
    () => Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(undefined, { weekday: "short" })),
    [],
  );

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-bold">{view.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
        <div className="flex gap-1">
          {[
            { step: -1, enabled: canPrev, label: BOOKING_STRINGS.PREV_MONTH, Icon: ChevronLeft },
            { step: 1, enabled: canNext, label: BOOKING_STRINGS.NEXT_MONTH, Icon: ChevronRight },
          ].map(({ step, enabled, label, Icon }) => (
            <button
              key={step}
              type="button"
              disabled={!enabled}
              aria-label={label}
              onClick={() => onMonth(step)}
              className="flex h-8 w-8 items-center justify-center rounded-full transition-colors enabled:hover:bg-[var(--card-bg)] disabled:opacity-25"
            >
              <Icon aria-hidden className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {weekdayNames.map((name, i) => (
          <span key={i} className="pb-1 text-[11px] font-semibold" style={{ color: "var(--text-muted)" }}>
            {name}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <span key={`blank-${i}`} />;
          const key = dayKey(date);
          const count = byDay.get(key)?.length ?? 0;
          const active = key === selected;
          const open = count > 0;
          return (
            <button
              key={key}
              type="button"
              disabled={!open}
              aria-pressed={active}
              aria-label={BOOKING_STRINGS.DAY_LABEL(date.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }), count)}
              onClick={() => onSelect(key)}
              className="relative mx-auto flex aspect-square w-full max-w-[2.75rem] items-center justify-center rounded-full text-sm tabular-nums transition-colors duration-150 enabled:font-bold disabled:cursor-default"
              style={
                active
                  ? { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }
                  : open
                    ? { backgroundColor: "rgba(var(--brand-accent-rgb), 0.12)", color: "var(--accent-ink)" }
                    : { color: "var(--text-muted)", opacity: 0.45 }
              }
            >
              {date.getDate()}
              {key === today && <span aria-hidden className="absolute bottom-1 h-1 w-1 rounded-full" style={{ backgroundColor: active ? "var(--brand-contrast)" : "currentColor" }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function TimeList({ slots, hour12, onPick }: { slots: BookingSlot[]; hour12: boolean; onPick: (slot: BookingSlot) => void }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 md:grid-cols-2">
      {slots.map((slot) => (
        <button
          key={slot.start}
          type="button"
          onClick={() => onPick(slot)}
          className="rounded-xl border py-2 text-sm font-semibold tabular-nums transition-colors duration-150 hover:border-[var(--brand-accent)] hover:bg-[var(--brand-accent)] hover:text-[var(--brand-contrast)] active:scale-[0.97]"
          style={{ borderColor: "var(--card-border)" }}
        >
          {new Date(slot.start).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", hour12 })}
        </button>
      ))}
    </div>
  );
}

function HourToggle({ hour12, onChange }: { hour12: boolean; onChange: (hour12: boolean) => void }) {
  return (
    <div role="group" className="flex rounded-full border p-0.5 text-[11px] font-bold" style={{ borderColor: "var(--card-border)" }}>
      {[
        { value: true, label: BOOKING_STRINGS.FORMAT_12H },
        { value: false, label: BOOKING_STRINGS.FORMAT_24H },
      ].map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={hour12 === option.value}
          onClick={() => onChange(option.value)}
          className="rounded-full px-2.5 py-1 transition-colors"
          style={hour12 === option.value ? { backgroundColor: "var(--foreground)", color: "var(--background)" } : { color: "var(--text-muted)" }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function PickerSkeleton() {
  return (
    <div className="grid gap-6 px-5 py-5 sm:px-6 md:grid-cols-[minmax(0,1fr)_12rem]" aria-hidden>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 35 }, (_, i) => (
          <span key={i} className="mx-auto aspect-square w-full max-w-[2.75rem] animate-pulse rounded-full" style={{ backgroundColor: "var(--card-bg)" }} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} className="h-10 animate-pulse rounded-xl" style={{ backgroundColor: "var(--card-bg)" }} />
        ))}
      </div>
    </div>
  );
}

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

export function SlotPicker({ slots, onPick }: { slots: BookingSlot[]; onPick: (slot: BookingSlot) => void }) {
  const byDay = useSlotsByDay(slots);
  const firstOpen = slots.length > 0 ? new Date(slots[0].start) : null;
  const lastOpen = slots.length > 0 ? new Date(slots[slots.length - 1].start) : null;
  const [chosen, setChosen] = useState<string | null>(null);
  const [monthStep, setMonthStep] = useState(0);
  const [hour12, setHour12] = useState(() => new Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12 ?? true);
  const [showTimes, setShowTimes] = useState(false);

  const [copied, setCopied] = useState(false);

  if (!firstOpen || !lastOpen) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm font-semibold">{BOOKING_STRINGS.NO_SLOTS}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <a
            href={`mailto:${CONTACT_STRINGS.EMAIL}`}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-black uppercase tracking-wider"
            style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
          >
            <Mail aria-hidden className="h-4 w-4" />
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

  const firstMonth = startOfMonth(firstOpen);
  const monthSpan = (lastOpen.getFullYear() - firstOpen.getFullYear()) * 12 + lastOpen.getMonth() - firstOpen.getMonth();
  const view = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + monthStep, 1);
  const selected = chosen ?? dayKey(firstOpen);
  const daySlots = byDay.get(selected) ?? [];
  const selectedDate = daySlots[0] ? new Date(daySlots[0].start) : null;
  const timeZone = new Intl.DateTimeFormat(undefined, { timeZoneName: "long" }).formatToParts(new Date()).find((part) => part.type === "timeZoneName")?.value;

  const selectDay = (key: string) => {
    setChosen(key);
    setShowTimes(true);
  };

  return (
    <div className="px-5 py-5 sm:px-6 md:grid md:h-full md:grid-cols-[minmax(0,1fr)_15rem] md:p-0">
      <section className={`md:block md:border-r md:px-6 md:py-5 ${showTimes ? "hidden" : ""}`} style={{ borderColor: "var(--card-border)" }}>
        <MonthGrid
          view={view}
          canPrev={monthStep > 0}
          canNext={monthStep < monthSpan}
          onMonth={(step) => setMonthStep((current) => current + step)}
          byDay={byDay}
          selected={selected}
          onSelect={selectDay}
        />
        <p className="mt-4 inline-flex items-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <Globe aria-hidden className="h-3.5 w-3.5" />
          <span>
            {BOOKING_STRINGS.TIMEZONE_LABEL} {timeZone}
          </span>
        </p>
      </section>

      <section className={`animate-[fade-in_180ms_ease-out] md:no-scrollbar md:flex md:min-h-0 md:flex-col md:overflow-y-auto md:px-4 md:py-5 md:animate-none ${showTimes ? "" : "hidden"}`}>
        <div className="mb-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowTimes(false)}
            aria-label={BOOKING_STRINGS.BACK_TO_DATES}
            className="-ml-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-[var(--card-bg)] md:hidden"
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
          </button>
          <p className="mr-auto text-sm font-bold">
            {selectedDate ? selectedDate.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) : BOOKING_STRINGS.PICK_TIME}
          </p>
          <HourToggle hour12={hour12} onChange={setHour12} />
        </div>
        {daySlots.length > 0 ? (
          <TimeList key={selected} slots={daySlots} hour12={hour12} onPick={onPick} />
        ) : (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {BOOKING_STRINGS.NO_SLOTS_DAY}
          </p>
        )}
      </section>
    </div>
  );
}
