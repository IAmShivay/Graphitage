"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ADMIN_ROUTES, ADMIN_STRINGS, CURRENCY_OPTIONS, DEFAULT_CURRENCY, EMPLOYEE_STATUS_OPTIONS, PERMISSIONS, PRIORITY_OPTIONS, SERVICE_LINE_OPTIONS } from "@/constants/index";
import { emptyToNull } from "@/lib/admin-format";
import { useCreateProjectMutation, useGetClientsQuery, useGetEmployeesQuery, useUpdateProjectMutation } from "@/redux/services/workspaceApi";
import type { ProjectDetail, ProjectInput } from "@/lib/workspace-types";
import { Button, Field, InlineError, Input, Modal, Select, Textarea } from "./ui";
import { usePermissions } from "./use-permissions";
import { useStages } from "./use-stages";

const PEOPLE_LIMIT = 100;

interface ProjectFormProps {
  open: boolean;
  onClose: () => void;
  project?: ProjectDetail;
}

export function ProjectForm({ open, onClose, project }: ProjectFormProps) {
  const router = useRouter();
  const editing = Boolean(project);
  const { can } = usePermissions();
  const stages = useStages();
  const showBudget = can(PERMISSIONS.PROJECTS_VIEW_BUDGET);
  const { data: clients } = useGetClientsQuery({ limit: PEOPLE_LIMIT }, { skip: !open });
  const { data: people } = useGetEmployeesQuery({ limit: PEOPLE_LIMIT, status: EMPLOYEE_STATUS_OPTIONS[0].value }, { skip: !open });
  const [createProject, createState] = useCreateProjectMutation();
  const [updateProject, updateState] = useUpdateProjectMutation();
  const [form, setForm] = useState(() => ({
    name: project?.name ?? "",
    description: project?.description ?? "",
    clientId: project?.clientId ?? "",
    serviceLine: project?.serviceLine ?? "",
    status: project?.status ?? "",
    priority: project?.priority ?? PRIORITY_OPTIONS[1].value,
    ownerId: project?.ownerId ?? "",
    startDate: project?.startDate ?? "",
    dueDate: project?.dueDate ?? "",
    budgetAmount: project?.budgetAmount ? String(Number(project.budgetAmount)) : "",
    budgetCurrency: project?.budgetCurrency ?? DEFAULT_CURRENCY,
    memberIds: [] as string[],
  }));
  const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
  const toggleMember = (id: string) =>
    setForm((current) => ({ ...current, memberIds: current.memberIds.includes(id) ? current.memberIds.filter((m) => m !== id) : [...current.memberIds, id] }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body: ProjectInput = {
      name: form.name.trim(),
      description: emptyToNull(form.description),
      clientId: form.clientId || null,
      serviceLine: form.serviceLine || null,
      priority: form.priority,
      ownerId: form.ownerId || null,
      startDate: form.startDate || null,
      dueDate: form.dueDate || null,
      ...(showBudget ? { budgetAmount: form.budgetAmount ? Number(form.budgetAmount) : null, budgetCurrency: form.budgetAmount ? form.budgetCurrency : null } : {}),
    };
    if (editing && project) {
      await updateProject({ id: project.id, body: form.status ? { ...body, status: form.status } : body }).unwrap();
      onClose();
      return;
    }
    const created = await createProject({ ...body, memberIds: form.memberIds }).unwrap();
    onClose();
    router.push(ADMIN_ROUTES.project(created.id));
  };

  const state = editing ? updateState : createState;
  const selectedClient = clients?.data.find((client) => client.id === form.clientId);
  const clientHint = !form.clientId
    ? ADMIN_STRINGS.PROJECT.CLIENT_INTERNAL
    : selectedClient?.contactEmail
      ? ADMIN_STRINGS.PROJECT.CLIENT_TRACKS_WITH(selectedClient.contactEmail)
      : selectedClient
        ? ADMIN_STRINGS.PROJECT.CLIENT_NO_EMAIL
        : undefined;
  const clientOptions = clients?.data.map((client) => ({ value: client.id, label: client.name })) ?? [];
  const peopleOptions = people?.data.map((person) => ({ value: person.id, label: `${person.name} · ${person.designation}` })) ?? [];

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title={editing ? ADMIN_STRINGS.PROJECT.EDIT : ADMIN_STRINGS.PROJECTS.NEW}
      footer={
        <>
          <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CANCEL}</Button>
          <Button type="submit" form="project-form" variant="primary" loading={state.isLoading} disabled={form.name.trim().length < 2}>
            {editing ? ADMIN_STRINGS.FORM.SAVE : ADMIN_STRINGS.FORM.CREATE}
          </Button>
        </>
      }
    >
      <form id="project-form" onSubmit={(event) => void submit(event).catch(() => undefined)} className="grid gap-4 sm:grid-cols-2">
        <Field label={ADMIN_STRINGS.PROJECT.NAME} className="sm:col-span-2">
          {(id) => <Input id={id} required value={form.name} onChange={(event) => set("name")(event.target.value)} />}
        </Field>
        <Field label={ADMIN_STRINGS.PROJECT.CLIENT} optional hint={clientHint}>
          {(id) => <Select id={id} value={form.clientId} onChange={(event) => set("clientId")(event.target.value)} options={clientOptions} placeholder={ADMIN_STRINGS.PROJECTS.NO_CLIENT} />}
        </Field>
        <Field label={ADMIN_STRINGS.PROJECT.SERVICE} optional>
          {(id) => <Select id={id} value={form.serviceLine} onChange={(event) => set("serviceLine")(event.target.value)} options={SERVICE_LINE_OPTIONS} placeholder={ADMIN_STRINGS.FORM.NONE} />}
        </Field>
        <Field label={ADMIN_STRINGS.PROJECT.OWNER} optional>
          {(id) => <Select id={id} value={form.ownerId} onChange={(event) => set("ownerId")(event.target.value)} options={peopleOptions} placeholder={ADMIN_STRINGS.FORM.NONE} />}
        </Field>
        <Field label={ADMIN_STRINGS.PROJECT.PRIORITY}>
          {(id) => <Select id={id} value={form.priority} onChange={(event) => set("priority")(event.target.value)} options={PRIORITY_OPTIONS} />}
        </Field>
        {editing && (
          <Field label={ADMIN_STRINGS.PROJECT.STATUS}>
            {(id) => <Select id={id} value={form.status} onChange={(event) => set("status")(event.target.value)} options={stages.options} />}
          </Field>
        )}
        <Field label={ADMIN_STRINGS.PROJECT.START} optional>
          {(id) => <Input id={id} type="date" value={form.startDate} onChange={(event) => set("startDate")(event.target.value)} />}
        </Field>
        <Field label={ADMIN_STRINGS.PROJECT.DUE} optional>
          {(id) => <Input id={id} type="date" min={form.startDate || undefined} value={form.dueDate} onChange={(event) => set("dueDate")(event.target.value)} />}
        </Field>
        {showBudget && (
          <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
            <Field label={ADMIN_STRINGS.PROJECT.BUDGET} optional>
              {(id) => <Input id={id} type="number" min={0} step="1000" inputMode="numeric" value={form.budgetAmount} onChange={(event) => set("budgetAmount")(event.target.value)} />}
            </Field>
            <Field label={ADMIN_STRINGS.PROJECT.CURRENCY}>
              {(id) => <Select id={id} value={form.budgetCurrency} onChange={(event) => set("budgetCurrency")(event.target.value)} options={CURRENCY_OPTIONS} />}
            </Field>
          </div>
        )}
        <Field label={ADMIN_STRINGS.TASK.DESCRIPTION} optional className="sm:col-span-2">
          {(id) => <Textarea id={id} rows={3} value={form.description} onChange={(event) => set("description")(event.target.value)} />}
        </Field>
        {!editing && peopleOptions.length > 0 && (
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PROJECT.TEAM}</legend>
            <div className="flex flex-wrap gap-1.5">
              {peopleOptions.map((person) => {
                const active = form.memberIds.includes(person.value) || form.ownerId === person.value;
                return (
                  <button
                    key={person.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleMember(person.value)}
                    disabled={form.ownerId === person.value}
                    className="rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors"
                    style={active ? { backgroundColor: "var(--brand-accent)", borderColor: "var(--brand-accent)", color: "var(--brand-contrast)" } : { borderColor: "var(--card-border)" }}
                  >
                    {person.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        <div className="sm:col-span-2">
          <InlineError error={state.error} />
        </div>
      </form>
    </Modal>
  );
}
