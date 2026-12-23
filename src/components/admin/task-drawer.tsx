"use client";

import { useState, type FormEvent } from "react";
import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { ADMIN_STRINGS, PERMISSIONS, PRIORITY_OPTIONS, TASK_STATUS_OPTIONS, WORKSPACE_VALUES } from "@/constants/index";
import { emptyToNull, formatDate, isOverdue, labelFor, relativeTime, toneFor } from "@/lib/admin-format";
import {
  useAddCommentMutation,
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useGetCommentsQuery,
  useGetTaskQuery,
  useUpdateTaskMutation,
} from "@/redux/services/workspaceApi";
import type { ProjectMember, Task, TaskInput } from "@/lib/workspace-types";
import { Avatar, Badge, Button, ConfirmDialog, ErrorNotice, Field, InlineError, Input, Modal, Select, Skeleton, Textarea } from "./ui";
import { usePermissions } from "./use-permissions";

interface TaskFormState {
  title: string;
  description: string;
  status: string;
  priority: string;
  assigneeId: string;
  reviewerId: string;
  dueDate: string;
  estimateHours: string;
}

const toFormState = (task?: Partial<Task>, status?: string): TaskFormState => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  status: task?.status ?? status ?? TASK_STATUS_OPTIONS[0].value,
  priority: task?.priority ?? PRIORITY_OPTIONS[1].value,
  assigneeId: task?.assigneeId ?? "",
  reviewerId: task?.reviewerId ?? "",
  dueDate: task?.dueDate ?? "",
  estimateHours: task?.estimateHours ? String(Number(task.estimateHours)) : "",
});

const toInput = (form: TaskFormState): TaskInput => ({
  title: form.title.trim(),
  description: emptyToNull(form.description),
  status: form.status,
  priority: form.priority,
  assigneeId: form.assigneeId || null,
  reviewerId: form.reviewerId || null,
  dueDate: form.dueDate || null,
  estimateHours: form.estimateHours ? Number(form.estimateHours) : null,
});

function TaskFields({ form, onChange, members, disabled }: { form: TaskFormState; onChange: (form: TaskFormState) => void; members: ProjectMember[]; disabled?: boolean }) {
  const set = (key: keyof TaskFormState) => (value: string) => onChange({ ...form, [key]: value });
  const memberOptions = members.map((member) => ({ value: member.employeeId, label: member.name }));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={ADMIN_STRINGS.TASK.TITLE} className="sm:col-span-2">
        {(id) => <Input id={id} required disabled={disabled} value={form.title} onChange={(event) => set("title")(event.target.value)} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.ASSIGNEE}>
        {(id) => <Select id={id} disabled={disabled} value={form.assigneeId} onChange={(event) => set("assigneeId")(event.target.value)} options={memberOptions} placeholder={ADMIN_STRINGS.TASK.UNASSIGNED} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.REVIEWER}>
        {(id) => <Select id={id} disabled={disabled} value={form.reviewerId} onChange={(event) => set("reviewerId")(event.target.value)} options={memberOptions} placeholder={ADMIN_STRINGS.TASK.NO_REVIEWER} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.PRIORITY}>
        {(id) => <Select id={id} disabled={disabled} value={form.priority} onChange={(event) => set("priority")(event.target.value)} options={PRIORITY_OPTIONS} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.DUE} optional>
        {(id) => <Input id={id} type="date" disabled={disabled} value={form.dueDate} onChange={(event) => set("dueDate")(event.target.value)} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.ESTIMATE} optional>
        {(id) => <Input id={id} type="number" min={0.5} step={0.5} disabled={disabled} value={form.estimateHours} onChange={(event) => set("estimateHours")(event.target.value)} />}
      </Field>
      <Field label={ADMIN_STRINGS.TASK.DESCRIPTION} optional className="sm:col-span-2">
        {(id) => <Textarea id={id} rows={4} disabled={disabled} value={form.description} onChange={(event) => set("description")(event.target.value)} />}
      </Field>
    </div>
  );
}

export function NewTaskModal({ projectId, members, status, parentTaskId, onClose }: { projectId: string; members: ProjectMember[]; status?: string; parentTaskId?: string; onClose: () => void }) {
  const [form, setForm] = useState(() => toFormState(undefined, status));
  const [createTask, { isLoading, error }] = useCreateTaskMutation();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await createTask({ ...toInput(form), projectId, parentTaskId }).unwrap();
    onClose();
  };

  return (
    <Modal
      open
      wide
      onClose={onClose}
      title={parentTaskId ? ADMIN_STRINGS.TASK.ADD_SUBTASK : ADMIN_STRINGS.TASK.NEW_TITLE}
      footer={
        <>
          <Button onClick={onClose}>{ADMIN_STRINGS.FORM.CANCEL}</Button>
          <Button type="submit" form="new-task-form" variant="primary" loading={isLoading} disabled={form.title.trim().length < 2}>
            {ADMIN_STRINGS.TASK.CREATE}
          </Button>
        </>
      }
    >
      <form id="new-task-form" onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-4">
        <TaskFields form={form} onChange={setForm} members={members} />
        <Field label={ADMIN_STRINGS.TASK.STATUS}>
          {(id) => <Select id={id} value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })} options={TASK_STATUS_OPTIONS} />}
        </Field>
        <InlineError error={error} />
      </form>
    </Modal>
  );
}

function Comments({ taskId }: { taskId: string }) {
  const { data, isLoading } = useGetCommentsQuery(taskId);
  const [addComment, { isLoading: posting, error }] = useAddCommentMutation();
  const [body, setBody] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await addComment({ id: taskId, body: body.trim() }).unwrap();
    setBody("");
  };

  return (
    <section>
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold">
        <MessageSquare className="h-4 w-4" style={{ color: "var(--accent-ink)" }} />
        {ADMIN_STRINGS.TASK.COMMENTS}
      </h3>
      {isLoading ? (
        <Skeleton className="h-16" />
      ) : data?.length ? (
        <ol className="mb-3 flex flex-col gap-3">
          {data.map((comment) => (
            <li key={comment.id} className="flex gap-2.5">
              <Avatar name={comment.authorName} url={comment.authorAvatarUrl} size={28} />
              <div className="min-w-0 flex-1 rounded-xl px-3 py-2" style={{ backgroundColor: "var(--card-bg)" }}>
                <p className="text-xs">
                  <span className="font-semibold">{comment.authorName}</span>
                  <span style={{ color: "var(--text-muted)" }}> · {relativeTime(comment.createdAt)}</span>
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{comment.body}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mb-3 text-sm" style={{ color: "var(--text-muted)" }}>{ADMIN_STRINGS.TASK.NO_COMMENTS}</p>
      )}
      <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-2">
        <Textarea aria-label={ADMIN_STRINGS.TASK.COMMENT_PLACEHOLDER} placeholder={ADMIN_STRINGS.TASK.COMMENT_PLACEHOLDER} rows={2} value={body} onChange={(event) => setBody(event.target.value)} />
        <InlineError error={error} />
        <div className="flex justify-end">
          <Button type="submit" size="sm" variant="primary" loading={posting} disabled={!body.trim()}>
            {ADMIN_STRINGS.TASK.COMMENT_POST}
          </Button>
        </div>
      </form>
    </section>
  );
}

function TaskEditor({ taskId, members, onClose, onAddSubtask }: { taskId: string; members: ProjectMember[]; onClose: () => void; onAddSubtask: (parentId: string) => void }) {
  const { data: task, isLoading, error, refetch } = useGetTaskQuery(taskId);
  const [updateTask, updateState] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const { can } = usePermissions();
  const [draft, setDraft] = useState<TaskFormState | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (isLoading) return <Skeleton className="h-72" />;
  if (error || !task) return <ErrorNotice error={error} onRetry={refetch} />;

  const form = draft ?? toFormState(task);
  const canEdit = task.canManage;
  const late = isOverdue(task.dueDate, task.status === WORKSPACE_VALUES.TASK_DONE);
  const canDelete = can(PERMISSIONS.TASKS_DELETE);

  const save = async () => {
    const body = canEdit ? toInput(form) : { status: form.status };
    await updateTask({ id: task.id, body }).unwrap();
    setDraft(null);
  };

  const remove = async () => {
    await deleteTask(task.id).unwrap();
    setDeleting(false);
    onClose();
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>{task.projectCode}</span>
        <Badge tone={toneFor(TASK_STATUS_OPTIONS, task.status)}>{labelFor(TASK_STATUS_OPTIONS, task.status)}</Badge>
        {late && <Badge tone="danger">{ADMIN_STRINGS.TASK.OVERDUE} · {formatDate(task.dueDate)}</Badge>}
      </div>

      <TaskFields form={form} onChange={setDraft} members={members} disabled={!canEdit} />

      <Field label={ADMIN_STRINGS.TASK.STATUS}>
        {(id) => <Select id={id} value={form.status} onChange={(event) => setDraft({ ...form, status: event.target.value })} options={TASK_STATUS_OPTIONS} />}
      </Field>

      <InlineError error={updateState.error} />
      <div className="flex flex-wrap justify-between gap-2">
        {canDelete ? (
          <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => setDeleting(true)}>
            {ADMIN_STRINGS.TASK.DELETE}
          </Button>
        ) : (
          <span />
        )}
        <Button variant="primary" loading={updateState.isLoading} disabled={!draft} onClick={() => void save().catch(() => undefined)}>
          {ADMIN_STRINGS.TASK.SAVE}
        </Button>
      </div>

      {!task.parentTaskId && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold">{ADMIN_STRINGS.TASK.SUBTASKS}</h3>
            <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => onAddSubtask(task.id)}>
              {ADMIN_STRINGS.TASK.ADD_SUBTASK}
            </Button>
          </div>
          {task.subtasks.length ? (
            <ul className="flex flex-col gap-1.5">
              {task.subtasks.map((sub) => (
                <li key={sub.id} className="flex items-center gap-2 rounded-xl border px-3 py-2 text-sm" style={{ borderColor: "var(--card-border)" }}>
                  <span className="min-w-0 flex-1 truncate">{sub.title}</span>
                  {sub.assigneeName && <Avatar name={sub.assigneeName} url={sub.assigneeAvatarUrl} size={22} />}
                  <Badge tone={toneFor(TASK_STATUS_OPTIONS, sub.status)}>{labelFor(TASK_STATUS_OPTIONS, sub.status)}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      )}

      <Comments taskId={task.id} />

      {deleting && (
        <ConfirmDialog
          title={ADMIN_STRINGS.TASK.DELETE_TITLE}
          description={ADMIN_STRINGS.TASK.DELETE_TEXT(task.title, task.subtasks.length)}
          confirmLabel={ADMIN_STRINGS.TASK.DELETE}
          onConfirm={remove}
          onClose={() => setDeleting(false)}
        />
      )}
    </div>
  );
}

export function TaskDrawer({ taskId, members, onClose, projectId }: { taskId: string; members: ProjectMember[]; onClose: () => void; projectId: string }) {
  const [subtaskParent, setSubtaskParent] = useState<string | null>(null);
  const { data: task } = useGetTaskQuery(taskId);
  return (
    <>
      <Modal open wide onClose={onClose} title={task?.title ?? ADMIN_STRINGS.TASK.TITLE}>
        <TaskEditor key={taskId} taskId={taskId} members={members} onClose={onClose} onAddSubtask={setSubtaskParent} />
      </Modal>
      {subtaskParent && <NewTaskModal projectId={projectId} members={members} parentTaskId={subtaskParent} onClose={() => setSubtaskParent(null)} />}
    </>
  );
}
