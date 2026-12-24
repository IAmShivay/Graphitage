"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clapperboard, Play, Volume2, VolumeX } from "lucide-react";
import { CLIENTS_STRINGS, FUNNEL_STRINGS, NOTE_STRINGS, SECTION_IDS, type TestimonialEntry } from "@/constants/index";
import { playClick } from "@/lib/interface-sound";
import { Annotation } from "./annotation";
import { EASE_OUT_EXPO, SectionHeader } from "./reveal";

const ENTRIES: readonly TestimonialEntry[] = CLIENTS_STRINGS.ENTRIES;
const DRAG_THRESHOLD_PX = 6;
const TILTS = [-1.5, 1.2, -0.8, 1.6, -1.2, 0.9, -1.8, 1.1, -0.7];

function LinkedInMark({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="currentColor">
      <rect x="3.6" y="6.4" width="1.9" height="5.8" />
      <circle cx="4.55" cy="4.3" r="1.1" />
      <path d="M7.3 6.4h1.8v.8c.3-.5.9-1 1.9-1 1.6 0 2.2 1 2.2 2.6v3.4h-1.9V9.2c0-.8-.2-1.3-.9-1.3-.8 0-1.2.6-1.2 1.4v2.9H7.3z" />
    </svg>
  );
}

interface FilmCardProps {
  entry: TestimonialEntry;
  index: number;
  playingIndex: number | null;
  onPlayingChange: (index: number | null) => void;
}

const FilmCard = memo(function FilmCard({ entry, index, playingIndex, onPlayingChange }: FilmCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const visible = useInView(cardRef, { amount: 0.5 });
  const hasVideo = Boolean(entry.video);

  useEffect(() => {
    if (!visible || (playingIndex !== null && playingIndex !== index)) videoRef.current?.pause();
  }, [visible, playingIndex, index]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  };

  const ink = hasVideo ? "#ffffff" : "var(--foreground)";
  const softInk = hasVideo ? "rgba(255, 255, 255, 0.72)" : "var(--text-muted)";

  return (
    <article
      ref={cardRef}
      data-index={index}
      aria-roledescription="slide"
      aria-label={entry.client}
      className="film-card relative aspect-[4/5] w-[62vw] shrink-0 overflow-hidden rounded-[22px] border sm:w-[15.5rem] sm:rounded-[26px] lg:w-[17rem] sm:rotate-[var(--tilt)] sm:transition-[rotate,translate] sm:duration-500 sm:ease-[cubic-bezier(0.16,1,0.3,1)] sm:hover:rotate-0 sm:hover:-translate-y-1.5"
      style={{ "--tilt": `${TILTS[index % TILTS.length]}deg`, borderColor: playing ? "rgba(var(--brand-accent-rgb), 0.6)" : "var(--card-border)", backgroundColor: "var(--card-bg)" } as CSSProperties}
    >
      {hasVideo ? (
        <>
          <video
            ref={videoRef}
            src={entry.video}
            poster={entry.poster || undefined}
            playsInline
            preload="metadata"
            muted={muted}
            onPlay={() => {
              setPlaying(true);
              onPlayingChange(index);
            }}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(event) => {
              const video = event.currentTarget;
              if (progressRef.current && video.duration) progressRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
            }}
            onClick={toggle}
            className="absolute inset-0 h-full w-full cursor-pointer object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pb-16">
          <span aria-hidden className="grain absolute inset-0" />
          <span className="relative font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: "var(--text-muted)" }}>
            {CLIENTS_STRINGS.EDITING_BADGE}
          </span>
          <span
            aria-hidden
            className="pointer-events-none select-none font-display text-[7.5rem] font-black uppercase leading-none tracking-[-0.06em] text-transparent"
            style={{ WebkitTextStroke: "1.5px var(--card-border)" }}
          >
            {entry.client.slice(0, 2)}
          </span>
          <Clapperboard className="h-5 w-5" style={{ color: "var(--accent-ink)" }} />
          <span className="font-hand text-lg -rotate-2" style={{ color: "var(--text-muted)" }}>
            {CLIENTS_STRINGS.PLACEHOLDER_NOTE}
          </span>
        </div>
      )}

      <div className="absolute left-4 right-4 top-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: softInk }}>
        <span aria-hidden className={`h-2 w-2 rounded-full transition-opacity ${playing ? "animate-pulse opacity-100" : "opacity-0"}`} style={{ backgroundColor: "var(--signal)" }} />
        {hasVideo && (
          <button
            type="button"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? CLIENTS_STRINGS.UNMUTE_LABEL : CLIENTS_STRINGS.MUTE_LABEL}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition-colors hover:bg-white hover:text-black"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      <AnimatePresence>
        {hasVideo && !playing && (
          <motion.button
            type="button"
            onClick={toggle}
            aria-label={CLIENTS_STRINGS.PLAY_LABEL}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            className="keycap keycap-accent absolute left-1/2 top-[40%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
            style={{ borderRadius: "999px" }}
          >
            <Play className="h-6 w-6 translate-x-0.5 fill-current" />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 p-5" style={{ color: ink }}>
        <p className="film-name wdth-var text-[1.65rem] font-black uppercase leading-[0.95] tracking-[-0.01em]">{entry.client}</p>
        {(entry.person || entry.role) && (
          <p className="mt-1.5 text-[13px]" style={{ color: softInk }}>
            {[entry.person, entry.role].filter(Boolean).join(", ")}
          </p>
        )}
        {entry.quote && <p className="mt-3 line-clamp-3 text-sm leading-snug opacity-90">&ldquo;{entry.quote}&rdquo;</p>}
        {(entry.linkedin || entry.project) && (
          <div className="mt-4 flex gap-2">
            {entry.linkedin && (
              <a
                href={entry.linkedin}
                target={FUNNEL_STRINGS.NEW_TAB_TARGET}
                rel={FUNNEL_STRINGS.NEW_TAB_REL}
                aria-label={`${entry.person || entry.client} ${CLIENTS_STRINGS.LINKEDIN_LABEL}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 backdrop-blur transition-colors hover:bg-white hover:text-black"
              >
                <LinkedInMark className="h-4 w-4" />
              </a>
            )}
            {entry.project && (
              <a
                href={entry.project}
                target={FUNNEL_STRINGS.NEW_TAB_TARGET}
                rel={FUNNEL_STRINGS.NEW_TAB_REL}
                className="keycap keycap-accent group inline-flex flex-1 items-center justify-center gap-2 px-4 text-[11px] font-black uppercase tracking-wider"
              >
                {CLIENTS_STRINGS.PROJECT_LABEL}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        )}
      </div>

      {hasVideo && (
        <>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/15" />
          <span ref={progressRef} aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left" style={{ backgroundColor: "var(--brand-accent)", transform: "scaleX(0)" }} />
        </>
      )}
    </article>
  );
});

const SWIPE_INTENT_PX = 50;
const FLICK_PROJECTION_MS = 280;
const FLICK_STALE_MS = 80;
const GLIDE_MS = 620;

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

const dealVariants = {
  hidden: { opacity: 0, y: 48 },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: EASE_OUT_EXPO, delay: Math.min(i, 5) * 0.07 },
  }),
};

function cardStep(content: HTMLElement) {
  const slots = content.children;
  if (slots.length < 2) return 0;
  return (slots[1] as HTMLElement).offsetLeft - (slots[0] as HTMLElement).offsetLeft;
}

export function ClientsSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [focused, setFocused] = useState(0);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [atEnd, setAtEnd] = useState(false);
  const drag = useRef({ down: false, moved: false, startX: 0, startScroll: 0, lastX: 0, lastTime: 0, velocity: 0 });
  const measureFrame = useRef(0);
  const glideFrame = useRef(0);
  const movingTimer = useRef(0);
  const revealed = useInView(trackRef, { once: true, amount: 0.3 });

  const indexAt = (scrollLeft: number) => {
    const content = contentRef.current;
    const step = content ? cardStep(content) : 0;
    if (!step) return 0;
    return Math.max(0, Math.min(ENTRIES.length - 1, Math.round(scrollLeft / step)));
  };

  const scrollToIndex = (index: number, sound = false) => {
    const track = trackRef.current;
    const content = contentRef.current;
    if (!track || !content) return;
    const step = cardStep(content);
    if (!step) return;
    const target = Math.max(0, Math.min(ENTRIES.length - 1, index));
    if (sound) playClick();
    glideTo(Math.min(target * step, track.scrollWidth - track.clientWidth));
  };

  const stopGlide = () => {
    cancelAnimationFrame(glideFrame.current);
    glideFrame.current = 0;
  };

  const glideTo = (left: number) => {
    const track = trackRef.current;
    if (!track) return;
    stopGlide();
    const from = track.scrollLeft;
    const distance = left - from;
    if (Math.abs(distance) < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      track.scrollLeft = left;
      track.style.scrollSnapType = "";
      return;
    }
    track.style.scrollSnapType = "none";
    const duration = Math.min(GLIDE_MS + Math.abs(distance) * 0.15, GLIDE_MS * 1.6);
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      track.scrollLeft = from + distance * easeOutQuart(progress);
      if (progress < 1) {
        glideFrame.current = requestAnimationFrame(tick);
      } else {
        glideFrame.current = 0;
        track.style.scrollSnapType = "";
      }
    };
    glideFrame.current = requestAnimationFrame(tick);
  };

  const markMoving = () => {
    const track = trackRef.current;
    if (!track) return;
    track.classList.add("is-moving");
    window.clearTimeout(movingTimer.current);
    movingTimer.current = window.setTimeout(() => {
      if (!drag.current.down) track.classList.remove("is-moving");
    }, 220);
  };

  const measure = () => {
    markMoving();
    cancelAnimationFrame(measureFrame.current);
    measureFrame.current = requestAnimationFrame(() => {
      const track = trackRef.current;
      if (!track) return;
      setFocused(indexAt(track.scrollLeft));
      setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4);
    });
  };

  useEffect(
    () => () => {
      cancelAnimationFrame(measureFrame.current);
      cancelAnimationFrame(glideFrame.current);
      window.clearTimeout(movingTimer.current);
    },
    [],
  );

  const interruptGlide = () => {
    if (!glideFrame.current) return;
    stopGlide();
    if (trackRef.current) trackRef.current.style.scrollSnapType = "";
  };

  const endDrag = () => {
    const track = trackRef.current;
    const state = drag.current;
    if (!track || !state.down) return;
    state.down = false;
    track.style.cursor = "";
    if (!state.moved) {
      track.style.scrollSnapType = "";
      track.classList.remove("is-moving");
      return;
    }
    if (performance.now() - state.lastTime > FLICK_STALE_MS) state.velocity = 0;
    const dragged = state.lastX - state.startX;
    const startIndex = indexAt(state.startScroll);
    let index = indexAt(state.startScroll - dragged - state.velocity * FLICK_PROJECTION_MS);
    if (Math.abs(dragged) > SWIPE_INTENT_PX && index === startIndex) index = startIndex + (dragged < 0 ? 1 : -1);
    scrollToIndex(index, false);
  };

  return (
    <section
      id={SECTION_IDS.CLIENTS}
      className="defer-render relative overflow-hidden border-t py-12 sm:py-[clamp(3.5rem,6vw,5.5rem)]"
      style={{ borderColor: "var(--card-border)" }}
    >
      <div className="container-wide">
        <SectionHeader
          variant="stretch"
          className="mx-auto gap-4 text-left [&_h2]:!text-[clamp(1.9rem,9vw,3rem)] [&_h2]:!leading-[0.95] [&_.mb-6]:mb-3 [&_p]:!text-sm sm:gap-5 sm:[&_h2]:!text-[clamp(2.2rem,4.4vw,3.8rem)] [&_.mb-6]:sm:mb-4 sm:[&_p]:!text-base"
          note={NOTE_STRINGS.CLIENTS}
          eyebrow={CLIENTS_STRINGS.EYEBROW}
          lines={[CLIENTS_STRINGS.TITLE_LINE_1, CLIENTS_STRINGS.TITLE_LINE_2]}
          intro={CLIENTS_STRINGS.INTRO}
        />
      </div>

      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={CLIENTS_STRINGS.CAROUSEL_LABEL}
        tabIndex={0}
        onScroll={measure}
        onDragStart={(event) => event.preventDefault()}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") scrollToIndex(focused + 1, true);
          if (event.key === "ArrowLeft") scrollToIndex(focused - 1, true);
        }}
        onWheel={interruptGlide}
        onTouchStart={interruptGlide}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0 || !trackRef.current) return;
          stopGlide();
          drag.current = { down: true, moved: false, startX: event.clientX, startScroll: trackRef.current.scrollLeft, lastX: event.clientX, lastTime: performance.now(), velocity: 0 };
        }}
        onPointerMove={(event) => {
          const track = trackRef.current;
          const state = drag.current;
          if (!track || !state.down) return;
          const delta = event.clientX - state.startX;
          if (!state.moved && Math.abs(delta) > DRAG_THRESHOLD_PX) {
            state.moved = true;
            track.setPointerCapture(event.pointerId);
            track.style.scrollSnapType = "none";
            track.classList.add("is-moving");
            track.style.cursor = "grabbing";
          }
          if (!state.moved) return;
          const now = performance.now();
          const elapsed = Math.max(1, now - state.lastTime);
          state.velocity = state.velocity * 0.6 + ((event.clientX - state.lastX) / elapsed) * 0.4;
          state.lastX = event.clientX;
          state.lastTime = now;
          track.scrollLeft = state.startScroll - delta;
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onClickCapture={(event) => {
          if (drag.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className="film-track no-scrollbar mt-6 snap-x snap-mandatory overflow-x-auto overscroll-x-contain cursor-grab select-none [scroll-padding-inline:19vw] sm:mt-8 sm:[scroll-padding-inline:var(--film-pad)_var(--gutter)]"
        style={{ scrollbarWidth: "none", "--film-pad": "max(var(--gutter),calc((100% - var(--content-max)) / 2 + var(--gutter)))" } as CSSProperties}
      >
        <motion.div
          ref={contentRef}
          initial="hidden"
          animate={revealed ? "shown" : "hidden"}
          className="relative flex w-max items-center gap-3 py-3 px-[19vw] sm:gap-5 sm:py-4 sm:pr-[var(--gutter)] sm:pl-[var(--film-pad)]"
        >
          {ENTRIES.map((entry, i) => (
            <motion.div key={entry.client} className="shrink-0 snap-center sm:snap-start" custom={i} variants={dealVariants}>
              <FilmCard entry={entry} index={i} playingIndex={playingIndex} onPlayingChange={setPlayingIndex} />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="container-wide mt-6 flex items-center justify-between gap-4 sm:mt-8">
        <div className="relative hidden h-11 w-56 sm:block">
          <Annotation text={CLIENTS_STRINGS.SWIPE_NOTE} arrow="down-right" tilt={-5} delay={0.3} className="absolute left-0 -top-6 flex" />
        </div>

        <div className="flex max-w-xs flex-1 items-center gap-1">
          {ENTRIES.map((entry, i) => (
            <button
              key={entry.client}
              type="button"
              aria-label={entry.client}
              aria-current={i === focused ? "true" : undefined}
              onClick={() => scrollToIndex(i, true)}
              className="flex flex-1 items-center py-3"
            >
              <span
                aria-hidden
                className="block h-1 w-full rounded-full transition-colors duration-300"
                style={{ backgroundColor: i === focused ? "var(--accent-ink)" : "var(--card-border)" }}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] tabular-nums sm:inline-block" style={{ color: "var(--text-muted)" }}>
            {CLIENTS_STRINGS.SLIDE_COUNTER(focused + 1, ENTRIES.length)}
          </span>
          <button type="button" onClick={() => scrollToIndex(focused - 1, true)} disabled={focused === 0} aria-label={CLIENTS_STRINGS.PREV_LABEL} className="keycap flex h-11 w-11 items-center justify-center disabled:opacity-40">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => scrollToIndex(focused + 1, true)} disabled={atEnd || focused === ENTRIES.length - 1} aria-label={CLIENTS_STRINGS.NEXT_LABEL} className="keycap keycap-accent flex h-11 w-11 items-center justify-center disabled:opacity-40">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}