"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, Mail, MapPin, Pencil, Phone, UserX } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, EMPLOYEE_STATUS_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, PERMISSIONS } from "@/constants/index";
import { formatDate, labelFor, toneFor } from "@/lib/admin-format";
import { useDeactivateEmployeeMutation, useGetEmployeeQuery, useGetEmployeesQuery, useResetEmployeePasswordMutation } from "@/redux/services/workspaceApi";
import { EmployeeForm } from "./employee-form";
import { TemporaryPasswordModal } from "./temporary-password";
import { Avatar, Badge, Button, Card, ConfirmDialog, ErrorNotice, Skeleton } from "./ui";
import { usePermissions } from "./use-permissions";
import { useAssignableRoles, useRoleNames } from "./use-roles";

function Detail({ label, value }: { label: string; value?: string | number | null }) {
  if (value === undefined) return null;
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value === null || value === "" ? "–" : value}</dd>
    </div>
  );
}

export function PersonView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can, user } = usePermissions();
  const roleName = useRoleNames();
  const { data: person, isLoading, error, refetch } = useGetEmployeeQuery(id);
  const { data: reports } = useGetEmployeesQuery({ managerId: id, limit: 100 });
  const { data: manager } = useGetEmployeeQuery(person?.managerId ?? "", { skip: !person?.managerId });
  const [deactivate] = useDeactivateEmployeeMutation();
  const [resetPassword] = useResetEmployeePasswordMutation();
  const { roles, canAssign } = useAssignableRoles();
  const [editing, setEditing] = useState(false);
  const [deactivating, setDeactivating] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);

  if (isLoading) return <Skeleton className="h-96" />;
  if (error || !person) {
    return (
      <div className="flex flex-col gap-4">
        <Link href={ADMIN_ROUTES.PEOPLE} className="inline-flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
          <ArrowLeft className="h-4 w-4" />
          {ADMIN_STRINGS.PEOPLE.TITLE}
        </Link>
        <ErrorNotice error={error ?? ADMIN_STRINGS.PEOPLE.PROFILE_NOT_FOUND} onRetry={refetch} />
      </div>
    );
  }

  const isSelf = person.userId === user?.id;
  const canEdit = can(PERMISSIONS.PEOPLE_MANAGE);
  const canDeactivate = can(PERMISSIONS.PEOPLE_DEACTIVATE) && !isSelf;
  const targetRole = roles.find((role) => role.key === person.role);
  const canResetPassword = canEdit && !isSelf && Boolean(targetRole && canAssign(targetRole));

  const remove = async () => {
    await deactivate(person.id).unwrap();
    router.replace(ADMIN_ROUTES.PEOPLE);
  };

  const reset = async () => {
    const result = await resetPassword(person.id).unwrap();
    setResetting(false);
    setTemporaryPassword(result.temporaryPassword);
  };

  return (
    <>
      <Link href={ADMIN_ROUTES.PEOPLE} className="mb-4 inline-flex items-center gap-2 text-sm hover:underline" style={{ color: "var(--text-muted)" }}>
        <ArrowLeft className="h-4 w-4" />
        {ADMIN_STRINGS.PEOPLE.TITLE}
      </Link>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Avatar name={person.name} url={person.avatarUrl} size={64} />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-2xl font-black uppercase leading-none tracking-[-0.02em]">{person.name}</h1>
              <p className="mt-1.5 text-sm" style={{ color: "var(--text-muted)" }}>
                {person.designation}
                {person.departmentName ? ` · ${person.departmentName}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge tone={toneFor(EMPLOYEE_STATUS_OPTIONS, person.status)}>{labelFor(EMPLOYEE_STATUS_OPTIONS, person.status)}</Badge>
                <Badge tone="muted">{roleName(person.role)}</Badge>
                <Badge tone="muted">{person.employeeCode}</Badge>
              </div>
            </div>
            {canEdit && (
              <div className="flex flex-wrap gap-2">
                <Button icon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>
                  {ADMIN_STRINGS.PEOPLE.EDIT}
                </Button>
                {canResetPassword && (
                  <Button icon={<KeyRound className="h-4 w-4" />} onClick={() => setResetting(true)}>
                    {ADMIN_STRINGS.PEOPLE.RESET_PASSWORD}
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm" style={{ color: "var(--text-muted)" }}>
            <a href={`mailto:${person.email}`} className="inline-flex items-center gap-1.5 hover:underline">
              <Mail className="h-4 w-4" />
              {person.email}
            </a>
            {person.phone && (
              <a href={`tel:${person.phone}`} className="inline-flex items-center gap-1.5 hover:underline">
                <Phone className="h-4 w-4" />
                {person.phone}
              </a>
            )}
            {person.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {person.location}
              </span>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-5 sm:grid-cols-3" style={{ borderColor: "var(--card-border)" }}>
            <Detail label={ADMIN_STRINGS.PEOPLE.MANAGER} value={person.managerId ? manager?.name ?? "" : ADMIN_STRINGS.PEOPLE.NO_MANAGER} />
            <Detail label={ADMIN_STRINGS.PEOPLE.EMPLOYMENT} value={person.employmentType === undefined ? undefined : labelFor(EMPLOYMENT_TYPE_OPTIONS, person.employmentType)} />
            <Detail label={ADMIN_STRINGS.PEOPLE.JOINED} value={person.joinedOn === undefined ? undefined : formatDate(person.joinedOn)} />
            <Detail label={ADMIN_STRINGS.PEOPLE.WEEKLY_HOURS} value={person.weeklyHours} />
          </dl>

          {person.skills && person.skills.length > 0 && (
            <div className="mt-5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PEOPLE.SKILLS}</p>
              <div className="flex flex-wrap gap-1.5">
                {person.skills.map((skill) => (
                  <Badge key={skill} tone="accent">{skill}</Badge>
                ))}
              </div>
            </div>
          )}

          {canDeactivate && (
            <div className="mt-6 flex flex-col items-start gap-2 border-t pt-5" style={{ borderColor: "var(--card-border)" }}>
              <Button variant="danger" icon={<UserX className="h-4 w-4" />} onClick={() => setDeactivating(true)}>
                {ADMIN_STRINGS.PEOPLE.DEACTIVATE}
              </Button>
            </div>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <h2 className="mb-3 text-sm font-bold">{ADMIN_STRINGS.PEOPLE.REPORTS}</h2>
          {reports?.data.length ? (
            <ul className="flex flex-col gap-1">
              {reports.data.map((report) => (
                <li key={report.id}>
                  <Link href={ADMIN_ROUTES.person(report.id)} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-[var(--background)]">
                    <Avatar name={report.name} url={report.avatarUrl} size={30} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{report.name}</span>
                      <span className="block truncate text-xs" style={{ color: "var(--text-muted)" }}>{report.designation}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PEOPLE.NO_REPORTS}</p>
          )}
        </Card>
      </div>

      {editing && <EmployeeForm employee={person} onClose={() => setEditing(false)} />}
      {deactivating && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PEOPLE.DEACTIVATE_TITLE}
          description={ADMIN_STRINGS.PEOPLE.DEACTIVATE_TEXT(person.name)}
          confirmLabel={ADMIN_STRINGS.PEOPLE.DEACTIVATE}
          onConfirm={remove}
          onClose={() => setDeactivating(false)}
        />
      )}
      {resetting && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PEOPLE.RESET_TITLE}
          description={ADMIN_STRINGS.PEOPLE.RESET_TEXT(person.name)}
          confirmLabel={ADMIN_STRINGS.PEOPLE.RESET_PASSWORD}
          onConfirm={reset}
          onClose={() => setResetting(false)}
        />
      )}
      {temporaryPassword && (
        <TemporaryPasswordModal title={ADMIN_STRINGS.PEOPLE.RESET_DONE_TITLE} password={temporaryPassword} onClose={() => setTemporaryPassword(null)} />
      )}
    </>
  );
}
