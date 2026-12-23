"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, NAV_STRINGS } from "@/constants/index";
import { useAppSelector } from "@/redux/hooks";
import { useChangePasswordMutation, useLogoutUserMutation } from "@/redux/services/authApi";
import { isPasswordLengthValid, NewPasswordFields } from "./password-fields";
import { Button, InlineError } from "./ui";

export function PasswordSetup() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [changePassword, { isLoading, error }] = useChangePasswordMutation();
  const [logoutUser, logoutState] = useLogoutUserMutation();
  const [form, setForm] = useState({ next: "", confirm: "" });
  const [mismatch, setMismatch] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.next !== form.confirm) {
      setMismatch(true);
      return;
    }
    setMismatch(false);
    await changePassword({ newPassword: form.next }).unwrap();
  };

  const signOut = async () => {
    await logoutUser().unwrap().catch(() => undefined);
    router.replace(ADMIN_ROUTES.LOGIN);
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
        <h1 className="font-display text-3xl font-black uppercase leading-none tracking-[-0.02em]">{ADMIN_STRINGS.SETUP.TITLE}</h1>
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.SETUP.SUBTITLE}</p>
        {user && (
          <p className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
            {ADMIN_STRINGS.SETUP.SIGNED_IN_AS} <span className="font-semibold" style={{ color: "var(--foreground)" }}>{user.email}</span>
          </p>
        )}

        <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="mt-8 flex flex-col gap-4">
          <NewPasswordFields autoFocus next={form.next} confirm={form.confirm} onNext={(next) => setForm({ ...form, next })} onConfirm={(confirm) => setForm({ ...form, confirm })} />
          <InlineError error={mismatch ? ADMIN_STRINGS.ACCOUNT.MISMATCH : error} />
          <Button type="submit" variant="primary" loading={isLoading} disabled={!isPasswordLengthValid(form.next) || !form.confirm} className="mt-2 w-full py-3" icon={<ArrowRight className="h-4 w-4" />}>
            {ADMIN_STRINGS.SETUP.SUBMIT}
          </Button>
        </form>
        <button type="button" onClick={() => void signOut()} disabled={logoutState.isLoading} className="mt-6 text-sm hover:underline disabled:opacity-60" style={{ color: "var(--text-muted)" }}>
          {ADMIN_STRINGS.SETUP.SIGN_OUT}
        </button>
      </div>
    </div>
  );
}
