"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Check, Mail, PauseCircle, RotateCw } from "lucide-react";
import { env } from "@/config/env";
import { ADMIN_STRINGS, API_ROUTES, CONTACT_STRINGS, ROUTES, SERVICE_LINE_OPTIONS } from "@/constants/index";
import { formatDate, labelFor, relativeTime } from "@/lib/admin-format";
import type { ApiEnvelope, TrackedProject, TrackedStage } from "@/lib/workspace-types";
import { EASE_OUT_EXPO } from "./reveal";

type State = { kind: "loading" } | { kind: "ready"; project: TrackedProject } | { kind: "missing" };

const T = ADMIN_STRINGS.TRACK;
const CARD = { backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)" };
const RULER_TICKS = "repeating-linear-gradient(90deg, var(--card-border) 0 1px, transparent 1px 10%)";

function LiveDot() {
  return (
    <span aria-hidden className="relative flex h-2 w-2">
      <span className="absolute inset-0 animate-ping rounded-full opacity-60" style={{ backgroundColor: "var(--brand-accent)" }} />
      <span className="relative h-2 w-2 rounded-full" style={{ backgroundColor: "var(--brand-accent)" }} />
    </span>
  );
}

function ProgressRuler({ progress }: { progress: number }) {
  return (
    <div className="relative pt-3">
      <div aria-hidden className="absolute inset-x-0 top-0 h-2" style={{ backgroundImage: RULER_TICKS }} />
      <div className="h-3 overflow-hidden rounded-full border" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: "var(--brand-accent)" }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.1, ease: EASE_OUT_EXPO, delay: 0.2 }}
        />
      </div>
    </div>
  );
}

export function StageKeys({ stages, stageIndex }: { stages: TrackedStage[]; stageIndex: number }) {
  const onHold = stageIndex < 0;
  return (
    <ol className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(7rem,1fr))]">
      {stages.map((stage, i) => {
        const done = !onHold && i < stageIndex;
        const current = !onHold && i === stageIndex;
        return (
          <motion.li
            key={stage.key}
            initial={{ y: -14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 520, damping: 24, delay: 0.15 + i * 0.06 }}
            aria-current={current ? "step" : undefined}
            className={`keycap flex h-12 items-center justify-between gap-2 px-3.5 text-xs font-bold uppercase tracking-wider sm:h-20 sm:flex-col sm:items-start sm:justify-between sm:py-3 ${current ? "keycap-accent" : ""}`}
            style={current ? undefined : { color: done ? "var(--foreground)" : "var(--text-muted)" }}
          >
            <span className="leading-tight">{stage.name}</span>
            {done && <Check aria-hidden className="h-4 w-4 shrink-0" strokeWidth={3} style={{ color: "var(--accent-ink)" }} />}
            {current && <span className="font-hand text-sm normal-case tracking-normal">{T.NOW}</span>}
          </motion.li>
        );
      })}
    </ol>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}

function Loading() {
  return (
    <div className="flex flex-col gap-4" aria-hidden>
      <div className="h-4 w-40 animate-pulse rounded-full" style={{ backgroundColor: "var(--card-bg)" }} />
      <div className="h-14 w-3/4 animate-pulse rounded-2xl" style={{ backgroundColor: "var(--card-bg)" }} />
      <div className="mt-4 h-72 animate-pulse rounded-[28px]" style={{ backgroundColor: "var(--card-bg)" }} />
    </div>
  );
}

function Missing() {
  return (
    <div className="py-16 text-center">
      <p className="font-hand text-lg -rotate-2" style={{ color: "var(--text-muted)" }}>{T.NOT_FOUND_NOTE}</p>
      <h1 className="mt-2 font-display text-3xl font-black uppercase leading-none tracking-[-0.02em] sm:text-5xl">{T.NOT_FOUND_TITLE}</h1>
      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{T.NOT_FOUND_TEXT}</p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={ROUTES.TRACK}
          className="keycap keycap-accent inline-flex items-center gap-2 px-6 py-3 text-xs font-black uppercase tracking-wider"
        >
          <span>{T.LOOKUP_AGAIN}</span>
        </Link>
        <Link
          href={ROUTES.HOME}
          className="keycap inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider"
          style={{ color: "var(--foreground)" }}
        >
          <ArrowLeft aria-hidden className="h-4 w-4" />
          <span>{T.BACK_HOME}</span>
        </Link>
        <a
          href={`mailto:${CONTACT_STRINGS.EMAIL}`}
          className="keycap inline-flex items-center gap-2 px-6 py-3 text-xs font-bold uppercase tracking-wider"
          style={{ color: "var(--foreground)" }}
        >
          <Mail aria-hidden className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
          <span>{CONTACT_STRINGS.EMAIL}</span>
        </a>
      </div>
    </div>
  );
}

function Tracker({ project, onRefresh, refreshing }: { project: TrackedProject; onRefresh: () => void; refreshing: boolean }) {
  const onHold = project.stageIndex < 0;
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors hover:text-[var(--accent-ink)]"
          style={{ color: "var(--text-muted)" }}
        >
          <ArrowLeft aria-hidden className="h-3.5 w-3.5" />
          <span>{T.BACK_HOME}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href={ROUTES.TRACK}
            className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--brand-accent)]"
            style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}
          >
            {T.LOOKUP_AGAIN}
          </Link>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors hover:border-[var(--brand-accent)] disabled:opacity-50"
            style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            <RotateCw aria-hidden className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{T.REFRESH}</span>
          </button>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}>
        <p className="flex items-start gap-2 font-hand text-lg" style={{ color: "var(--text-muted)" }}>
          <span className="mt-2.5 shrink-0">
            <LiveDot />
          </span>
          <span>
            {T.LIVE_NOTE} {relativeTime(project.updatedAt)}
          </span>
        </p>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
          {project.code}
          {project.clientName ? ` · ${T.FOR} ${project.clientName}` : ""}
        </p>
        <h1 className="mt-2 max-w-4xl font-display text-[clamp(2.25rem,7vw,4.75rem)] font-black uppercase leading-[0.92] tracking-[-0.03em]">{project.name}</h1>
        {project.serviceLine && <p className="mt-4 text-base" style={{ color: "var(--text-muted)" }}>{labelFor(SERVICE_LINE_OPTIONS, project.serviceLine)}</p>}
      </motion.div>

      <section className="relative mt-10 overflow-hidden rounded-[28px] border p-5 sm:p-8" style={CARD}>
        <div aria-hidden className="grain absolute inset-0" />
        <div className="relative flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{T.STAGE}</p>
            <p className="mt-1 flex items-center gap-2 font-display text-2xl font-black uppercase tracking-[-0.01em] sm:text-3xl" style={{ color: "var(--accent-ink)" }}>
              {onHold && <PauseCircle aria-hidden className="h-6 w-6" />}
              {project.statusName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{T.PROGRESS}</p>
            <p className="mt-1 font-display text-5xl font-black leading-none tabular-nums sm:text-6xl">
              {project.progress}
              <span className="text-2xl" style={{ color: "var(--text-muted)" }}>%</span>
            </p>
          </div>
        </div>

        <div className="relative mt-6">
          <ProgressRuler progress={project.progress} />
        </div>

        {onHold && (
          <p className="relative mt-5 rounded-xl border px-4 py-3 text-sm" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}>
            {T.ON_HOLD_TEXT}
          </p>
        )}

        <div className="relative mt-7">
          <StageKeys stages={project.stages} stageIndex={project.stageIndex} />
        </div>

        <dl className="relative mt-7 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-3" style={{ borderColor: "var(--card-border)" }}>
          <Fact label={T.STARTED} value={formatDate(project.startDate) || T.EMPTY_VALUE} />
          <Fact label={T.DUE} value={formatDate(project.dueDate) || T.EMPTY_VALUE} />
          <Fact label={T.LAST_UPDATED} value={relativeTime(project.updatedAt)} />
        </dl>
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        <div>
          <h2 className="font-display text-xl font-black uppercase tracking-[-0.01em]">{T.UPDATES}</h2>
          <p className="mt-2 font-hand text-base -rotate-1" style={{ color: "var(--text-muted)" }}>{T.UPDATES_NOTE}</p>
        </div>
        {project.updates.length ? (
          <ol className="flex flex-col gap-3">
            {project.updates.map((update, i) => (
              <motion.li
                key={update.createdAt}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.3 + i * 0.06 }}
                className="rounded-2xl border px-5 py-4"
                style={CARD}
              >
                <p className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                  {i === 0 && <LiveDot />}
                  <span>{formatDate(update.createdAt)}</span>
                  <span aria-hidden className="opacity-50">/</span>
                  <span>{relativeTime(update.createdAt)}</span>
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{update.body}</p>
              </motion.li>
            ))}
          </ol>
        ) : (
          <p className="rounded-2xl border border-dashed px-5 py-6 text-sm" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
            {T.NO_UPDATES}
          </p>
        )}
      </section>

      <footer className="mt-14 flex flex-col gap-3 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
        <span>{T.POWERED}</span>
        <span>
          {T.LOGIN_PROMPT}{" "}
          <a href={`mailto:${CONTACT_STRINGS.EMAIL}`} className="font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
            {T.LOGIN_CTA}
          </a>
        </span>
      </footer>
    </>
  );
}

export function TrackView() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    (background = false) => {
      if (background) setRefreshing(true);
      return fetch(`${env.apiUrl}${API_ROUTES.TRACK}/${encodeURIComponent(token)}`, { cache: "no-store" })
        .then((response) => (response.ok ? (response.json() as Promise<ApiEnvelope<TrackedProject>>) : Promise.reject(new Error(String(response.status)))))
        .then((body) => {
          setState({ kind: "ready", project: body.data });
          setRefreshing(false);
        })
        .catch(() => {
          setState({ kind: "missing" });
          setRefreshing(false);
        });
    },
    [token],
  );

  useEffect(() => {
    let active = true;
    fetch(`${env.apiUrl}${API_ROUTES.TRACK}/${encodeURIComponent(token)}`, { cache: "no-store" })
      .then((response) => (response.ok ? (response.json() as Promise<ApiEnvelope<TrackedProject>>) : Promise.reject(new Error(String(response.status)))))
      .then((body) => active && setState({ kind: "ready", project: body.data }))
      .catch(() => active && setState({ kind: "missing" }));
    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="relative">
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />
      <div className="container-wide relative max-w-5xl pb-20 pt-28 sm:pt-32">
        {state.kind === "loading" && <Loading />}
        {state.kind === "missing" && <Missing />}
        {state.kind === "ready" && <Tracker project={state.project} onRefresh={() => void load(true)} refreshing={refreshing} />}
      </div>
    </div>
  );
}
