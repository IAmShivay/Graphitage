"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, HTTP_STATUS, NAV_STRINGS } from "@/constants/index";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { logout } from "@/redux/features/auth/authSlice";
import { isStaffRole } from "@/lib/admin-format";
import { useLoginMutation } from "@/redux/services/authApi";
import { useSessionRestore } from "./auth-gate";
import { Button, Field, InlineError, Input, PasswordInput } from "./ui";

function safeNext(value: string | null) {
  return value && value.startsWith(ADMIN_ROUTES.ROOT) && !value.startsWith(ADMIN_ROUTES.LOGIN) && !value.startsWith(ADMIN_ROUTES.PROTOCOL_RELATIVE) ? value : ADMIN_ROUTES.ROOT;
}

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const dispatch = useAppDispatch();
  const status = useSessionRestore();
  const user = useAppSelector((state) => state.auth.user);
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const next = safeNext(params.get(ADMIN_ROUTES.NEXT_PARAM));

  useEffect(() => {
    if (status === "authenticated" && user && isStaffRole(user.role)) router.replace(next);
  }, [status, user, router, next]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    try {
      const result = await login({ email: email.trim(), password }).unwrap();
      if (!isStaffRole(result.user.role)) {
        dispatch(logout());
        setError(ADMIN_STRINGS.LOGIN.CLIENT_ONLY);
        return;
      }
      router.replace(next);
    } catch (caught) {
      const code = (caught as { status?: number | string }).status;
      setError(code === HTTP_STATUS.UNAUTHORIZED || code === HTTP_STATUS.BAD_REQUEST ? ADMIN_STRINGS.LOGIN.FAILED : ADMIN_STRINGS.LOGIN.UNAVAILABLE);
    }
  };

  return (
    <div className="flex min-h-svh items-center justify-center px-5 py-10" style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}>
      <div aria-hidden className="grain pointer-events-none fixed inset-0" />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg font-display text-sm font-black" style={{ backgroundColor: "var(--brand-accent)", color: "var(--brand-contrast)" }}>
            G
          </span>
          <span className="font-display text-base font-extrabold tracking-widest">{NAV_STRINGS.BRAND_NAME}</span>
        </div>
        <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[-0.02em]">{ADMIN_STRINGS.LOGIN.TITLE}</h1>
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.LOGIN.SUBTITLE}</p>

        <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
          <Field label={ADMIN_STRINGS.LOGIN.EMAIL}>
            {(id) => <Input id={id} type="email" autoComplete="email" inputMode="email" required value={email} onChange={(event) => setEmail(event.target.value)} />}
          </Field>
          <Field label={ADMIN_STRINGS.LOGIN.PASSWORD}>
            {(id) => <PasswordInput id={id} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />}
          </Field>
          <InlineError error={error} />
          <Button type="submit" variant="primary" loading={isLoading} disabled={!email || !password} className="mt-2 w-full py-3" icon={<ArrowRight className="h-4 w-4" />}>
            {isLoading ? ADMIN_STRINGS.LOGIN.SUBMITTING : ADMIN_STRINGS.LOGIN.SUBMIT}
          </Button>
        </form>
        <p className="mt-6 text-xs" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.LOGIN.FORGOT}</p>
      </div>
    </div>
  );
}
