"use client";

import Link from "next/link";
import { ADMIN_ROUTES, ADMIN_STRINGS } from "@/constants/index";
import { useGetOrgChartQuery } from "@/redux/services/workspaceApi";
import type { OrgNode } from "@/lib/workspace-types";
import { Avatar, EmptyState, ErrorNotice, PageHeader, Skeleton } from "./ui";

function Node({ node, depth }: { node: OrgNode; depth: number }) {
  return (
    <li className="relative">
      {depth > 0 && <span aria-hidden className="absolute -left-5 top-7 h-px w-5" style={{ backgroundColor: "var(--card-border)" }} />}
      <Link
        href={ADMIN_ROUTES.person(node.id)}
        className="flex max-w-md items-center gap-3 rounded-2xl border px-3.5 py-3 transition-colors hover:border-[var(--brand-accent)]"
        style={{ backgroundColor: depth === 0 ? "rgba(var(--brand-accent-rgb), 0.08)" : "var(--card-bg)", borderColor: "var(--card-border)" }}
      >
        <Avatar name={node.name} url={node.avatarUrl} size={36} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{node.name}</span>
          <span className="block truncate text-xs" style={{ color: "var(--text-muted)" }}>
            {node.designation}
            {node.departmentName ? ` · ${node.departmentName}` : ""}
          </span>
        </span>
        {node.reports.length > 0 && (
          <span className="shrink-0 text-[11px] font-semibold" style={{ color: "var(--accent-ink)" }}>{ADMIN_STRINGS.ORG.REPORTS(node.reports.length)}</span>
        )}
      </Link>
      {node.reports.length > 0 && (
        <ul className="relative ml-5 mt-2 flex flex-col gap-2 border-l pl-5" style={{ borderColor: "var(--card-border)" }}>
          {node.reports.map((report) => (
            <Node key={report.id} node={report} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function OrgChartView() {
  const { data, isLoading, error, refetch } = useGetOrgChartQuery();

  return (
    <>
      <PageHeader title={ADMIN_STRINGS.ORG.TITLE} subtitle={ADMIN_STRINGS.ORG.SUBTITLE} />
      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-80" />
      ) : data?.length ? (
        <div className="no-scrollbar overflow-x-auto pb-4">
          <ul className="flex min-w-max flex-col gap-4 pr-4">
            {data.map((node) => (
              <Node key={node.id} node={node} depth={0} />
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState title={ADMIN_STRINGS.ORG.EMPTY} />
      )}
    </>
  );
}
