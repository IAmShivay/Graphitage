"use client";

import { useId, useState, type DragEvent, type FormEvent, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { ADMIN_STRINGS, DRAG_STAGE_TYPE, MIN_STAGES, PERMISSIONS, STAGE_LIMITS } from "@/constants/index";
import { emptyToNull } from "@/lib/admin-format";
import { useCreateStageMutation, useDeleteStageMutation, useGetStagesQuery, useReorderStagesMutation, useUpdateStageMutation } from "@/redux/services/workspaceApi";
import type { Stage } from "@/lib/workspace-types";
import { StageKeys } from "@/components/track-view";
import { AccessDenied, Badge, Button, Card, ConfirmDialog, ErrorNotice, InlineError, Input, PageHeader, Select, Skeleton, cx } from "./ui";
import { usePermissions } from "./use-permissions";

const S = ADMIN_STRINGS.STAGES;

function InlineText({
  value,
  label,
  placeholder,
  maxLength,
  minLength,
  nullable,
  onSave,
  className,
}: {
  value: string;
  label: string;
  placeholder?: string;
  maxLength: number;
  minLength: number;
  nullable?: boolean;
  onSave: (value: string) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState(value);

  const commit = () => {
    const next = draft.trim();
    if (next === value.trim()) return;
    if (!nullable && next.length < minLength) {
      setDraft(value);
      return;
    }
    onSave(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") event.currentTarget.blur();
    if (event.key === "Escape") {
      setDraft(value);
      event.currentTarget.blur();
    }
  };

  return (
    <Input
      aria-label={label}
      placeholder={placeholder}
      maxLength={maxLength}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
      className={className}
    />
  );
}

function StageRow({
  stage,
  index,
  total,
  armed,
  dropTarget,
  onArm,
  onMove,
  onDragOver,
  onDrop,
  onDragEnd,
  onUpdate,
  onDelete,
}: {
  stage: Stage;
  index: number;
  total: number;
  armed: boolean;
  dropTarget: boolean;
  onArm: (armed: boolean) => void;
  onMove: (offset: number) => void;
  onDragOver: () => void;
  onDrop: (draggedId: string) => void;
  onDragEnd: () => void;
  onUpdate: (body: { name?: string; description?: string | null; isFinal?: boolean }) => void;
  onDelete: () => void;
}) {
  const finalId = useId();
  const canDelete = total > MIN_STAGES;

  return (
    <li
      draggable={armed}
      onDragStart={(event: DragEvent) => {
        event.dataTransfer.setData(DRAG_STAGE_TYPE, stage.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      onDragEnd={onDragEnd}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes(DRAG_STAGE_TYPE)) return;
        event.preventDefault();
        onDragOver();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDrop(event.dataTransfer.getData(DRAG_STAGE_TYPE));
      }}
      className="flex flex-col gap-3 border-b px-3 py-3 transition-colors last:border-b-0 sm:flex-row sm:items-start sm:px-4"
      style={{ borderColor: "var(--card-border)", backgroundColor: dropTarget ? "rgba(var(--brand-accent-rgb), 0.08)" : undefined, boxShadow: dropTarget ? "inset 0 2px 0 var(--brand-accent)" : undefined }}
    >
      <div className="flex items-center gap-1 sm:pt-1.5">
        <span
          aria-hidden
          title={S.DRAG(stage.name)}
          onPointerDown={() => onArm(true)}
          onPointerUp={() => onArm(false)}
          className="hidden h-8 w-6 cursor-grab items-center justify-center rounded-md active:cursor-grabbing sm:flex"
          style={{ color: "var(--text-muted)" }}
        >
          <GripVertical className="h-4 w-4" />
        </span>
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={index === 0}
          aria-label={S.MOVE_UP(stage.name)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border disabled:opacity-30"
          style={{ borderColor: "var(--card-border)" }}
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={index === total - 1}
          aria-label={S.MOVE_DOWN(stage.name)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border disabled:opacity-30"
          style={{ borderColor: "var(--card-border)" }}
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <InlineText
          key={`name-${stage.name}`}
          value={stage.name}
          label={S.RENAME(stage.name)}
          minLength={STAGE_LIMITS.NAME_MIN}
          maxLength={STAGE_LIMITS.NAME_MAX}
          onSave={(name) => onUpdate({ name })}
          className="font-semibold"
        />
        <InlineText
          key={`description-${stage.description ?? ""}`}
          value={stage.description ?? ""}
          label={S.DESCRIBE(stage.name)}
          placeholder={S.DESCRIPTION_PLACEHOLDER}
          minLength={0}
          maxLength={STAGE_LIMITS.DESCRIPTION_MAX}
          nullable
          onSave={(description) => onUpdate({ description: emptyToNull(description) })}
          className="py-2 text-xs"
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor={finalId} className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
            <input id={finalId} type="checkbox" checked={stage.isFinal} onChange={(event) => onUpdate({ isFinal: event.target.checked })} className="h-4 w-4 accent-[var(--brand-accent)]" />
            {S.FINAL}
          </label>
          <Badge tone={stage.projectCount > 0 ? "accent" : "muted"}>{S.PROJECTS(stage.projectCount)}</Badge>
        </div>
      </div>

      <div className="flex justify-end sm:pt-1">
        <Button size="sm" variant="danger" icon={<Trash2 className="h-3.5 w-3.5" />} disabled={!canDelete} title={canDelete ? undefined : S.MIN_REACHED} aria-label={S.DELETE(stage.name)} onClick={onDelete}>
          {ADMIN_STRINGS.FORM.DELETE}
        </Button>
      </div>
    </li>
  );
}

function AddStage() {
  const [createStage, { isLoading, error }] = useCreateStageMutation();
  const [name, setName] = useState("");
  const [isFinal, setIsFinal] = useState(false);
  const nameId = useId();
  const finalId = useId();
  const trimmed = name.trim();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    await createStage({ name: trimmed, isFinal }).unwrap();
    setName("");
    setIsFinal(false);
  };

  return (
    <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="flex flex-col gap-3 border-t px-3 py-4 sm:px-4" style={{ borderColor: "var(--card-border)" }}>
      <label htmlFor={nameId} className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
        {S.NEW}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Input id={nameId} placeholder={S.NEW_PLACEHOLDER} maxLength={STAGE_LIMITS.NAME_MAX} value={name} onChange={(event) => setName(event.target.value)} className="sm:flex-1" />
        <label htmlFor={finalId} className="flex shrink-0 cursor-pointer items-center gap-2 text-xs font-semibold">
          <input id={finalId} type="checkbox" checked={isFinal} onChange={(event) => setIsFinal(event.target.checked)} className="h-4 w-4 accent-[var(--brand-accent)]" />
          {S.FINAL}
        </label>
        <Button type="submit" variant="primary" icon={<Plus className="h-4 w-4" />} loading={isLoading} disabled={trimmed.length < STAGE_LIMITS.NAME_MIN}>
          {S.NEW}
        </Button>
      </div>
      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{S.FINAL_HINT}</p>
      <InlineError error={error} />
    </form>
  );
}

function DeleteStage({ stage, stages, onClose }: { stage: Stage; stages: Stage[]; onClose: () => void }) {
  const [deleteStage] = useDeleteStageMutation();
  const [moveTo, setMoveTo] = useState("");
  const selectId = useId();
  const needsMove = stage.projectCount > 0;
  const targets = stages.filter((option) => option.id !== stage.id).map((option) => ({ value: option.key, label: option.name }));

  return (
    <ConfirmDialog
      title={S.DELETE_TITLE}
      description={S.DELETE_TEXT(stage.name)}
      confirmLabel={S.DELETE(stage.name)}
      confirmText={stage.name}
      confirmDisabled={needsMove && !moveTo}
      onConfirm={async () => {
        await deleteStage({ id: stage.id, moveTo: needsMove ? moveTo : undefined }).unwrap();
        onClose();
      }}
      onClose={onClose}
    >
      {needsMove && (
        <div>
          <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            {S.MOVE_TO}
          </label>
          <Select id={selectId} required value={moveTo} onChange={(event) => setMoveTo(event.target.value)} options={targets} placeholder={S.MOVE_TO_PLACEHOLDER} />
          <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>{S.MOVE_TO_HINT(stage.projectCount)}</p>
        </div>
      )}
    </ConfirmDialog>
  );
}

function Preview({ stages }: { stages: Stage[] }) {
  const index = Math.min(STAGE_LIMITS.PREVIEW_INDEX, stages.length - 1);
  return (
    <Card className="p-4 sm:p-5">
      <h2 className="text-sm font-bold">{S.PREVIEW}</h2>
      <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>{S.PREVIEW_NOTE}</p>
      <div className="mt-4">
        <StageKeys stages={stages.map(({ key, name }) => ({ key, name }))} stageIndex={index} />
      </div>
    </Card>
  );
}

function StagesManager() {
  const { data: stages, isLoading, error, refetch } = useGetStagesQuery();
  const [updateStage, updateState] = useUpdateStageMutation();
  const [reorderStages, reorderState] = useReorderStagesMutation();
  const [armedId, setArmedId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Stage | null>(null);
  const list = stages ?? [];

  const reorder = (ids: string[]) => void reorderStages(ids).unwrap().catch(() => undefined);

  const move = (index: number, offset: number) => {
    const target = index + offset;
    if (target < 0 || target >= list.length) return;
    const ids = list.map((stage) => stage.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    reorder(ids);
  };

  const dropOn = (targetId: string, draggedId: string) => {
    setDropId(null);
    setArmedId(null);
    if (!draggedId || draggedId === targetId) return;
    const ids = list.map((stage) => stage.id);
    const from = ids.indexOf(draggedId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0) return;
    ids.splice(from, 1);
    ids.splice(to, 0, draggedId);
    reorder(ids);
  };

  const update = (id: string, body: { name?: string; description?: string | null; isFinal?: boolean }) => void updateStage({ id, body }).unwrap().catch(() => undefined);

  return (
    <>
      <PageHeader eyebrow={ADMIN_STRINGS.SETTINGS.EYEBROW} title={S.TITLE} subtitle={S.SUBTITLE} />
      {error ? (
        <ErrorNotice error={error} onRetry={refetch} />
      ) : isLoading ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="grid max-w-5xl gap-4">
          <InlineError error={updateState.error ?? reorderState.error} />
          <Card className={cx("overflow-hidden transition-opacity", reorderState.isLoading && "opacity-80")}>
            <ol aria-label={S.TITLE} onDragLeave={(event) => event.currentTarget === event.target && setDropId(null)}>
              {list.map((stage, index) => (
                <StageRow
                  key={stage.id}
                  stage={stage}
                  index={index}
                  total={list.length}
                  armed={armedId === stage.id}
                  dropTarget={dropId === stage.id}
                  onArm={(armed) => setArmedId(armed ? stage.id : null)}
                  onMove={(offset) => move(index, offset)}
                  onDragOver={() => setDropId(stage.id)}
                  onDrop={(draggedId) => dropOn(stage.id, draggedId)}
                  onDragEnd={() => {
                    setArmedId(null);
                    setDropId(null);
                  }}
                  onUpdate={(body) => update(stage.id, body)}
                  onDelete={() => setRemoving(stage)}
                />
              ))}
            </ol>
            <AddStage />
          </Card>
          {list.length > 0 && <Preview stages={list} />}
        </div>
      )}
      {removing && <DeleteStage stage={removing} stages={list} onClose={() => setRemoving(null)} />}
    </>
  );
}

export function StagesView() {
  const { can } = usePermissions();
  if (!can(PERMISSIONS.STAGES_MANAGE)) return <AccessDenied />;
  return <StagesManager />;
}
