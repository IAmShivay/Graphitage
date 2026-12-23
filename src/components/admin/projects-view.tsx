"use client";

import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { Plus, Search, X } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, PERMISSIONS, PRIORITY_OPTIONS, SERVICE_LINE_OPTIONS } from "@/constants/index";
import { formatDate, isOverdue, labelFor, toneFor } from "@/lib/admin-format";
import { useGetProjectsQuery } from "@/redux/services/workspaceApi";
import type { ProjectSummary } from "@/lib/workspace-types";
import { ProjectForm } from "./project-form";
import { Badge, Button, Card, EmptyState, ErrorNotice, Input, PageHeader, ProgressBar, Skeleton, cx } from "./ui";
import { usePermissions } from "./use-permissions";
import { useStages } from "./use-stages";

const PAGE_SIZE = 60;

function ProjectCard({ project, stages }: { project: ProjectSummary; stages: ReturnType<typeof useStages> }) {
  const late = isOverdue(project.dueDate, stages.isFinished(project.status));
  const progress = project.progress ?? { total: 0, done: 0, percent: 0 };
  return (
    <Link href={ADMIN_ROUTES.project(project.id)} className="group block">
      <Card className="flex h-full flex-col gap-4 p-4 transition-colors group-hover:border-[var(--brand-accent)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
              {project.code} · {project.clientName ?? ADMIN_STRINGS.PROJECTS.NO_CLIENT}
            </p>
            <h2 className="mt-1 truncate text-base font-bold">{project.name}</h2>
          </div>
          <Badge tone={stages.toneOf(project.status)}>{stages.labelOf(project.status, project.statusName)}</Badge>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs" style={{ color: "var(--text-muted)" }}>
            <span>{ADMIN_STRINGS.PROJECTS.TASKS_DONE(progress.done, progress.total)}</span>
            <span className="font-semibold tabular-nums" style={{ color: "var(--foreground)" }}>{progress.percent}%</span>
          </div>
          <ProgressBar percent={progress.percent} />
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
          {project.serviceLine && <span>{labelFor(SERVICE_LINE_OPTIONS, project.serviceLine)}</span>}
          {project.ownerName && <span>· {project.ownerName}</span>}
          <span className="ml-auto font-medium" style={{ color: late ? "var(--admin-danger)" : undefined }}>
            {project.dueDate ? `${late ? ADMIN_STRINGS.TASK.OVERDUE : ADMIN_STRINGS.PROJECTS.DUE} ${formatDate(project.dueDate)}` : ADMIN_STRINGS.PROJECTS.NO_DUE}
          </span>
          {project.priority !== PRIORITY_OPTIONS[1].value && <Badge tone={toneFor(PRIORITY_OPTIONS, project.priority)}>{labelFor(PRIORITY_OPTIONS, project.priority)}</Badge>}
        </div>
      </Card>
    </Link>
  );
}

export function ProjectsView() {
  const { can } = usePermissions();
  const stages = useStages();
  const canCreate = can(PERMISSIONS.PROJECTS_CREATE);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [creating, setCreating] = useState(false);
  const query = useDeferredValue(search);
  const { data, isLoading, isFetching, error, refetch } = useGetProjectsQuery({ status, search: query, limit: PAGE_SIZE });
  const filters = [{ value: "", label: ADMIN_STRINGS.PROJECTS.ALL }, ...stages.options];

  return (
    <>
      <PageHeader
        title={ADMIN_STRINGS.PROJECTS.TITLE}
        subtitle={ADMIN_STRINGS.PROJECTS.SUBTITLE}
        actions={
          canCreate && (
            <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreating(true)}>
              {ADMIN_STRINGS.PROJECTS.NEW}
            </Button>
          )
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {filters.map((filter) => (
            <button
              key={filter.value || "all"}
              type="button"
              aria-pressed={status === filter.value}
              onClick={() => setStatus(filter.value)}
              className={cx("shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors")}
              style={status === filter.value ? { backgroundColor: "var(--foreground)", color: "var(--background)", borderColor: "var(--foreground)" } : { borderColor: "var(--card-border)", color: "var(--text-muted)" }}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <Input
            aria-label={ADMIN_STRINGS.PROJECTS.SEARCH}
            placeholder={ADMIN_STRINGS.PROJECTS.SEARCH}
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
      </div>

      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : data?.data.length ? (
        <div className={cx("grid gap-3 transition-opacity sm:grid-cols-2 xl:grid-cols-3", isFetching && "opacity-70")}>
          {data.data.map((project) => (
            <ProjectCard key={project.id} project={project} stages={stages} />
          ))}
        </div>
      ) : (
        <EmptyState
          title={status || query ? ADMIN_STRINGS.PROJECTS.EMPTY_FILTERED : ADMIN_STRINGS.PROJECTS.EMPTY}
          action={
            canCreate && !status && !query ? (
              <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreating(true)}>
                {ADMIN_STRINGS.PROJECTS.NEW}
              </Button>
            ) : undefined
          }
        />
      )}

      {creating && <ProjectForm open onClose={() => setCreating(false)} />}
    </>
  );
}
