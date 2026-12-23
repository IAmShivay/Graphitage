"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, CalendarDays, MessageCircle, RotateCcw, X } from "lucide-react";
import { BOOKING_STRINGS, CHAT_STRINGS } from "@/constants/index";
import { useVisitorRegion } from "@/hooks/use-visitor-region";
import { requestReply, submitLead, type ChatLead, type ChatMessage, type ChatReply } from "@/lib/chat-client";
import { openBooking, rememberVisitor } from "@/lib/booking-store";
import { setChatOpen, useChatOpen } from "@/lib/chat-store";
import { Annotation } from "./annotation";
import { EASE_OUT_EXPO } from "./reveal";

type Step = typeof CHAT_STRINGS.STEP_NAME | typeof CHAT_STRINGS.STEP_EMAIL | typeof CHAT_STRINGS.STEP_CHAT;

let messageCount = 0;
const createMessage = (role: ChatMessage["role"], text: string, action?: ChatMessage["action"]): ChatMessage => ({ id: `m${++messageCount}`, role, text, action });

function TypingDots() {
  return (
    <div role="status" aria-label={CHAT_STRINGS.TYPING_LABEL} className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3" style={{ backgroundColor: "var(--card-bg)" }}>
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="h-1.5 w-1.5 rounded-full"
          style={{ backgroundColor: "var(--text-muted)" }}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
        />
      ))}
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  const fromBot = message.role === CHAT_STRINGS.ROLE_BOT;
  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
      className={`flex flex-col ${fromBot ? "items-start" : "items-end"}`}
    >
      <p
        className={`max-w-[85%] whitespace-pre-wrap px-4 py-2.5 text-[14px] leading-relaxed ${fromBot ? "rounded-2xl rounded-bl-md" : "rounded-2xl rounded-br-md font-medium"}`}
        style={fromBot ? { backgroundColor: "var(--card-bg)", color: "var(--foreground)" } : { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}
      >
        {message.text}
      </p>
      {message.action === BOOKING_STRINGS.ACTION_BOOKING && (
        <button
          type="button"
          onClick={() => {
            setChatOpen(false);
            openBooking();
          }}
          className="keycap keycap-accent mt-2 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-black uppercase tracking-wider"
        >
          <CalendarDays className="h-4 w-4" />
          {BOOKING_STRINGS.CHAT_ACTION}
        </button>
      )}
    </motion.div>
  );
}

function ChatPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const region = useVisitorRegion();
  const [step, setStep] = useState<Step>(CHAT_STRINGS.STEP_NAME);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [createMessage(CHAT_STRINGS.ROLE_BOT, CHAT_STRINGS.GREETING)]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [lead, setLead] = useState<ChatLead | null>(null);
  const [name, setName] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [step, open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const resetChat = () => {
    setStep(CHAT_STRINGS.STEP_NAME);
    setMessages([createMessage(CHAT_STRINGS.ROLE_BOT, CHAT_STRINGS.GREETING)]);
    setDraft("");
    setTyping(false);
    setLead(null);
    setName("");
    inputRef.current?.focus();
  };

  const botSays = async (pending: Promise<string | ChatReply>) => {
    setTyping(true);
    const result = await pending;
    const reply: ChatReply = typeof result === "string" ? { text: result } : result;
    setTyping(false);
    setMessages((current) => [...current, createMessage(CHAT_STRINGS.ROLE_BOT, reply.text, reply.action)]);
  };

  const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    setDraft("");
    setMessages((current) => [...current, createMessage(CHAT_STRINGS.ROLE_USER, text)]);

    if (step === CHAT_STRINGS.STEP_NAME) {
      const cleanName = text.slice(0, CHAT_STRINGS.NAME_MAX_LENGTH);
      setName(cleanName);
      setStep(CHAT_STRINGS.STEP_EMAIL);
      await botSays(wait(CHAT_STRINGS.REPLY_DELAY_MS / 2).then(() => CHAT_STRINGS.ASK_EMAIL(cleanName)));
      return;
    }

    if (step === CHAT_STRINGS.STEP_EMAIL) {
      if (!CHAT_STRINGS.EMAIL_PATTERN.test(text)) {
        await botSays(wait(CHAT_STRINGS.REPLY_DELAY_MS / 2).then(() => CHAT_STRINGS.EMAIL_INVALID));
        return;
      }
      const newLead: ChatLead = { name, email: text, region };
      setLead(newLead);
      rememberVisitor({ name, email: text });
      setStep(CHAT_STRINGS.STEP_CHAT);
      await botSays(submitLead(newLead).then(() => CHAT_STRINGS.READY(name)));
      return;
    }

    if (lead) await botSays(requestReply(text, lead));
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(draft);
  };

  const inputType = step === CHAT_STRINGS.STEP_EMAIL ? "email" : "text";
  const placeholder =
    step === CHAT_STRINGS.STEP_NAME ? CHAT_STRINGS.NAME_PLACEHOLDER : step === CHAT_STRINGS.STEP_EMAIL ? CHAT_STRINGS.EMAIL_PLACEHOLDER : CHAT_STRINGS.MESSAGE_PLACEHOLDER;
  const autoComplete = step === CHAT_STRINGS.STEP_NAME ? "name" : step === CHAT_STRINGS.STEP_EMAIL ? "email" : "off";
  const leadSteps = [CHAT_STRINGS.STEP_NAME, CHAT_STRINGS.STEP_EMAIL, CHAT_STRINGS.STEP_CHAT];
  const stepIndex = leadSteps.indexOf(step);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: "var(--card-border)" }}>
        <span className="keycap-accent keycap flex h-10 w-10 shrink-0 items-center justify-center font-display text-base font-black">G</span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-base font-black uppercase tracking-[-0.01em]">{CHAT_STRINGS.PANEL_TITLE}</p>
          <p className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {CHAT_STRINGS.PANEL_STATUS}
          </p>
        </div>
        {step !== CHAT_STRINGS.STEP_NAME && (
          <button
            type="button"
            onClick={resetChat}
            aria-label={CHAT_STRINGS.RESET_LABEL}
            title={CHAT_STRINGS.RESET_LABEL}
            className="keycap flex h-9 w-9 items-center justify-center"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        )}
        <button type="button" onClick={onClose} aria-label={CHAT_STRINGS.CLOSE_LABEL} className="keycap flex h-9 w-9 items-center justify-center">
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="flex gap-1 px-5 pt-3" aria-hidden>
        {leadSteps.map((item, i) => (
          <span
            key={item}
            className="h-0.5 flex-1 rounded-full transition-colors duration-500"
            style={{ backgroundColor: i <= stepIndex ? "var(--accent-ink)" : "var(--card-border)" }}
          />
        ))}
      </div>

      <div ref={listRef} aria-live="polite" className="no-scrollbar flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-5 py-4">
        {messages.map((message) => (
          <Bubble key={message.id} message={message} />
        ))}
        {typing && <TypingDots />}
        {step === CHAT_STRINGS.STEP_CHAT && !typing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="group"
            aria-label={CHAT_STRINGS.QUICK_ACTIONS_LABEL}
            className="flex flex-wrap gap-2 pt-1"
          >
            {CHAT_STRINGS.QUICK_REPLIES.map((reply) => (
              <button key={reply} type="button" onClick={() => void send(reply)} className="keycap px-3 py-2 text-xs font-semibold">
                {reply}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      <form onSubmit={onSubmit} className="border-t px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3" style={{ borderColor: "var(--card-border)" }}>
        <div
          className="flex items-center gap-2 rounded-2xl border p-1.5 pl-4 transition-colors focus-within:border-[var(--brand-accent)]"
          style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}
        >
          <input
            ref={inputRef}
            type={inputType}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={placeholder}
            autoComplete={autoComplete}
            maxLength={CHAT_STRINGS.MESSAGE_MAX_LENGTH}
            aria-label={placeholder}
            className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:opacity-60"
            style={{ color: "var(--foreground)" }}
          />
          <button
            type="submit"
            disabled={!draft.trim() || typing}
            aria-label={CHAT_STRINGS.SEND_LABEL}
            className="keycap keycap-accent flex h-10 w-10 shrink-0 items-center justify-center disabled:opacity-40"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        </div>
        {step !== CHAT_STRINGS.STEP_CHAT && (
          <p className="mt-2 px-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
            {CHAT_STRINGS.PRIVACY_NOTE}
          </p>
        )}
      </form>
    </div>
  );
}

export function ChatWidget() {
  const open = useChatOpen();
  const launcherRef = useRef<HTMLButtonElement | null>(null);

  const closeChat = () => {
    setChatOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setChatOpen(false);
        requestAnimationFrame(() => launcherRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.div
            key="launcher"
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { delay: 1.6, duration: 0.6, ease: EASE_OUT_EXPO } }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="fixed bottom-5 right-5 z-50 hidden flex-col items-end gap-1 md:flex"
          >
            <Annotation text={CHAT_STRINGS.HAND_NOTE} arrow="down" tilt={-3} delay={2.2} play="mount" className="mr-6 hidden xl:flex" />
            <button
              ref={launcherRef}
              type="button"
              onClick={() => setChatOpen(true)}
              className="keycap keycap-accent inline-flex items-center gap-2 px-4 py-3 text-xs font-black uppercase tracking-wider"
            >
              <MessageCircle className="h-4 w-4" />
              {CHAT_STRINGS.LAUNCHER_LABEL}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.section
        role="dialog"
        aria-modal="false"
        aria-label={CHAT_STRINGS.DIALOG_LABEL}
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={open ? { opacity: 1, y: 0, scale: 1, visibility: "visible" } : { opacity: 0, y: 40, scale: 0.97, transitionEnd: { visibility: "hidden" } }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        style={{ backgroundColor: "var(--background)", borderColor: "var(--nav-pill-border)", color: "var(--foreground)", visibility: "hidden" }}
        className="fixed inset-x-0 bottom-0 z-[70] h-[72svh] overflow-hidden rounded-t-[28px] border shadow-[0_30px_80px_rgba(0,0,0,0.45)] md:inset-x-auto md:bottom-5 md:right-5 md:h-[min(32rem,calc(100svh-8rem))] md:w-[24rem] md:rounded-[28px]"
      >
        <div aria-hidden className="grain pointer-events-none absolute inset-0" />
        <div className="relative h-full">
          <ChatPanel open={open} onClose={closeChat} />
        </div>
      </motion.section>
    </>
  );
}
