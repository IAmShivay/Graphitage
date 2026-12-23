"use client";

import Link from "next/link";
import { ADMIN_ROUTES, ADMIN_STRINGS, POLL_MS, PRIORITY_OPTIONS, TASK_QUERY_PARAM, TASK_STATUS_OPTIONS, WORKSPACE_VALUES } from "@/constants/index";
import { formatDate, greeting, isOverdue, labelFor, toneFor } from "@/lib/admin-format";
import { useGetSummaryQuery, useGetTasksQuery } from "@/redux/services/workspaceApi";
import { ActivityFeed } from "./activity-feed";
import { Badge, Card, EmptyState, ErrorNotice, PageHeader, Skeleton, StatCard } from "./ui";
import { usePermissions } from "./use-permissions";

function MyTasks() {
  const { data, isLoading, error, refetch } = useGetTasksQuery({ mine: WORKSPACE_VALUES.FLAG_ON, limit: 50 });
  const open = data?.data.filter((task) => task.status !== WORKSPACE_VALUES.TASK_DONE) ?? [];

  if (isLoading) return <Skeleton className="h-40" />;
  if (error) return <ErrorNotice error={error} onRetry={refetch} />;
  if (!open.length) return <EmptyState title={ADMIN_STRINGS.HOME.MY_TASKS_EMPTY} />;

  return (
    <ul className="flex flex-col">
      {open.map((task) => {
        const late = isOverdue(task.dueDate, task.status === WORKSPACE_VALUES.TASK_DONE);
        return (
          <li key={task.id} className="border-b last:border-b-0" style={{ borderColor: "var(--card-border)" }}>
            <Link href={`${ADMIN_ROUTES.project(task.projectId)}?${TASK_QUERY_PARAM}=${task.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 hover:opacity-90">
              <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>{task.projectCode}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{task.title}</span>
              <Badge tone={toneFor(TASK_STATUS_OPTIONS, task.status)}>{labelFor(TASK_STATUS_OPTIONS, task.status)}</Badge>
              {WORKSPACE_VALUES.HIGH_PRIORITIES.includes(task.priority) ? <Badge tone={toneFor(PRIORITY_OPTIONS, task.priority)}>{labelFor(PRIORITY_OPTIONS, task.priority)}</Badge> : null}
              {task.dueDate && (
                <span className="text-xs font-medium" style={{ color: late ? "var(--admin-danger)" : "var(--text-muted)" }}>
                  {late ? ADMIN_STRINGS.TASK.OVERDUE : ADMIN_STRINGS.PROJECTS.DUE} {formatDate(task.dueDate)}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function HomeView() {
  const { user, isAdmin } = usePermissions();
  const { data, isLoading, error, refetch } = useGetSummaryQuery(undefined, { pollingInterval: POLL_MS.SUMMARY });
  const firstName = user?.name.split(" ")[0] ?? "";

  const stats = data
    ? [
        { label: ADMIN_STRINGS.HOME.OPEN_PROJECTS, value: data.openProjects, href: ADMIN_ROUTES.PROJECTS },
        { label: ADMIN_STRINGS.HOME.OVERDUE, value: data.overdueTasks, tone: data.overdueTasks ? ("danger" as const) : undefined },
        { label: ADMIN_STRINGS.HOME.IN_REVIEW, value: data.tasksInReview, tone: data.tasksInReview ? ("warning" as const) : undefined },
        { label: ADMIN_STRINGS.HOME.DUE_WEEK, value: data.tasksDueThisWeek },
        { label: ADMIN_STRINGS.HOME.TEAM, value: data.teamSize, href: ADMIN_ROUTES.PEOPLE },
        ...(isAdmin ? [{ label: ADMIN_STRINGS.HOME.ENQUIRIES, value: data.newEnquiries, tone: data.newEnquiries ? ("accent" as const) : undefined }] : []),
      ]
    : [];

  return (
    <>
      <PageHeader title={`${greeting()}, ${firstName}`} subtitle={ADMIN_STRINGS.HOME.SUBTITLE} />

      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-[6.5rem]" />)
            : stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="p-4 sm:p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-bold">{ADMIN_STRINGS.HOME.MY_TASKS}</h2>
            <Link href={ADMIN_ROUTES.PROJECTS} className="text-xs font-semibold" style={{ color: "var(--accent-ink)" }}>
              {ADMIN_STRINGS.HOME.VIEW_ALL}
            </Link>
          </div>
          <MyTasks />
        </Card>
        <Card className="p-4 sm:p-5">
          <h2 className="mb-2 text-sm font-bold">{ADMIN_STRINGS.HOME.ACTIVITY}</h2>
          <ActivityFeed />
        </Card>
      </div>
    </>
  );
}
