"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AlertCircle, AlertTriangle, Check, ChevronDown, Eye, EyeOff, Lock, X } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, type Tone } from "@/constants/index";
import { errorMessage, initials, matchesConfirmText, toneStyle } from "@/lib/admin-format";
import { getFocusableElements } from "@/lib/focus-trap";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Card({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={cx("rounded-2xl border", className)} style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--card-border)", ...style }}>
      {children}
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: string; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-2 font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>{eyebrow}</div>}
        <h1 className="font-display text-2xl font-black uppercase leading-none tracking-[-0.02em] sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm" style={{ color: "var(--text-muted)" }}>{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "destructive";

const BUTTON_STYLES: Record<ButtonVariant, CSSProperties> = {
  primary: { backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)", borderColor: "transparent" },
  secondary: { backgroundColor: "var(--card-bg)", color: "var(--foreground)", borderColor: "var(--card-border)" },
  ghost: { backgroundColor: "transparent", color: "var(--foreground)", borderColor: "transparent" },
  danger: { backgroundColor: "transparent", color: "var(--admin-danger)", borderColor: "color-mix(in srgb, var(--admin-danger) 40%, transparent)" },
  destructive: { backgroundColor: "var(--admin-danger)", color: "var(--background)", borderColor: "var(--admin-danger)" },
};

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  icon,
  className,
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md"; loading?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      className={cx(
        "inline-flex items-center justify-center gap-2 rounded-xl border font-semibold transition-[filter,background-color,border-color] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60",
        size === "sm" ? "px-3 py-1.5 text-xs" : "px-4 py-2.5 text-sm",
        className,
      )}
      style={BUTTON_STYLES[variant]}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

export function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <span aria-hidden className={cx("inline-block animate-spin rounded-full border-2 border-current border-t-transparent", className)} />;
}

const FIELD_CLASS =
  "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-[var(--brand-accent)] disabled:opacity-60";
const FIELD_STYLE: CSSProperties = { borderColor: "var(--card-border)", backgroundColor: "var(--background)", color: "var(--foreground)" };

export function Field({ label, hint, optional, children, className }: { label: string; hint?: string; optional?: boolean; children: (id: string) => ReactNode; className?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
        {label}
        {optional && <span className="font-normal opacity-70"> ({ADMIN_STRINGS.FORM.OPTIONAL})</span>}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>{hint}</p>}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(FIELD_CLASS, props.className)} style={FIELD_STYLE} />;
}

export function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={cx(FIELD_CLASS, "pr-11", props.className)} style={FIELD_STYLE} />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? ADMIN_STRINGS.PASSWORD.HIDE : ADMIN_STRINGS.PASSWORD.SHOW}
        aria-pressed={visible}
        aria-controls={props.id}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl transition-colors hover:text-[var(--foreground)]"
        style={{ color: "var(--text-muted)" }}
      >
        <Icon aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(FIELD_CLASS, "resize-y", props.className)} style={FIELD_STYLE} />;
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id?: string;
  value: string;
  onChange?: (event: { target: { value: string } }) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
}

const MENU_GAP = 6;
const MENU_MAX_HEIGHT = 288;
const MENU_MIN_HEIGHT = 120;
const MENU_ROW_HEIGHT = 40;
const TYPEAHEAD_RESET_MS = 600;
const OPEN_KEYS = ["ArrowDown", "ArrowUp", "Enter", " "];

export function Select({ id, value, onChange, options, placeholder, disabled, required, className, ...aria }: SelectProps) {
  const fallbackId = useId();
  const triggerId = id ?? fallbackId;
  const listId = `${triggerId}-list`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [position, setPosition] = useState<CSSProperties>({});

  const items: SelectOption[] = placeholder !== undefined ? [{ value: "", label: placeholder }, ...options] : [...options];
  const selectedIndex = items.findIndex((item) => item.value === value);
  const selected = selectedIndex >= 0 ? items[selectedIndex] : null;
  const showsPlaceholder = !selected || selected.value === "";

  const place = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom - MENU_GAP;
    const above = rect.top - MENU_GAP;
    const wanted = Math.min(MENU_MAX_HEIGHT, items.length * MENU_ROW_HEIGHT);
    const flip = below < wanted && above > below;
    setPosition({
      left: rect.left,
      width: rect.width,
      maxHeight: Math.min(MENU_MAX_HEIGHT, Math.max(flip ? above : below, MENU_MIN_HEIGHT)),
      ...(flip ? { bottom: window.innerHeight - rect.top + MENU_GAP } : { top: rect.bottom + MENU_GAP }),
    });
  };

  const openMenu = () => {
    if (disabled) return;
    place();
    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  };

  const close = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (item.value !== value) onChange?.({ target: { value: item.value } });
    close();
  };

  const placeRef = useRef(place);
  useLayoutEffect(() => {
    placeRef.current = place;
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || listRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onMove = () => placeRef.current();
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onMove);
    window.addEventListener("scroll", onMove, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onMove);
      window.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const typeahead = (key: string) => {
    const now = Date.now();
    typed.current = { text: now - typed.current.at > TYPEAHEAD_RESET_MS ? key : typed.current.text + key, at: now };
    const match = items.findIndex((item) => item.label.toLowerCase().startsWith(typed.current.text.toLowerCase()));
    if (match >= 0) setActive(match);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const last = items.length - 1;
    if (!open) {
      if (OPEN_KEYS.includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(last, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(last);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key.length === 1) {
      typeahead(event.key);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-required={required || undefined}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cx(FIELD_CLASS, "flex cursor-pointer items-center justify-between gap-2 text-left disabled:cursor-not-allowed", className)}
        style={open ? { ...FIELD_STYLE, borderColor: "var(--brand-accent)" } : FIELD_STYLE}
        {...aria}
      >
        <span className="min-w-0 truncate" style={showsPlaceholder ? { color: "var(--text-muted)" } : undefined}>
          {selected?.label ?? placeholder ?? ""}
        </span>
        <ChevronDown aria-hidden className={cx("h-4 w-4 shrink-0 transition-transform duration-200", open && "rotate-180")} style={{ color: "var(--text-muted)" }} />
      </button>
      {open &&
        createPortal(
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-labelledby={triggerId}
            className="no-scrollbar fixed z-[120] overflow-y-auto overscroll-contain rounded-xl border p-1 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.45)]"
            style={{ ...position, backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
          >
            {items.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <li
                  key={item.value || index}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerEnter={() => setActive(index)}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(index)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors"
                  style={{
                    backgroundColor: index === active ? "color-mix(in srgb, var(--foreground) 8%, transparent)" : "transparent",
                    color: isSelected ? "var(--accent-ink)" : item.value === "" ? "var(--text-muted)" : undefined,
                    fontWeight: isSelected ? 600 : undefined,
                  }}
                >
                  <span className="min-w-0 truncate">{item.label}</span>
                  {isSelected && <Check aria-hidden className="h-4 w-4 shrink-0" />}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </>
  );
}

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold", className)} style={toneStyle(tone)}>
      {children}
    </span>
  );
}

export function Avatar({ name, url, size = 32 }: { name: string | null | undefined; url?: string | null; size?: number }) {
  const style: CSSProperties = { width: size, height: size, fontSize: Math.max(10, size * 0.38) };
  if (url) {
    return <span className="inline-block shrink-0 rounded-full bg-cover bg-center" style={{ ...style, backgroundImage: `url(${url})` }} role="img" aria-label={name ?? ""} />;
  }
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center rounded-full font-bold"
      style={{ ...style, backgroundColor: "rgba(var(--brand-accent-rgb), 0.16)", color: "var(--accent-ink)" }}
    >
      {initials(name)}
    </span>
  );
}

export function ProgressBar({ percent, className }: { percent: number; className?: string }) {
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full", className)} style={{ backgroundColor: "var(--card-border)" }} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, percent))}%`, backgroundColor: "var(--brand-accent)" }} />
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("animate-pulse rounded-xl", className)} style={{ backgroundColor: "var(--card-bg)" }} />;
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-12 text-center" style={{ borderColor: "var(--card-border)" }}>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>{title}</p>
      {action}
    </div>
  );
}

export function ErrorNotice({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3 text-sm" style={{ borderColor: "color-mix(in srgb, var(--admin-danger) 40%, transparent)", color: "var(--admin-danger)" }}>
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span className="min-w-0 flex-1">{errorMessage(error)}</span>
      {onRetry && (
        <Button size="sm" onClick={onRetry}>
          {ADMIN_STRINGS.FORM.RETRY}
        </Button>
      )}
    </div>
  );
}

export function InlineError({ error }: { error: unknown }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm font-medium" style={{ color: "var(--admin-danger)" }}>
      {typeof error === "string" ? error : errorMessage(error)}
    </p>
  );
}

const DIALOG_SELECTOR = '[role="dialog"][aria-modal="true"]';
const FOCUSABLE = "input, select, textarea, button";

export function Modal({ open, onClose, title, children, footer, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();

  useLayoutEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const dialogs = document.querySelectorAll(DIALOG_SELECTOR);
      const isTopModal = dialogs[dialogs.length - 1] === panelRef.current;
      if (!isTopModal) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key === "Tab" && panelRef.current) {
        const focusable = getFocusableElements(panelRef.current);
        if (focusable.length === 0) {
          event.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const current = document.activeElement as HTMLElement | null;
        if (event.shiftKey) {
          if (!current || current === first || !panelRef.current.contains(current)) {
            event.preventDefault();
            last.focus();
          }
        } else if (!current || current === last || !panelRef.current.contains(current)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const previous = document.activeElement as HTMLElement | null;
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    const panel = panelRef.current;
    (panel?.querySelector<HTMLElement>("[data-autofocus]") ?? panel?.querySelector<HTMLElement>(FOCUSABLE))?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      if (!document.querySelector(DIALOG_SELECTOR)) document.documentElement.style.overflow = "";
      previous?.focus();
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" tabIndex={-1} aria-label={ADMIN_STRINGS.FORM.CLOSE} onClick={onClose} className="absolute inset-0 cursor-default bg-black/60" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cx("relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl border sm:rounded-3xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}
        style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)", color: "var(--foreground)" }}
      >
        <div className="flex items-center justify-between gap-4 border-b px-5 py-4" style={{ borderColor: "var(--card-border)" }}>
          <h2 id={titleId} className="text-base font-bold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={ADMIN_STRINGS.FORM.CLOSE} className="flex h-8 w-8 items-center justify-center rounded-full border" style={{ borderColor: "var(--card-border)" }}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t px-5 py-4" style={{ borderColor: "var(--card-border)" }}>{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

interface ConfirmDialogProps {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  onConfirm: () => Promise<unknown> | void;
  onClose: () => void;
  tone?: "danger";
  confirmText?: string;
  confirmDisabled?: boolean;
  loading?: boolean;
  error?: unknown;
  children?: ReactNode;
}

export function ConfirmDialog({ title, description, confirmLabel, onConfirm, onClose, tone = "danger", confirmText, confirmDisabled = false, loading = false, error, children }: ConfirmDialogProps) {
  const [typed, setTyped] = useState("");
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const formId = useId();
  const textId = useId();
  const hintId = useId();
  const descriptionId = useId();
  const busy = pending || loading;
  const matched = confirmText === undefined || matchesConfirmText(typed, confirmText);
  const mismatch = typed.length > 0 && !matched;

  const confirm = async () => {
    if (!matched || confirmDisabled || busy) return;
    setPending(true);
    setFailure(null);
    try {
      await onConfirm();
    } catch (caught) {
      setFailure(caught);
    } finally {
      setPending(false);
    }
  };

  return (
    <Modal
      open
      onClose={busy ? () => undefined : onClose}
      title={title}
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            {ADMIN_STRINGS.FORM.CANCEL}
          </Button>
          <Button type="submit" form={formId} variant={tone === "danger" ? "destructive" : "primary"} loading={busy} disabled={!matched || confirmDisabled}>
            {busy ? ADMIN_STRINGS.CONFIRM.WORKING : confirmLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        aria-describedby={descriptionId}
        onSubmit={(event) => {
          event.preventDefault();
          void confirm();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={toneStyle("danger")}>
            <AlertTriangle aria-hidden className="h-4 w-4" />
          </span>
          <div id={descriptionId} className="min-w-0 pt-1.5 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
            {description}
          </div>
        </div>
        {children}
        {confirmText !== undefined && (
          <div>
            <label htmlFor={textId} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
              {ADMIN_STRINGS.CONFIRM.TYPE_PREFIX}{" "}
              <code className="rounded-md px-1.5 py-0.5 font-mono text-xs" style={toneStyle("danger")}>{confirmText}</code>{" "}
              {ADMIN_STRINGS.CONFIRM.TYPE_SUFFIX}
            </label>
            <Input
              id={textId}
              data-autofocus
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              aria-invalid={mismatch}
              aria-describedby={mismatch ? hintId : undefined}
            />
            {mismatch && (
              <p id={hintId} className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                {ADMIN_STRINGS.CONFIRM.MISMATCH}
              </p>
            )}
          </div>
        )}
        <InlineError error={failure ?? error} />
      </form>
    </Modal>
  );
}

export function AccessDenied() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center" style={{ borderColor: "var(--card-border)" }}>
      <span className="flex h-11 w-11 items-center justify-center rounded-full" style={toneStyle("muted")}>
        <Lock aria-hidden className="h-5 w-5" />
      </span>
      <h1 className="text-base font-bold">{ADMIN_STRINGS.ACCESS.DENIED_TITLE}</h1>
      <p className="max-w-sm text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.ACCESS.DENIED_TEXT}</p>
      <Link href={ADMIN_ROUTES.ROOT} className="mt-2 text-sm font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
        {ADMIN_STRINGS.ACCESS.BACK_HOME}
      </Link>
    </div>
  );
}

export function StatCard({ label, value, tone, href }: { label: string; value: number | string; tone?: Tone; href?: string }) {
  const body = (
    <Card className="h-full p-4 transition-colors sm:p-5">
      <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{label}</p>
      <p className="mt-2 font-display text-3xl font-black tabular-nums" style={{ color: tone ? toneStyle(tone).color : "var(--foreground)" }}>
        {value}
      </p>
    </Card>
  );
  return href ? (
    <Link href={href} className="block rounded-2xl transition-all hover:brightness-110">
      {body}
    </Link>
  ) : (
    body
  );
}
