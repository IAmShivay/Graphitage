"use client";

import { useDeferredValue, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Search, Trash2, UserPlus, X } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, EMPLOYEE_STATUS_OPTIONS, PERMISSIONS } from "@/constants/index";
import { labelFor, toneFor } from "@/lib/admin-format";
import { useCreateDepartmentMutation, useDeleteDepartmentMutation, useGetDepartmentsQuery, useGetEmployeesQuery } from "@/redux/services/workspaceApi";
import type { Department } from "@/lib/workspace-types";
import { EmployeeForm } from "./employee-form";
import { Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, ErrorNotice, InlineError, Input, PageHeader, Select, Skeleton, cx } from "./ui";
import { usePermissions } from "./use-permissions";
import { useRoleNames } from "./use-roles";

const PAGE_SIZE = 100;

function Departments({ canEdit }: { canEdit: boolean }) {
  const { data } = useGetDepartmentsQuery();
  const [createDepartment, { isLoading, error }] = useCreateDepartmentMutation();
  const [deleteDepartment] = useDeleteDepartmentMutation();
  const [name, setName] = useState("");
  const [removing, setRemoving] = useState<Department | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await createDepartment({ name: name.trim() }).unwrap();
    setName("");
  };

  return (
    <Card className="p-4">
      <h2 className="mb-3 text-sm font-bold">{ADMIN_STRINGS.PEOPLE.DEPARTMENTS}</h2>
      <ul className="flex flex-col gap-1">
        {(data ?? []).map((department) => (
          <li key={department.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm">
            <span className="min-w-0 flex-1 truncate">{department.name}</span>
            <span className="shrink-0 text-xs" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PEOPLE.MEMBERS(department.employeeCount)}</span>
            {canEdit && (
              <button
                type="button"
                onClick={() => setRemoving(department)}
                aria-label={`${ADMIN_STRINGS.PEOPLE.DELETE_DEPARTMENT} ${department.name}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg hover:bg-[var(--background)]"
                style={{ color: "var(--text-muted)" }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {canEdit && (
        <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="mt-3 flex flex-col gap-2 border-t pt-3" style={{ borderColor: "var(--card-border)" }}>
          <div className="flex gap-2">
            <Input aria-label={ADMIN_STRINGS.PEOPLE.NEW_DEPARTMENT} placeholder={ADMIN_STRINGS.PEOPLE.NEW_DEPARTMENT} value={name} onChange={(event) => setName(event.target.value)} />
            <Button type="submit" icon={<Plus className="h-4 w-4" />} loading={isLoading} disabled={name.trim().length < 2}>
              {ADMIN_STRINGS.PEOPLE.ADD}
            </Button>
          </div>
          <InlineError error={error} />
        </form>
      )}
      {removing && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PEOPLE.DELETE_DEPARTMENT_TITLE}
          description={ADMIN_STRINGS.PEOPLE.DELETE_DEPARTMENT_TEXT(removing.name)}
          confirmLabel={ADMIN_STRINGS.PEOPLE.DELETE_DEPARTMENT}
          onConfirm={async () => {
            await deleteDepartment(removing.id).unwrap();
            setRemoving(null);
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </Card>
  );
}

export function PeopleView() {
  const { can } = usePermissions();
  const roleName = useRoleNames();
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [adding, setAdding] = useState(false);
  const query = useDeferredValue(search);
  const { data: departments } = useGetDepartmentsQuery();
  const { data, isLoading, isFetching, error, refetch } = useGetEmployeesQuery({ search: query, departmentId, limit: PAGE_SIZE });
  const { data: everyone } = useGetEmployeesQuery({ limit: PAGE_SIZE });
  const names = useMemo(() => new Map((everyone?.data ?? []).map((person) => [person.id, person.name])), [everyone]);

  return (
    <>
      <PageHeader
        title={ADMIN_STRINGS.PEOPLE.TITLE}
        subtitle={ADMIN_STRINGS.PEOPLE.SUBTITLE}
        actions={
          can(PERMISSIONS.PEOPLE_MANAGE) && (
            <Button variant="primary" icon={<UserPlus className="h-4 w-4" />} onClick={() => setAdding(true)}>
              {ADMIN_STRINGS.PEOPLE.NEW}
            </Button>
          )
        }
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
              <Input
                aria-label={ADMIN_STRINGS.PEOPLE.SEARCH}
                placeholder={ADMIN_STRINGS.PEOPLE.SEARCH}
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
            <Select
              aria-label={ADMIN_STRINGS.PEOPLE.DEPARTMENT}
              value={departmentId}
              onChange={(event) => setDepartmentId(event.target.value)}
              options={(departments ?? []).map((department) => ({ value: department.id, label: department.name }))}
              placeholder={ADMIN_STRINGS.PEOPLE.ALL_DEPARTMENTS}
              className="sm:w-56"
            />
          </div>

          {error ? (
            <ErrorNotice error={error} onRetry={refetch} />
          ) : isLoading ? (
            <Skeleton className="h-80" />
          ) : data?.data.length ? (
            <Card className={cx("overflow-hidden transition-opacity", isFetching && "opacity-70")}>
              <ul>
                {data.data.map((person) => (
                  <li key={person.id} className="border-b last:border-b-0" style={{ borderColor: "var(--card-border)" }}>
                    <Link href={ADMIN_ROUTES.person(person.id)} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 hover:bg-[var(--card-bg)] md:grid-cols-[auto_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
                      <Avatar name={person.name} url={person.avatarUrl} size={36} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{person.name}</p>
                        <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{person.designation}</p>
                      </div>
                      <p className="hidden truncate text-sm md:block" style={{ color: "var(--text-muted)" }}>{person.departmentName ?? ADMIN_STRINGS.PEOPLE.NO_DEPARTMENT}</p>
                      <p className="hidden truncate text-sm md:block" style={{ color: "var(--text-muted)" }}>{person.managerId ? names.get(person.managerId) : ADMIN_STRINGS.PEOPLE.NO_MANAGER}</p>
                      <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center">
                        <Badge tone="muted">{roleName(person.role)}</Badge>
                        <Badge tone={toneFor(EMPLOYEE_STATUS_OPTIONS, person.status)}>{labelFor(EMPLOYEE_STATUS_OPTIONS, person.status)}</Badge>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ) : (
            <EmptyState title={ADMIN_STRINGS.PEOPLE.EMPTY} />
          )}
        </div>
        <Departments canEdit={can(PERMISSIONS.DEPARTMENTS_MANAGE)} />
      </div>

      {adding && <EmployeeForm onClose={() => setAdding(false)} />}
    </>
  );
}
