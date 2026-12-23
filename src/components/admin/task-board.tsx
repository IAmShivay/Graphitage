"use client";

import { useState, type DragEvent } from "react";
import { CalendarDays, CheckSquare, MessageSquare, Plus } from "lucide-react";
import { ADMIN_STRINGS, DRAG_TASK_TYPE, PRIORITY_OPTIONS, TASK_STATUS_OPTIONS, WORKSPACE_VALUES } from "@/constants/index";
import { formatDate, isOverdue, toneFor, toneStyle } from "@/lib/admin-format";
import { useGetTasksQuery, useUpdateTaskMutation } from "@/redux/services/workspaceApi";
import type { Task } from "@/lib/workspace-types";
import { Avatar, ErrorNotice, InlineError, Skeleton, cx } from "./ui";

const BOARD_LIMIT = 500;

function TaskCard({
  task,
  dragging,
  onDragStart,
  onDragEnd,
  onOpen,
  onMove,
}: {
  task: Task;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onOpen: () => void;
  onMove: (status: string) => void;
}) {
  const late = isOverdue(task.dueDate, task.status === WORKSPACE_VALUES.TASK_DONE);
  const priorityTone = toneFor(PRIORITY_OPTIONS, task.priority);

  return (
    <div
      draggable
      onDragStart={(event: DragEvent) => {
        event.dataTransfer.setData(DRAG_TASK_TYPE, task.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={cx(
        "group cursor-grab rounded-xl border p-3 transition-[border-color,opacity] hover:border-[var(--brand-accent)] active:cursor-grabbing",
        dragging && "opacity-45",
      )}
      style={{ backgroundColor: "var(--background)", borderColor: "var(--card-border)" }}
    >
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <div className="flex items-start gap-2">
          <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: toneStyle(priorityTone).color }} />
          <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">{task.title}</span>
        </div>
        <div className="mt-3 flex items-center gap-2.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          {task.dueDate && (
            <span className="inline-flex items-center gap-1 font-medium" style={{ color: late ? "var(--admin-danger)" : undefined }}>
              <CalendarDays className="h-3 w-3" />
              {formatDate(task.dueDate)}
            </span>
          )}
          {task.subtaskCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <CheckSquare className="h-3 w-3" />
              {task.subtaskCount}
            </span>
          )}
          {task.commentCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {task.commentCount}
            </span>
          )}
          <span className="ml-auto">{task.assigneeName && <Avatar name={task.assigneeName} url={task.assigneeAvatarUrl} size={22} />}</span>
        </div>
      </button>
      <label className="mt-2 block lg:sr-only lg:focus-within:not-sr-only lg:focus-within:mt-2">
        <span className="sr-only">{ADMIN_STRINGS.PROJECT.MOVE_TO}</span>
        <select
          value={task.status}
          onChange={(event) => onMove(event.target.value)}
          className="w-full rounded-lg border px-2 py-1 text-xs"
          style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)", color: "var(--foreground)" }}
        >
          {TASK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {ADMIN_STRINGS.PROJECT.MOVE_TO}: {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function TaskBoard({ projectId, canManage, onOpenTask, onAddTask }: { projectId: string; canManage: boolean; onOpenTask: (id: string) => void; onAddTask: (status: string) => void }) {
  const { data, isLoading, error, refetch } = useGetTasksQuery({ projectId, topLevel: WORKSPACE_VALUES.FLAG_ON, limit: BOARD_LIMIT });
  const [updateTask, { error: moveError }] = useUpdateTaskMutation();
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const move = (taskId: string, status: string) => {
    const task = data?.data.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    void updateTask({ id: taskId, body: { status } }).unwrap().catch(() => undefined);
  };

  if (isLoading) {
    return (
      <div className="grid gap-3 lg:grid-cols-5">
        {TASK_STATUS_OPTIONS.map((option) => (
          <Skeleton key={option.value} className="h-64" />
        ))}
      </div>
    );
  }
  if (error) return <ErrorNotice error={error} onRetry={refetch} />;

  return (
    <div className="flex flex-col gap-3">
      <InlineError error={moveError} />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0">
        {TASK_STATUS_OPTIONS.map((column) => {
          const tasks = data?.data.filter((task) => task.status === column.value) ?? [];
          const active = dropTarget === column.value;
          return (
            <section
              key={column.value}
              onDragOver={(event) => {
                if (!event.dataTransfer.types.includes(DRAG_TASK_TYPE)) return;
                event.preventDefault();
                setDropTarget(column.value);
              }}
              onDragLeave={() => setDropTarget((current) => (current === column.value ? null : current))}
              onDrop={(event) => {
                event.preventDefault();
                setDropTarget(null);
                setDraggingId(null);
                move(event.dataTransfer.getData(DRAG_TASK_TYPE), column.value);
              }}
              className={cx("flex w-[78vw] max-w-[20rem] shrink-0 snap-start flex-col gap-2 rounded-2xl border p-2.5 transition-colors sm:w-72 lg:w-auto lg:max-w-none")}
              style={{ backgroundColor: "var(--card-bg)", borderColor: active ? "var(--brand-accent)" : "var(--card-border)" }}
            >
              <header className="flex items-center justify-between px-1 py-1">
                <h3 className="flex min-w-0 items-center gap-2 text-[13px] font-bold">
                  <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: toneStyle(column.tone).color }} />
                  <span className="truncate">{column.label}</span>
                  <span className="font-mono font-normal" style={{ color: "var(--text-muted)" }}>{tasks.length}</span>
                </h3>
                {canManage && (
                  <button type="button" onClick={() => onAddTask(column.value)} aria-label={`${ADMIN_STRINGS.PROJECT.ADD_TASK}: ${column.label}`} className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-[var(--background)]">
                    <Plus className="h-4 w-4" />
                  </button>
                )}
              </header>
              <div className="flex min-h-24 flex-col gap-2">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    dragging={draggingId === task.id}
                    onDragStart={() => setDraggingId(task.id)}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropTarget(null);
                    }}
                    onOpen={() => onOpenTask(task.id)}
                    onMove={(status) => move(task.id, status)}
                  />
                ))}
                {!tasks.length && (
                  <p className="rounded-xl border border-dashed px-3 py-6 text-center text-xs" style={{ borderColor: "var(--card-border)", color: "var(--text-muted)" }}>
                    {active ? ADMIN_STRINGS.PROJECT.DROP_HERE : ADMIN_STRINGS.PROJECT.NO_TASKS}
                  </p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
