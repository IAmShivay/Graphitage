import { ADMIN_STRINGS, CLIENT_ROLE, DATE_LOCALE, DEFAULT_CURRENCY, HTTP_STATUS, MONEY_LOCALES, TONE_STYLES, type Tone } from '@/constants/index';

interface Option {
  readonly value: string;
  readonly label: string;
  readonly tone?: string;
}

const DAY_MS = 86_400_000;
const RELATIVE_STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31_536_000],
  ['month', 2_592_000],
  ['week', 604_800],
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
];

export const labelFor = (options: readonly Option[], value: string | null | undefined) =>
  options.find((option) => option.value === value)?.label ?? value ?? '';

export const toneFor = (options: readonly Option[], value: string | null | undefined): Tone =>
  (options.find((option) => option.value === value)?.tone as Tone | undefined) ?? 'neutral';

export const toneStyle = (tone: Tone) => TONE_STYLES[tone];

export function formatDate(value: string | null | undefined) {
  if (!value) return '';
  const date = value.length === 10 ? new Date(`${value}T00:00:00`) : new Date(value);
  return date.toLocaleDateString(DATE_LOCALE, { day: 'numeric', month: 'short', year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
}

export function relativeTime(value: string) {
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const format = new Intl.RelativeTimeFormat(DATE_LOCALE, { numeric: 'auto' });
  for (const [unit, size] of RELATIVE_STEPS) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
  }
  return format.format(0, 'minute');
}

export function isOverdue(dueDate: string | null | undefined, finished = false) {
  if (!dueDate || finished) return false;
  return new Date(`${dueDate}T00:00:00`).getTime() + DAY_MS <= Date.now();
}

export function initials(name: string | null | undefined) {
  return (name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return ADMIN_STRINGS.HOME.GREETING_MORNING;
  if (hour < 17) return ADMIN_STRINGS.HOME.GREETING_AFTERNOON;
  return ADMIN_STRINGS.HOME.GREETING_EVENING;
}

export function errorMessage(error: unknown) {
  if (!error || typeof error !== 'object') return ADMIN_STRINGS.FORM.GENERIC_ERROR;
  const { status, data } = error as { status?: number | string; data?: { message?: string } };
  if (data?.message) return data.message;
  if (status === HTTP_STATUS.FORBIDDEN) return ADMIN_STRINGS.FORM.FORBIDDEN;
  return ADMIN_STRINGS.FORM.GENERIC_ERROR;
}

export const formatMoney = (amount: string | null, currency: string | null) => {
  if (!amount) return '';
  const code = currency ?? DEFAULT_CURRENCY;
  return new Intl.NumberFormat(MONEY_LOCALES[code] ?? DATE_LOCALE, {
    style: 'currency',
    currency: code,
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

export const emptyToNull = (value: string) => (value.trim() === '' ? null : value.trim());

export const isStaffRole = (role: string | null | undefined) => Boolean(role) && role !== CLIENT_ROLE;

export const matchesConfirmText = (typed: string, expected: string) => typed.trim() === expected.trim();
