"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Pencil, Plus, Trash2 } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, PERMISSIONS, PRIORITY_OPTIONS, SERVICE_LINE_OPTIONS, TASK_QUERY_PARAM, TASK_STATUS_OPTIONS } from "@/constants/index";
import { formatDate, formatMoney, isOverdue, labelFor, toneFor } from "@/lib/admin-format";
import { useDeleteProjectMutation, useGetProjectQuery } from "@/redux/services/workspaceApi";
import { ActivityFeed } from "./activity-feed";
import { ProjectForm } from "./project-form";
import { SharePanel, TeamPanel, UpdatesPanel } from "./project-panels";
import { TaskBoard } from "./task-board";
import { NewTaskModal, TaskDrawer } from "./task-drawer";
import { Badge, Button, Card, ConfirmDialog, ErrorNotice, ProgressBar, Skeleton, cx } from "./ui";
import { usePermissions } from "./use-permissions";
import { useStages } from "./use-stages";

const TABS = [
  { key: "board", label: ADMIN_STRINGS.PROJECT.BOARD },
  { key: "updates", label: ADMIN_STRINGS.PROJECT.UPDATES },
  { key: "team", label: ADMIN_STRINGS.PROJECT.TEAM },
  { key: "share", label: ADMIN_STRINGS.PROJECT.SHARE },
  { key: "activity", label: ADMIN_STRINGS.PROJECT.ACTIVITY },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function Meta({ label, value, danger }: { label: string; value: string; danger?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold" style={{ color: danger ? "var(--admin-danger)" : undefined }}>{value || "–"}</dd>
    </div>
  );
}

export function ProjectView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { data: project, isLoading, error, refetch } = useGetProjectQuery(id);
  const { can } = usePermissions();
  const stages = useStages();
  const [deleteProject] = useDeleteProjectMutation();
  const [tab, setTab] = useState<TabKey>("board");
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newTaskStatus, setNewTaskStatus] = useState<string | null>(null);
  const tabBaseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const openTaskId = params.get(TASK_QUERY_PARAM);

  const openTask = (taskId: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (taskId) next.set(TASK_QUERY_PARAM, taskId);
    else next.delete(TASK_QUERY_PARAM);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (error || !project) {
    return (
      <div className="flex flex-col gap-4">
        <Link href={ADMIN_ROUTES.PROJECTS} className="inline-flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
          <ArrowLeft className="h-4 w-4" />
          {ADMIN_STRINGS.PROJECTS.TITLE}
        </Link>
        <ErrorNotice error={error ?? ADMIN_STRINGS.PROJECT.NOT_FOUND} onRetry={refetch} />
      </div>
    );
  }

  const progress = project.progress ?? { total: 0, done: 0, percent: 0 };
  const owner = project.members.find((member) => member.employeeId === project.ownerId);
  const late = isOverdue(project.dueDate, stages.isFinished(project.status));
  const canEdit = can(PERMISSIONS.PROJECTS_EDIT);
  const canDelete = can(PERMISSIONS.PROJECTS_DELETE);
  const canManageTasks = can(PERMISSIONS.TASKS_MANAGE);
  const showBudget = can(PERMISSIONS.PROJECTS_VIEW_BUDGET) && project.budgetAmount !== undefined;

  const remove = async () => {
    await deleteProject(project.id).unwrap();
    router.replace(ADMIN_ROUTES.PROJECTS);
  };

  return (
    <>
      <Link href={ADMIN_ROUTES.PROJECTS} className="mb-4 inline-flex items-center gap-2 text-sm hover:underline" style={{ color: "var(--text-muted)" }}>
        <ArrowLeft className="h-4 w-4" />
        {ADMIN_STRINGS.PROJECTS.TITLE}
      </Link>

      <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em]" style={{ color: "var(--text-muted)" }}>
            {project.code} · {project.client?.name ?? ADMIN_STRINGS.PROJECTS.NO_CLIENT}
          </p>
          <h1 className="mt-1 font-display text-2xl font-black uppercase leading-none tracking-[-0.02em] sm:text-3xl">{project.name}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone={stages.toneOf(project.status)}>{stages.labelOf(project.status, project.statusName)}</Badge>
            <Badge tone={toneFor(PRIORITY_OPTIONS, project.priority)}>{labelFor(PRIORITY_OPTIONS, project.priority)}</Badge>
            {project.serviceLine && <Badge tone="muted">{labelFor(SERVICE_LINE_OPTIONS, project.serviceLine)}</Badge>}
          </div>
        </div>
        {(canEdit || canDelete || canManageTasks) && (
          <div className="flex shrink-0 flex-wrap gap-2">
            {canDelete && (
              <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => setDeleting(true)}>
                {ADMIN_STRINGS.PROJECT.DELETE}
              </Button>
            )}
            {canEdit && (
              <Button icon={<Pencil className="h-4 w-4" />} onClick={() => setEditing(true)}>
                {ADMIN_STRINGS.PROJECT.EDIT}
              </Button>
            )}
            {canManageTasks && (
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setNewTaskStatus(TASK_STATUS_OPTIONS[0].value)}>
                {ADMIN_STRINGS.PROJECT.ADD_TASK}
              </Button>
            )}
          </div>
        )}
      </header>

      <Card className="mb-5 p-4 sm:p-5">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <Meta label={ADMIN_STRINGS.PROJECT.OWNER} value={owner?.name ?? ""} />
          <Meta label={ADMIN_STRINGS.PROJECT.START} value={formatDate(project.startDate)} />
          <Meta label={ADMIN_STRINGS.PROJECT.DUE} value={formatDate(project.dueDate)} danger={late} />
          {showBudget && <Meta label={ADMIN_STRINGS.PROJECT.BUDGET} value={formatMoney(project.budgetAmount ?? null, project.budgetCurrency ?? null)} />}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <dt className="flex justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              <span>{ADMIN_STRINGS.PROJECTS.PROGRESS}</span>
              <span style={{ color: "var(--foreground)" }}>{progress.percent}%</span>
            </dt>
            <dd className="mt-2">
              <ProgressBar percent={progress.percent} />
              <p className="mt-1.5 text-xs" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PROJECTS.TASKS_DONE(progress.done, progress.total)}</p>
            </dd>
          </div>
        </dl>
        {project.description && <p className="mt-4 border-t pt-4 text-sm leading-relaxed" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>{project.description}</p>}
      </Card>

      <div
        role="tablist"
        aria-label={ADMIN_STRINGS.PROJECT.OVERVIEW}
        className="no-scrollbar -mx-4 mb-5 flex gap-1 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0"
        style={{ borderColor: "var(--card-border)" }}
        onKeyDown={(event) => {
          const current = TABS.findIndex((item) => item.key === tab);
          let next = -1;
          if (event.key === "ArrowRight") next = (current + 1) % TABS.length;
          else if (event.key === "ArrowLeft") next = (current - 1 + TABS.length) % TABS.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = TABS.length - 1;
          if (next < 0) return;
          event.preventDefault();
          setTab(TABS[next].key);
          tabRefs.current[next]?.focus();
        }}
      >
        {TABS.map((item, i) => {
          const selected = tab === item.key;
          return (
            <button
              key={item.key}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              id={`${tabBaseId}-tab-${item.key}`}
              role="tab"
              type="button"
              tabIndex={selected ? 0 : -1}
              aria-selected={selected}
              aria-controls={`${tabBaseId}-panel-${item.key}`}
              onClick={() => setTab(item.key)}
              className={cx("-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm font-semibold transition-colors")}
              style={selected ? { borderColor: "var(--brand-accent)", color: "var(--foreground)" } : { borderColor: "transparent", color: "var(--text-muted)" }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div id={`${tabBaseId}-panel-${tab}`} role="tabpanel" aria-labelledby={`${tabBaseId}-tab-${tab}`}>
        {tab === "board" && <TaskBoard projectId={project.id} canManage={canManageTasks} onOpenTask={openTask} onAddTask={setNewTaskStatus} />}
        {tab === "activity" && (
          <Card className="max-w-3xl p-4 sm:p-5">
            <ActivityFeed projectId={project.id} limit={50} />
          </Card>
        )}
        {tab === "updates" && <UpdatesPanel project={project} />}
        {tab === "team" && <TeamPanel project={project} />}
        {tab === "share" && <SharePanel project={project} />}
      </div>

      {editing && <ProjectForm open project={project} onClose={() => setEditing(false)} />}
      {deleting && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PROJECT.DELETE_TITLE}
          description={ADMIN_STRINGS.PROJECT.DELETE_TEXT(project.name)}
          confirmLabel={ADMIN_STRINGS.PROJECT.DELETE}
          confirmText={project.code}
          onConfirm={remove}
          onClose={() => setDeleting(false)}
        />
      )}
      {newTaskStatus && <NewTaskModal projectId={project.id} members={project.members} status={newTaskStatus} onClose={() => setNewTaskStatus(null)} />}
      {openTaskId && <TaskDrawer taskId={openTaskId} projectId={project.id} members={project.members} onClose={() => openTask(null)} />}
    </>
  );
}
