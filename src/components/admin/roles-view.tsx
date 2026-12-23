"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import { Eye, Lock, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { ADMIN_ROLE, ADMIN_STRINGS, CLIENT_ROLE, PERMISSION_DETAILS, PERMISSION_GROUPS, PERMISSIONS, ROLE_LIMITS } from "@/constants/index";
import { emptyToNull } from "@/lib/admin-format";
import { useCreateRoleMutation, useDeleteRoleMutation, useGetPermissionCatalogQuery, useGetRolesQuery, useUpdateRoleMutation } from "@/redux/services/workspaceApi";
import type { Role } from "@/lib/workspace-types";
import { AccessDenied, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNotice, Field, InlineError, Input, Modal, PageHeader, Select, Skeleton, Textarea, cx } from "./ui";
import { usePermissions } from "./use-permissions";
import { useAssignableRoles } from "./use-roles";

const R = ADMIN_STRINGS.ROLES;
const ALL_PERMISSION_KEYS: string[] = Object.values(PERMISSIONS);

interface Group {
  key: string;
  label: string;
  permissions: string[];
}

function buildGroups(catalog: string[]): Group[] {
  const known = new Set(catalog);
  const grouped = PERMISSION_GROUPS.map((group) => ({ key: group.key, label: group.label, permissions: group.permissions.filter((key) => known.has(key)) })).filter(
    (group) => group.permissions.length > 0,
  );
  const placed = new Set(grouped.flatMap((group) => group.permissions));
  const leftovers = catalog.filter((key) => !placed.has(key));
  return leftovers.length ? [...grouped, { key: R.OTHER_GROUP, label: R.OTHER_GROUP, permissions: leftovers }] : grouped;
}

function lockedNote(role: Role) {
  if (role.key === ADMIN_ROLE) return R.ADMIN_LOCKED;
  if (role.key === CLIENT_ROLE || !role.isStaff) return R.CLIENT_LOCKED;
  if (role.isSystem) return R.SYSTEM_NOTE;
  return null;
}

function effectivePermissions(role: Role, catalog: string[]) {
  return role.key === ADMIN_ROLE ? catalog : role.permissions;
}

function PermissionMatrix({
  groups,
  selected,
  onChange,
  readOnly,
  grantable,
}: {
  groups: Group[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  readOnly: boolean;
  grantable: (key: string) => boolean;
}) {
  const baseId = useId();
  const toggle = (key: string) => {
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-4">
      {groups.map((group) => {
        const available = group.permissions.filter((key) => selected.has(key) || grantable(key));
        const allOn = available.length > 0 && available.every((key) => selected.has(key));
        const setAll = () => {
          const next = new Set(selected);
          for (const key of group.permissions) {
            if (allOn) next.delete(key);
            else if (grantable(key)) next.add(key);
          }
          onChange(next);
        };
        const legendId = `${baseId}-${group.key}`;
        return (
          <fieldset key={group.key} aria-labelledby={legendId} className="rounded-2xl border" style={{ borderColor: "var(--card-border)" }}>
            <div className="flex items-center justify-between gap-3 border-b px-4 py-2.5" style={{ borderColor: "var(--card-border)" }}>
              <span id={legendId} className="text-sm font-bold">
                {group.label}
              </span>
              {!readOnly && available.length > 0 && (
                <button type="button" onClick={setAll} className="text-xs font-semibold hover:underline" style={{ color: "var(--accent-ink)" }}>
                  {allOn ? R.CLEAR_ALL : R.SELECT_ALL}
                  <span className="sr-only"> {group.label}</span>
                </button>
              )}
            </div>
            <ul>
              {group.permissions.map((key) => {
                const detail = PERMISSION_DETAILS[key];
                const checked = selected.has(key);
                const blocked = !checked && !grantable(key);
                const inputId = `${baseId}-${key}`;
                const descriptionId = `${inputId}-description`;
                return (
                  <li key={key} className="border-t first:border-t-0" style={{ borderColor: "var(--card-border)" }}>
                    <label htmlFor={inputId} className={cx("flex gap-3 px-4 py-3", readOnly || blocked ? "cursor-default" : "cursor-pointer")}>
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={checked}
                        disabled={readOnly || blocked}
                        onChange={() => toggle(key)}
                        aria-describedby={descriptionId}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--brand-accent)]"
                      />
                      <span className="min-w-0">
                        <span className={cx("block text-sm font-semibold", blocked && "opacity-60")}>{detail?.label ?? key}</span>
                        <span id={descriptionId} className="mt-0.5 block text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                          {detail?.description ?? key}
                          {blocked && !readOnly ? ` ${R.NOT_GRANTABLE}` : ""}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        );
      })}
    </div>
  );
}

function RoleForm({ role, catalog, onClose }: { role?: Role; catalog: string[]; onClose: () => void }) {
  const { can } = usePermissions();
  const [createRole, createState] = useCreateRoleMutation();
  const [updateRole, updateState] = useUpdateRoleMutation();
  const state = role ? updateState : createState;
  const readOnly = Boolean(role?.locked);
  const groups = useMemo(() => buildGroups(catalog), [catalog]);
  const [name, setName] = useState(role?.name ?? "");
  const [description, setDescription] = useState(role?.description ?? "");
  const [selected, setSelected] = useState(() => new Set(role ? effectivePermissions(role, catalog) : []));
  const note = role ? lockedNote(role) : null;
  const trimmed = name.trim();
  const valid = trimmed.length >= ROLE_LIMITS.NAME_MIN && trimmed.length <= ROLE_LIMITS.NAME_MAX;
  const title = readOnly ? R.VIEW : role ? R.EDIT : R.NEW;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (readOnly || !valid) return;
    const body = { name: trimmed, description: emptyToNull(description), permissions: catalog.filter((key) => selected.has(key)) };
    if (role) await updateRole({ id: role.id, body }).unwrap();
    else await createRole(body).unwrap();
    onClose();
  };

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={role ? `${title}: ${role.name}` : title}
      footer={
        readOnly ? (
          <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CLOSE}</Button>
        ) : (
          <>
            <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CANCEL}</Button>
            <Button type="submit" form="role-form" variant="primary" loading={state.isLoading} disabled={!valid}>
              {role ? R.SAVE : R.CREATE}
            </Button>
          </>
        )
      }
    >
      <form id="role-form" onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-5">
        {note && (
          <p className="flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)", color: "var(--text-muted)" }}>
            {readOnly ? <Lock aria-hidden className="mt-0.5 h-4 w-4 shrink-0" /> : <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />}
            <span>{note}</span>
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={R.NAME}>{(id) => <Input id={id} required maxLength={ROLE_LIMITS.NAME_MAX} disabled={readOnly} value={name} onChange={(event) => setName(event.target.value)} />}</Field>
          <Field label={R.DESCRIPTION} optional className="sm:col-span-2">
            {(id) => <Textarea id={id} rows={2} maxLength={ROLE_LIMITS.DESCRIPTION_MAX} disabled={readOnly} value={description} onChange={(event) => setDescription(event.target.value)} />}
          </Field>
        </div>
        <section aria-label={R.PERMISSIONS}>
          <h3 className="mb-3 text-sm font-bold">{R.PERMISSIONS}</h3>
          <PermissionMatrix groups={groups} selected={selected} onChange={setSelected} readOnly={readOnly} grantable={can} />
        </section>
        <InlineError error={state.error} />
      </form>
    </Modal>
  );
}

function DeleteRole({ role, onClose }: { role: Role; onClose: () => void }) {
  const [deleteRole] = useDeleteRoleMutation();
  const { roles, canAssign } = useAssignableRoles();
  const [reassignTo, setReassignTo] = useState("");
  const selectId = useId();
  const needsReassign = role.memberCount > 0;
  const targets = roles.filter((option) => option.id !== role.id && canAssign(option)).map((option) => ({ value: option.key, label: option.name }));

  return (
    <ConfirmDialog
      title={R.DELETE_TITLE}
      description={R.DELETE_TEXT(role.name)}
      confirmLabel={R.DELETE}
      confirmText={role.name}
      confirmDisabled={needsReassign && !reassignTo}
      onConfirm={async () => {
        await deleteRole({ id: role.id, reassignTo: needsReassign ? reassignTo : undefined }).unwrap();
        onClose();
      }}
      onClose={onClose}
    >
      {needsReassign && (
        <div>
          <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            {R.REASSIGN}
          </label>
          <Select id={selectId} required value={reassignTo} onChange={(event) => setReassignTo(event.target.value)} options={targets} placeholder={R.REASSIGN_PLACEHOLDER} />
          <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>{R.REASSIGN_HINT(role.memberCount)}</p>
        </div>
      )}
    </ConfirmDialog>
  );
}

function RoleRow({ role, catalogSize, onOpen, onDelete }: { role: Role; catalogSize: number; onOpen: () => void; onDelete?: () => void }) {
  const count = role.key === ADMIN_ROLE ? null : role.permissions.length;
  return (
    <li className="flex flex-col gap-3 border-b px-4 py-4 last:border-b-0 sm:flex-row sm:items-center" style={{ borderColor: "var(--card-border)" }}>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-bold">{role.name}</h2>
          {role.isSystem && <Badge tone="muted">{R.SYSTEM}</Badge>}
          {role.locked && (
            <Badge tone="warning">
              <Lock aria-hidden className="h-3 w-3" />
              {R.LOCKED}
            </Badge>
          )}
        </div>
        {role.description && <p className="mt-1 text-sm" style={{ color: "var(--text-muted)" }}>{role.description}</p>}
        <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
          {R.MEMBERS(role.memberCount)}
          {role.isStaff && ` · ${count === null ? R.ALL_PERMISSIONS : R.PERMISSION_COUNT(count, catalogSize)}`}
        </p>
      </div>
      <div role="group" aria-label={R.ACTIONS(role.name)} className="flex shrink-0 gap-2">
        <Button size="sm" icon={role.locked ? <Eye className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />} onClick={onOpen} aria-label={`${role.locked ? ADMIN_STRINGS.FORM.VIEW : ADMIN_STRINGS.FORM.EDIT} ${role.name}`}>
          {role.locked ? ADMIN_STRINGS.FORM.VIEW : ADMIN_STRINGS.FORM.EDIT}
        </Button>
        {onDelete && (
          <Button size="sm" variant="danger" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={onDelete} aria-label={`${R.DELETE} ${role.name}`}>
            {ADMIN_STRINGS.FORM.DELETE}
          </Button>
        )}
      </div>
    </li>
  );
}

function RolesManager() {
  const { data: roles, isLoading, error, refetch } = useGetRolesQuery();
  const { data: catalogData } = useGetPermissionCatalogQuery();
  const catalog = catalogData ?? ALL_PERMISSION_KEYS;
  const [editing, setEditing] = useState<Role | "new" | null>(null);
  const [removing, setRemoving] = useState<Role | null>(null);

  return (
    <>
      <PageHeader
        eyebrow={ADMIN_STRINGS.SETTINGS.EYEBROW}
        title={R.TITLE}
        subtitle={R.SUBTITLE}
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setEditing("new")}>
            {R.NEW}
          </Button>
        }
      />
      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-72" />
      ) : roles?.length ? (
        <Card className="max-w-4xl overflow-hidden">
          <ul>
            {roles.map((role) => (
              <RoleRow
                key={role.id}
                role={role}
                catalogSize={catalog.length}
                onOpen={() => setEditing(role)}
                onDelete={role.isSystem || role.locked ? undefined : () => setRemoving(role)}
              />
            ))}
          </ul>
        </Card>
      ) : (
        <EmptyState title={R.EMPTY} />
      )}
      {editing && <RoleForm role={editing === "new" ? undefined : editing} catalog={catalog} onClose={() => setEditing(null)} />}
      {removing && <DeleteRole role={removing} onClose={() => setRemoving(null)} />}
    </>
  );
}

export function RolesView() {
  const { can } = usePermissions();
  if (!can(PERMISSIONS.ROLES_MANAGE)) return <AccessDenied />;
  return <RolesManager />;
}
