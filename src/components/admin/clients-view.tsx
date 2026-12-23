"use client";

import { useDeferredValue, useState, type FormEvent, type ReactNode } from "react";
import { Building2, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { ADMIN_STRINGS, BOOKING_STRINGS, PERMISSIONS } from "@/constants/index";
import { emptyToNull } from "@/lib/admin-format";
import { useCreateClientMutation, useDeleteClientMutation, useGetClientQuery, useGetClientsQuery, useUpdateClientMutation } from "@/redux/services/workspaceApi";
import type { Client } from "@/lib/workspace-types";
import { AccessDenied, Button, Card, ConfirmDialog, EmptyState, ErrorNotice, Field, InlineError, Input, Modal, PageHeader, Skeleton, Textarea } from "./ui";
import { usePermissions } from "./use-permissions";

const PAGE_SIZE = 100;
const EMAIL_PATTERN = BOOKING_STRINGS.EMAIL_PATTERN;

function LoadedClientForm({ client, onClose }: { client: Client; onClose: () => void }) {
  const { data, isLoading } = useGetClientQuery(client.id);
  if (isLoading) {
    return (
      <Modal open onClose={onClose} title={ADMIN_STRINGS.CLIENTS.EDIT}>
        <Skeleton className="h-72" />
      </Modal>
    );
  }
  return <ClientForm client={data ?? client} onClose={onClose} />;
}

function ClientForm({ client, onClose }: { client?: Client; onClose: () => void }) {
  const [createClient, createState] = useCreateClientMutation();
  const [updateClient, updateState] = useUpdateClientMutation();
  const { isLoading, error } = client ? updateState : createState;
  const [form, setForm] = useState({
    name: client?.name ?? "",
    contactName: client?.contactName ?? "",
    contactEmail: client?.contactEmail ?? "",
    phone: client?.phone ?? "",
    country: client?.country ?? "",
    notes: client?.notes ?? "",
  });
  const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body = {
      name: form.name.trim(),
      contactName: emptyToNull(form.contactName),
      contactEmail: form.contactEmail.trim(),
      phone: emptyToNull(form.phone),
      country: emptyToNull(form.country),
      notes: emptyToNull(form.notes),
    };
    if (client) await updateClient({ id: client.id, body }).unwrap();
    else await createClient(body).unwrap();
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={client ? ADMIN_STRINGS.CLIENTS.EDIT : ADMIN_STRINGS.CLIENTS.NEW}
      footer={
        <>
          <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CANCEL}</Button>
          <Button type="submit" form="client-form" variant="primary" loading={isLoading} disabled={form.name.trim().length < 2 || !EMAIL_PATTERN.test(form.contactEmail.trim())}>
            {client ? ADMIN_STRINGS.FORM.SAVE : ADMIN_STRINGS.CLIENTS.CREATE}
          </Button>
        </>
      }
    >
      <form id="client-form" onSubmit={(event) => void submit(event).catch(() => undefined)} className="grid gap-4 sm:grid-cols-2">
        <Field label={ADMIN_STRINGS.CLIENTS.NAME} className="sm:col-span-2">{(id) => <Input id={id} required value={form.name} onChange={(event) => set("name")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.CLIENTS.CONTACT} optional>{(id) => <Input id={id} value={form.contactName} onChange={(event) => set("contactName")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.CLIENTS.CONTACT_EMAIL} hint={ADMIN_STRINGS.CLIENTS.CONTACT_EMAIL_HINT}>{(id) => <Input id={id} type="email" required value={form.contactEmail} onChange={(event) => set("contactEmail")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.CLIENTS.PHONE} optional>{(id) => <Input id={id} type="tel" value={form.phone} onChange={(event) => set("phone")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.CLIENTS.COUNTRY} optional hint={ADMIN_STRINGS.CLIENTS.COUNTRY_HINT}>
          {(id) => <Input id={id} maxLength={2} value={form.country} onChange={(event) => set("country")(event.target.value.toUpperCase())} />}
        </Field>
        <Field label={ADMIN_STRINGS.CLIENTS.NOTES} optional className="sm:col-span-2">{(id) => <Textarea id={id} rows={3} value={form.notes} onChange={(event) => set("notes")(event.target.value)} />}</Field>
        <div className="sm:col-span-2">
          <InlineError error={error} />
        </div>
      </form>
    </Modal>
  );
}

function IconAction({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:bg-[var(--background)]"
      style={{ borderColor: "var(--card-border)", color: danger ? "var(--admin-danger)" : "var(--text-muted)" }}
    >
      {children}
    </button>
  );
}

export function ClientsView() {
  const { can } = usePermissions();
  if (!can(PERMISSIONS.CLIENTS_VIEW)) return <AccessDenied />;
  return <ClientsList canManage={can(PERMISSIONS.CLIENTS_MANAGE)} canDelete={can(PERMISSIONS.CLIENTS_DELETE)} />;
}

function ClientsList({ canManage, canDelete }: { canManage: boolean; canDelete: boolean }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Client | "new" | null>(null);
  const [removing, setRemoving] = useState<Client | null>(null);
  const [deleteClient] = useDeleteClientMutation();
  const query = useDeferredValue(search);
  const { data, isLoading, error, refetch } = useGetClientsQuery({ search: query, limit: PAGE_SIZE });

  return (
    <>
      <PageHeader
        title={ADMIN_STRINGS.CLIENTS.TITLE}
        subtitle={ADMIN_STRINGS.CLIENTS.SUBTITLE}
        actions={
          canManage && (
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setEditing("new")}>
              {ADMIN_STRINGS.CLIENTS.NEW}
            </Button>
          )
        }
      />
      <div className="relative mb-4 max-w-sm">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
        <Input
          aria-label={ADMIN_STRINGS.CLIENTS.SEARCH}
          placeholder={ADMIN_STRINGS.CLIENTS.SEARCH}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className={search ? "pl-9 pr-9" : "pl-9"}
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label={ADMIN_STRINGS.FORM.CLEAR_SEARCH}
            className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg hover:bg-[var(--card-bg)]"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : data?.data.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.data.map((client) => (
            <Card key={client.id} className="flex items-start gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(var(--brand-accent-rgb), 0.12)", color: "var(--accent-ink)" }}>
                <Building2 className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{client.name}</p>
                <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>
                  {[client.contactName, client.contactEmail].filter(Boolean).join(" · ") || "–"}
                </p>
                <p className="mt-2 text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>
                  {ADMIN_STRINGS.CLIENTS.PROJECTS(client.projectCount ?? 0)}
                  {client.country ? ` · ${client.country}` : ""}
                </p>
              </div>
              {(canManage || canDelete) && (
                <div role="group" aria-label={ADMIN_STRINGS.CLIENTS.ACTIONS(client.name)} className="flex shrink-0 gap-1">
                  {canManage && (
                    <IconAction label={`${ADMIN_STRINGS.CLIENTS.EDIT} ${client.name}`} onClick={() => setEditing(client)}>
                      <Pencil className="h-3.5 w-3.5" />
                    </IconAction>
                  )}
                  {canDelete && (
                    <IconAction label={`${ADMIN_STRINGS.CLIENTS.DELETE} ${client.name}`} onClick={() => setRemoving(client)} danger>
                      <Trash2 className="h-3.5 w-3.5" />
                    </IconAction>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title={ADMIN_STRINGS.CLIENTS.EMPTY} />
      )}
      {editing === "new" && <ClientForm onClose={() => setEditing(null)} />}
      {editing && editing !== "new" && <LoadedClientForm client={editing} onClose={() => setEditing(null)} />}
      {removing && (
        <ConfirmDialog
          title={ADMIN_STRINGS.CLIENTS.DELETE_TITLE}
          description={ADMIN_STRINGS.CLIENTS.DELETE_TEXT(removing.name)}
          confirmLabel={ADMIN_STRINGS.CLIENTS.DELETE}
          confirmText={removing.name}
          onConfirm={async () => {
            await deleteClient(removing.id).unwrap();
            setRemoving(null);
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
