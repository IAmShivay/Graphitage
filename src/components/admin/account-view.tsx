"use client";

import { useState, type FormEvent } from "react";
import { ADMIN_STRINGS } from "@/constants/index";
import { useChangePasswordMutation } from "@/redux/services/authApi";
import { isPasswordLengthValid, NewPasswordFields } from "./password-fields";
import { Avatar, Button, Card, Field, InlineError, PasswordInput, PageHeader } from "./ui";
import { usePermissions } from "./use-permissions";

export function AccountView() {
  const { user } = usePermissions();
  const [changePassword, { isLoading, error, isSuccess }] = useChangePasswordMutation();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [problem, setProblem] = useState<string | null>(null);
  const needsCurrent = !user?.mustChangePassword;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (form.next !== form.confirm) {
      setProblem(ADMIN_STRINGS.ACCOUNT.MISMATCH);
      return;
    }
    if (needsCurrent && form.next === form.current) {
      setProblem(ADMIN_STRINGS.ACCOUNT.SAME);
      return;
    }
    setProblem(null);
    await changePassword({ ...(needsCurrent ? { currentPassword: form.current } : {}), newPassword: form.next }).unwrap();
    setForm({ current: "", next: "", confirm: "" });
  };

  return (
    <>
      <PageHeader title={ADMIN_STRINGS.ACCOUNT.TITLE} subtitle={ADMIN_STRINGS.ACCOUNT.SUBTITLE} />
      <div className="grid max-w-3xl gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <Card className="flex items-center gap-4 p-5">
          <Avatar name={user?.name} url={user?.avatarUrl} size={52} />
          <div className="min-w-0">
            <p className="truncate font-bold">{user?.name}</p>
            <p className="truncate text-sm" style={{ color: "var(--text-muted)" }}>{user?.email}</p>
            <p className="mt-1 text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>{user?.roleName ?? user?.role}</p>
          </div>
        </Card>
        <Card className="p-5">
          <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-4">
            {needsCurrent && (
              <Field label={ADMIN_STRINGS.ACCOUNT.CURRENT}>{(id) => <PasswordInput id={id} autoComplete="current-password" value={form.current} onChange={(event) => setForm({ ...form, current: event.target.value })} />}</Field>
            )}
            <NewPasswordFields next={form.next} confirm={form.confirm} onNext={(next) => setForm({ ...form, next })} onConfirm={(confirm) => setForm({ ...form, confirm })} />
            <InlineError error={problem ?? error} />
            {isSuccess && !problem && (
              <p role="status" className="text-sm font-medium" style={{ color: "var(--admin-success)" }}>{ADMIN_STRINGS.ACCOUNT.SAVED}</p>
            )}
            <Button type="submit" variant="primary" loading={isLoading} disabled={(needsCurrent && !form.current) || !isPasswordLengthValid(form.next) || !form.confirm} className="self-start">
              {ADMIN_STRINGS.ACCOUNT.SAVE}
            </Button>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.ACCOUNT.FORGOT}</p>
          </form>
        </Card>
      </div>
    </>
  );
}
