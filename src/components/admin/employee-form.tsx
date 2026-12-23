"use client";

import { useState, type FormEvent } from "react";
import { ADMIN_STRINGS, DEFAULT_EMPLOYEE_ROLE, EMPLOYEE_STATUS_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, SKILL_SEPARATOR } from "@/constants/index";
import { emptyToNull } from "@/lib/admin-format";
import { useCreateEmployeeMutation, useGetDepartmentsQuery, useGetEmployeesQuery, useUpdateEmployeeMutation } from "@/redux/services/workspaceApi";
import type { EmployeeDetail, EmployeeInput } from "@/lib/workspace-types";
import { TemporaryPasswordModal } from "./temporary-password";
import { Button, Field, InlineError, Input, PasswordInput, Modal, Select } from "./ui";
import { usePermissions } from "./use-permissions";
import { useAssignableRoles } from "./use-roles";

const PEOPLE_LIMIT = 100;
const DEFAULT_HOURS = 40;

export function EmployeeForm({ employee, onClose }: { employee?: EmployeeDetail; onClose: () => void }) {
  const editing = Boolean(employee);
  const { data: departments } = useGetDepartmentsQuery();
  const { data: people } = useGetEmployeesQuery({ limit: PEOPLE_LIMIT });
  const { user } = usePermissions();
  const { roles, canAssign } = useAssignableRoles();
  const [createEmployee, createState] = useCreateEmployeeMutation();
  const [updateEmployee, updateState] = useUpdateEmployeeMutation();
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);
  const [form, setForm] = useState(() => ({
    name: employee?.name ?? "",
    email: employee?.email ?? "",
    role: employee?.role ?? DEFAULT_EMPLOYEE_ROLE,
    employeeCode: employee?.employeeCode ?? "",
    designation: employee?.designation ?? "",
    departmentId: employee?.departmentId ?? "",
    managerId: employee?.managerId ?? "",
    employmentType: employee?.employmentType ?? EMPLOYMENT_TYPE_OPTIONS[0].value,
    status: employee?.status ?? EMPLOYEE_STATUS_OPTIONS[0].value,
    joinedOn: employee?.joinedOn ?? "",
    phone: employee?.phone ?? "",
    location: employee?.location ?? "",
    skills: employee?.skills?.join(`${SKILL_SEPARATOR} `) ?? "",
    weeklyHours: String(employee?.weeklyHours ?? DEFAULT_HOURS),
    password: "",
  }));
  const isSelf = Boolean(employee && employee.userId === user?.id);
  const currentRole = roles.find((role) => role.key === employee?.role);
  const roleLocked = isSelf || Boolean(currentRole && !canAssign(currentRole));
  const roleOptions = roles.filter((role) => canAssign(role) || role.key === employee?.role).map((role) => ({ value: role.key, label: role.name }));
  const roleHint = isSelf ? ADMIN_STRINGS.PEOPLE.ROLE_SELF : roleLocked ? ADMIN_STRINGS.PEOPLE.ROLE_LOCKED : undefined;
  const set = (key: keyof typeof form) => (value: string) => setForm((current) => ({ ...current, [key]: value }));
  const state = editing ? updateState : createState;
  const valid = form.name.trim().length >= 2 && form.designation.trim().length >= 2 && form.employeeCode.trim() && (editing || form.email.includes("@"));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const roleChanged = !editing || form.role !== employee?.role;
    const body: EmployeeInput = {
      name: form.name.trim(),
      ...(roleChanged && !roleLocked ? { role: form.role } : {}),
      employeeCode: form.employeeCode.trim(),
      designation: form.designation.trim(),
      departmentId: form.departmentId || null,
      managerId: form.managerId || null,
      employmentType: form.employmentType,
      joinedOn: form.joinedOn || null,
      phone: emptyToNull(form.phone),
      location: emptyToNull(form.location),
      skills: form.skills.split(SKILL_SEPARATOR).map((skill) => skill.trim()).filter(Boolean),
      weeklyHours: Number(form.weeklyHours) || DEFAULT_HOURS,
    };
    if (editing && employee) {
      await updateEmployee({ id: employee.id, body: { ...body, status: form.status } }).unwrap();
      onClose();
      return;
    }
    const result = await createEmployee({ ...body, email: form.email.trim(), password: form.password || undefined }).unwrap();
    if (result.temporaryPassword) setTemporaryPassword(result.temporaryPassword);
    else onClose();
  };

  if (temporaryPassword) {
    return <TemporaryPasswordModal title={ADMIN_STRINGS.PEOPLE.CREATED_TITLE} password={temporaryPassword} onClose={onClose} />;
  }

  const managerOptions = (people?.data ?? []).filter((person) => person.id !== employee?.id).map((person) => ({ value: person.id, label: `${person.name} · ${person.designation}` }));
  const departmentOptions = (departments ?? []).map((department) => ({ value: department.id, label: department.name }));

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={editing ? ADMIN_STRINGS.PEOPLE.EDIT : ADMIN_STRINGS.PEOPLE.NEW}
      footer={
        <>
          <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CANCEL}</Button>
          <Button type="submit" form="employee-form" variant="primary" loading={state.isLoading} disabled={!valid}>
            {editing ? ADMIN_STRINGS.PEOPLE.SAVE : ADMIN_STRINGS.FORM.CREATE}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={(event) => void submit(event).catch(() => undefined)} className="grid gap-4 sm:grid-cols-2">
        <Field label={ADMIN_STRINGS.PEOPLE.NAME}>{(id) => <Input id={id} required value={form.name} onChange={(event) => set("name")(event.target.value)} />}</Field>
        {!editing && (
          <Field label={ADMIN_STRINGS.PEOPLE.EMAIL}>{(id) => <Input id={id} type="email" required autoComplete="off" value={form.email} onChange={(event) => set("email")(event.target.value)} />}</Field>
        )}
        <Field label={ADMIN_STRINGS.PEOPLE.DESIGNATION}>{(id) => <Input id={id} required value={form.designation} onChange={(event) => set("designation")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.CODE}>{(id) => <Input id={id} required value={form.employeeCode} onChange={(event) => set("employeeCode")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.DEPARTMENT} optional>
          {(id) => <Select id={id} value={form.departmentId} onChange={(event) => set("departmentId")(event.target.value)} options={departmentOptions} placeholder={ADMIN_STRINGS.PEOPLE.NO_DEPARTMENT} />}
        </Field>
        <Field label={ADMIN_STRINGS.PEOPLE.MANAGER} optional>
          {(id) => <Select id={id} value={form.managerId} onChange={(event) => set("managerId")(event.target.value)} options={managerOptions} placeholder={ADMIN_STRINGS.PEOPLE.NO_MANAGER} />}
        </Field>
        <Field label={ADMIN_STRINGS.PEOPLE.ROLE} hint={roleHint}>
          {(id) => <Select id={id} value={form.role} disabled={roleLocked} onChange={(event) => set("role")(event.target.value)} options={roleOptions} />}
        </Field>
        <Field label={ADMIN_STRINGS.PEOPLE.EMPLOYMENT}>
          {(id) => <Select id={id} value={form.employmentType} onChange={(event) => set("employmentType")(event.target.value)} options={EMPLOYMENT_TYPE_OPTIONS} />}
        </Field>
        {editing && (
          <Field label={ADMIN_STRINGS.PEOPLE.STATUS}>{(id) => <Select id={id} value={form.status} onChange={(event) => set("status")(event.target.value)} options={EMPLOYEE_STATUS_OPTIONS} />}</Field>
        )}
        <Field label={ADMIN_STRINGS.PEOPLE.JOINED} optional>{(id) => <Input id={id} type="date" value={form.joinedOn} onChange={(event) => set("joinedOn")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.PHONE} optional>{(id) => <Input id={id} type="tel" value={form.phone} onChange={(event) => set("phone")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.LOCATION} optional>{(id) => <Input id={id} value={form.location} onChange={(event) => set("location")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.WEEKLY_HOURS}>{(id) => <Input id={id} type="number" min={1} max={80} value={form.weeklyHours} onChange={(event) => set("weeklyHours")(event.target.value)} />}</Field>
        <Field label={ADMIN_STRINGS.PEOPLE.SKILLS} optional hint={ADMIN_STRINGS.PEOPLE.SKILLS_HINT} className="sm:col-span-2">
          {(id) => <Input id={id} value={form.skills} onChange={(event) => set("skills")(event.target.value)} />}
        </Field>
        {!editing && (
          <Field label={ADMIN_STRINGS.PEOPLE.PASSWORD} optional hint={ADMIN_STRINGS.PEOPLE.PASSWORD_HINT} className="sm:col-span-2">
            {(id) => <PasswordInput id={id} autoComplete="new-password" value={form.password} onChange={(event) => set("password")(event.target.value)} />}
          </Field>
        )}
        <div className="sm:col-span-2">
          <InlineError error={state.error} />
        </div>
      </form>
    </Modal>
  );
}
