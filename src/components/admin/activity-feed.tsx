"use client";

import Link from "next/link";
import { ACTIVITY_LABELS, ADMIN_ROUTES, ADMIN_STRINGS, ENTITY_LABELS, POLL_MS, WORKSPACE_VALUES } from "@/constants/index";
import { relativeTime } from "@/lib/admin-format";
import { useGetActivityQuery } from "@/redux/services/workspaceApi";
import type { ActivityItem } from "@/lib/workspace-types";
import { Avatar, EmptyState, ErrorNotice, Skeleton } from "./ui";

function subject(item: ActivityItem) {
  const title = typeof item.metadata.title === "string" ? item.metadata.title : typeof item.metadata.name === "string" ? item.metadata.name : null;
  if (item.entityType === WORKSPACE_VALUES.PROJECT_ENTITY || !title) return item.projectName ?? title ?? ENTITY_LABELS[item.entityType];
  return `${ENTITY_LABELS[item.entityType]} “${title}”`;
}

export function ActivityFeed({ projectId, limit = 15 }: { projectId?: string; limit?: number }) {
  const { data, isLoading, error, refetch } = useGetActivityQuery({ projectId, limit }, { pollingInterval: POLL_MS.ACTIVITY });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-12" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorNotice error={error} onRetry={refetch} />;
  if (!data?.data.length) return <EmptyState title={ADMIN_STRINGS.HOME.ACTIVITY_EMPTY} />;

  return (
    <ol className="flex flex-col">
      {data.data.map((item) => (
        <li key={item.id} className="flex gap-3 border-b py-3 last:border-b-0" style={{ borderColor: "var(--card-border)" }}>
          <Avatar name={item.actorName} url={item.actorAvatarUrl} size={30} />
          <div className="min-w-0 text-sm leading-snug">
            <p>
              <span className="font-semibold">{item.actorName ?? ADMIN_STRINGS.PRODUCT_NAME}</span>{" "}
              <span style={{ color: "var(--text-muted)" }}>{ACTIVITY_LABELS[item.action] ?? item.action}</span>{" "}
              <span className="font-medium">{subject(item)}</span>
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>
              {relativeTime(item.createdAt)}
              {item.projectId && item.projectCode && !projectId && (
                <>
                  {" · "}
                  <Link href={ADMIN_ROUTES.project(item.projectId)} className="hover:underline" style={{ color: "var(--accent-ink)" }}>
                    {item.projectCode}
                  </Link>
                </>
              )}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
