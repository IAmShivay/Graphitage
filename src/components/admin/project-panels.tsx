"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Check, Copy, Eye, Link2, Lock, RefreshCw, Trash2, UserPlus } from "lucide-react";
import { ADMIN_ROUTES, ADMIN_STRINGS, EMPLOYEE_STATUS_OPTIONS, MEMBER_ROLE_OPTIONS, PERMISSIONS } from "@/constants/index";
import { labelFor, relativeTime } from "@/lib/admin-format";
import {
  useAddProjectMemberMutation,
  useDisableTrackingMutation,
  useEnableTrackingMutation,
  useGetEmployeesQuery,
  useGetProjectUpdatesQuery,
  usePostProjectUpdateMutation,
  useRemoveProjectMemberMutation,
} from "@/redux/services/workspaceApi";
import type { ProjectDetail, ProjectMember } from "@/lib/workspace-types";
import { Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, InlineError, Select, Skeleton, Textarea } from "./ui";
import { usePermissions } from "./use-permissions";

const PEOPLE_LIMIT = 100;

export function UpdatesPanel({ project }: { project: ProjectDetail }) {
  const { can } = usePermissions();
  const canShare = can(PERMISSIONS.PROJECTS_SHARE);
  const { data, isLoading } = useGetProjectUpdatesQuery(project.id);
  const [postUpdate, { isLoading: posting, error }] = usePostProjectUpdateMutation();
  const [body, setBody] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await postUpdate({ id: project.id, body: body.trim(), isPublic: canShare && isPublic }).unwrap();
    setBody("");
    setIsPublic(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <Card className="p-4 sm:p-5">
        <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-3">
          <Textarea aria-label={ADMIN_STRINGS.PROJECT.UPDATE_PLACEHOLDER} placeholder={ADMIN_STRINGS.PROJECT.UPDATE_PLACEHOLDER} rows={5} value={body} onChange={(event) => setBody(event.target.value)} />
          {canShare && (
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} className="h-4 w-4 accent-[var(--brand-accent)]" />
              {ADMIN_STRINGS.PROJECT.UPDATE_PUBLIC}
            </label>
          )}
          <InlineError error={error} />
          <Button type="submit" variant="primary" loading={posting} disabled={!body.trim()} className="self-end">
            {ADMIN_STRINGS.PROJECT.UPDATE_POST}
          </Button>
        </form>
      </Card>
      <div>
        {isLoading ? (
          <Skeleton className="h-40" />
        ) : data?.length ? (
          <ol className="flex flex-col gap-3">
            {data.map((update) => (
              <li key={update.id}>
                <Card className="p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
                    <span className="font-semibold" style={{ color: "var(--foreground)" }}>{update.authorName}</span>
                    <span>{relativeTime(update.createdAt)}</span>
                    <Badge tone={update.isPublic ? "accent" : "muted"} className="ml-auto">
                      {update.isPublic ? <Eye className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      {update.isPublic ? ADMIN_STRINGS.PROJECT.PUBLIC_BADGE : ADMIN_STRINGS.PROJECT.INTERNAL_BADGE}
                    </Badge>
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{update.body}</p>
                </Card>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState title={ADMIN_STRINGS.PROJECT.UPDATES_EMPTY} />
        )}
      </div>
    </div>
  );
}

export function TeamPanel({ project }: { project: ProjectDetail }) {
  const { can } = usePermissions();
  const canManageTeam = can(PERMISSIONS.PROJECTS_MANAGE_TEAM);
  const { data: people } = useGetEmployeesQuery({ limit: PEOPLE_LIMIT, status: EMPLOYEE_STATUS_OPTIONS[0].value }, { skip: !canManageTeam });
  const [addMember, addState] = useAddProjectMemberMutation();
  const [removeMember] = useRemoveProjectMemberMutation();
  const [removing, setRemoving] = useState<ProjectMember | null>(null);
  const [employeeId, setEmployeeId] = useState("");
  const [role, setRole] = useState<string>(MEMBER_ROLE_OPTIONS[1].value);
  const onTeam = useMemo(() => new Set(project.members.map((member) => member.employeeId)), [project.members]);
  const candidates = (people?.data ?? []).filter((person) => !onTeam.has(person.id)).map((person) => ({ value: person.id, label: `${person.name} · ${person.designation}` }));

  const add = async (event: FormEvent) => {
    event.preventDefault();
    await addMember({ id: project.id, employeeId, role }).unwrap();
    setEmployeeId("");
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <Card className="p-2">
        <ul>
          {project.members.map((member) => (
            <li key={member.employeeId} className="flex items-center gap-3 rounded-xl px-3 py-2.5">
              <Avatar name={member.name} url={member.avatarUrl} size={34} />
              <Link href={ADMIN_ROUTES.person(member.employeeId)} className="min-w-0 flex-1 hover:underline">
                <p className="truncate text-sm font-semibold">{member.name}</p>
                <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{member.designation}</p>
              </Link>
              <Badge tone={member.employeeId === project.ownerId ? "accent" : "neutral"}>{labelFor(MEMBER_ROLE_OPTIONS, member.role)}</Badge>
              {canManageTeam && member.employeeId !== project.ownerId && (
                <Button size="sm" variant="ghost" aria-label={`${ADMIN_STRINGS.PROJECT.REMOVE_MEMBER} ${member.name}`} onClick={() => setRemoving(member)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Card>
      {canManageTeam && (
        <Card className="p-4 sm:p-5">
          <form onSubmit={(event) => void add(event).catch(() => undefined)} className="flex flex-col gap-3">
            <h3 className="text-sm font-bold">{ADMIN_STRINGS.PROJECT.ADD_MEMBER}</h3>
            <Select aria-label={ADMIN_STRINGS.PROJECT.PICK_PERSON} value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} options={candidates} placeholder={ADMIN_STRINGS.PROJECT.PICK_PERSON} />
            <Select aria-label={ADMIN_STRINGS.PEOPLE.ROLE} value={role} onChange={(event) => setRole(event.target.value)} options={MEMBER_ROLE_OPTIONS} />
            <InlineError error={addState.error} />
            <Button type="submit" variant="primary" icon={<UserPlus className="h-4 w-4" />} loading={addState.isLoading} disabled={!employeeId}>
              {ADMIN_STRINGS.PROJECT.ADD_MEMBER}
            </Button>
          </form>
        </Card>
      )}
      {removing && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PROJECT.REMOVE_MEMBER_TITLE}
          description={ADMIN_STRINGS.PROJECT.REMOVE_MEMBER_TEXT(removing.name)}
          confirmLabel={ADMIN_STRINGS.PROJECT.REMOVE_MEMBER}
          onConfirm={async () => {
            await removeMember({ id: project.id, employeeId: removing.employeeId }).unwrap();
            setRemoving(null);
          }}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}

export function SharePanel({ project }: { project: ProjectDetail }) {
  const { can } = usePermissions();
  const canShare = can(PERMISSIONS.PROJECTS_SHARE);
  const [enable, enableState] = useEnableTrackingMutation();
  const [disable] = useDisableTrackingMutation();
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState<"rotate" | "disable" | null>(null);
  const token = project.trackingToken;
  const url = token && typeof window !== "undefined" ? `${window.location.origin}${ADMIN_ROUTES.track(token)}` : null;

  const copy = async () => {
    if (!url) return;
    await navigator.clipboard.writeText(url);
    setCopied(true);
  };

  return (
    <Card className="max-w-2xl p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(var(--brand-accent-rgb), 0.14)", color: "var(--accent-ink)" }}>
          <Link2 className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-base font-bold">{ADMIN_STRINGS.PROJECT.SHARE_TITLE}</h3>
          <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PROJECT.SHARE_TEXT}</p>
        </div>
      </div>

      {url ? (
        <div className="mt-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-xl border px-3 py-2.5" style={{ borderColor: "var(--card-border)", backgroundColor: "var(--background)" }}>
            <code className="min-w-0 flex-1 truncate text-xs">{url}</code>
            <Button size="sm" variant="primary" icon={copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} onClick={() => void copy().catch(() => undefined)}>
              {copied ? ADMIN_STRINGS.PROJECT.SHARE_COPIED : ADMIN_STRINGS.PROJECT.SHARE_COPY}
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold" style={{ borderColor: "var(--card-border)" }}>
              <Eye className="h-3.5 w-3.5" />
              {ADMIN_STRINGS.TRACK.EYEBROW}
            </a>
            {canShare && (
              <>
                <Button size="sm" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => setConfirming("rotate")}>
                  {ADMIN_STRINGS.PROJECT.SHARE_ROTATE}
                </Button>
                <Button size="sm" variant="danger" onClick={() => setConfirming("disable")}>
                  {ADMIN_STRINGS.PROJECT.SHARE_DISABLE}
                </Button>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-start gap-3">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.PROJECT.SHARE_OFF}</p>
          {canShare && (
            <Button variant="primary" icon={<Link2 className="h-4 w-4" />} loading={enableState.isLoading} onClick={() => void enable(project.id).unwrap().catch(() => undefined)}>
              {ADMIN_STRINGS.PROJECT.SHARE_CREATE}
            </Button>
          )}
        </div>
      )}
      <div className="mt-3">
        <InlineError error={enableState.error} />
      </div>
      {confirming === "rotate" && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PROJECT.SHARE_ROTATE_TITLE}
          description={ADMIN_STRINGS.PROJECT.SHARE_ROTATE_TEXT}
          confirmLabel={ADMIN_STRINGS.PROJECT.SHARE_ROTATE}
          onConfirm={async () => {
            await enable(project.id).unwrap();
            setCopied(false);
            setConfirming(null);
          }}
          onClose={() => setConfirming(null)}
        />
      )}
      {confirming === "disable" && (
        <ConfirmDialog
          title={ADMIN_STRINGS.PROJECT.SHARE_DISABLE_TITLE}
          description={ADMIN_STRINGS.PROJECT.SHARE_DISABLE_TEXT}
          confirmLabel={ADMIN_STRINGS.PROJECT.SHARE_DISABLE}
          onConfirm={async () => {
            await disable(project.id).unwrap();
            setConfirming(null);
          }}
          onClose={() => setConfirming(null)}
        />
      )}
    </Card>
  );
}
