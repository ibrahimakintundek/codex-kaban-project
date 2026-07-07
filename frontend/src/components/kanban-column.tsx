"use client";

import { Check, Pencil, Plus, X } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Column } from "@/lib/board";
import { columnDropId, slugify } from "@/lib/board";
import { KanbanCard } from "./kanban-card";

type ColumnTone = "yellow" | "blue" | "purple";

const toneClasses: Record<ColumnTone, string> = {
  yellow: "border-t-[#ecad0a]",
  blue: "border-t-[#209dd7]",
  purple: "border-t-[#753991]",
};

type KanbanColumnProps = {
  column: Column;
  tone: ColumnTone;
  onAddCard: (columnId: string, title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
  onRenameColumn: (columnId: string, name: string) => void;
};

export function KanbanColumn({
  column,
  onAddCard,
  onDeleteCard,
  onRenameColumn,
  tone,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: columnDropId(column.id),
  });
  const cardIds = useMemo(() => column.cards.map((card) => card.id), [column]);

  return (
    <section
      className={[
        "flex min-h-[42rem] min-w-[18rem] flex-col rounded-[7px] border border-slate-200 border-t-4 bg-slate-50/95 shadow-[0_12px_28px_rgba(3,33,71,0.08)]",
        toneClasses[tone],
      ].join(" ")}
      data-testid="kanban-column"
      aria-label={`${column.name} column`}
    >
      <ColumnHeader column={column} onRenameColumn={onRenameColumn} />
      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          data-testid={`column-${column.id}`}
          className={[
            "flex flex-1 flex-col gap-3 px-2.5 pb-2.5 transition-colors",
            isOver ? "bg-[#209dd7]/5" : "",
          ].join(" ")}
        >
          {column.cards.map((card) => (
            <KanbanCard
              key={card.id}
              card={card}
              onDelete={onDeleteCard}
            />
          ))}
          <AddCardForm column={column} onAddCard={onAddCard} />
        </div>
      </SortableContext>
    </section>
  );
}

function ColumnHeader({
  column,
  onRenameColumn,
}: {
  column: Column;
  onRenameColumn: (columnId: string, name: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftName, setDraftName] = useState(column.name);

  const submitRename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextName = draftName.trim();

    onRenameColumn(column.id, nextName);
    setDraftName(nextName || column.name);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <form
        className="grid grid-cols-[1fr_32px_32px] items-center gap-1 px-4 py-4"
        onSubmit={submitRename}
      >
        <input
          className="h-9 min-w-0 rounded-[6px] border border-[#209dd7] bg-white px-2.5 text-[0.95rem] font-semibold text-[#032147] outline-none ring-2 ring-[#209dd7]/10"
          aria-label={`${column.name} column name`}
          value={draftName}
          onChange={(event) => setDraftName(event.target.value)}
          autoFocus
        />
        <button
          type="submit"
          className="icon-button bg-[#753991] text-white hover:bg-[#65317d]"
          aria-label="Save column name"
          title="Save column name"
        >
          <Check aria-hidden="true" size={17} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          className="icon-button text-slate-500 hover:bg-slate-100"
          aria-label="Cancel rename"
          title="Cancel rename"
          onClick={() => {
            setDraftName(column.name);
            setIsEditing(false);
          }}
        >
          <X aria-hidden="true" size={17} strokeWidth={2.2} />
        </button>
      </form>
    );
  }

  return (
    <div className="grid grid-cols-[1fr_28px_28px] items-center gap-2 px-5 py-5">
      <h2 className="truncate text-[1.02rem] font-semibold text-[#032147]">
        {column.name}
      </h2>
      <button
        type="button"
        className="card-icon text-[#209dd7] hover:bg-[#209dd7]/10"
        aria-label={`Rename ${column.name}`}
        title={`Rename ${column.name}`}
        onClick={() => setIsEditing(true)}
      >
        <Pencil aria-hidden="true" size={17} strokeWidth={2.1} />
      </button>
      <span className="text-right text-[1.05rem] font-medium text-slate-500">
        {column.cards.length}
      </span>
    </div>
  );
}

function AddCardForm({
  column,
  onAddCard,
}: {
  column: Column;
  onAddCard: (columnId: string, title: string, details: string) => void;
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const canSubmit = title.trim().length > 0 && details.trim().length > 0;

  const resetForm = () => {
    setTitle("");
    setDetails("");
    setIsAdding(false);
  };

  const submitCard = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!canSubmit) {
      return;
    }

    onAddCard(column.id, title, details);
    resetForm();
  };

  if (!isAdding) {
    return (
      <button
        type="button"
        className="mt-auto flex h-[3.25rem] items-center justify-center gap-2 rounded-[7px] border border-dashed border-[#209dd7] bg-white/70 px-3 text-[0.95rem] font-semibold text-[#209dd7] transition hover:bg-[#209dd7]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#209dd7]/35"
        aria-label={`Add card to ${column.name}`}
        onClick={() => setIsAdding(true)}
      >
        <Plus aria-hidden="true" size={21} strokeWidth={2.1} />
        Add card
      </button>
    );
  }

  return (
    <form
      className="mt-auto rounded-[7px] border border-[#209dd7]/35 bg-white p-3 shadow-[0_10px_24px_rgba(3,33,71,0.08)]"
      onSubmit={submitCard}
    >
      <label className="sr-only" htmlFor={`card-title-${column.id}`}>
        Card title
      </label>
      <input
        id={`card-title-${column.id}`}
        className="h-10 w-full rounded-[6px] border border-slate-200 px-3 text-[0.92rem] font-semibold text-[#032147] outline-none transition focus:border-[#209dd7] focus:ring-2 focus:ring-[#209dd7]/10"
        placeholder="Card title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />
      <label className="sr-only" htmlFor={`card-details-${column.id}`}>
        Card details
      </label>
      <textarea
        id={`card-details-${column.id}`}
        className="mt-2 min-h-20 w-full resize-none rounded-[6px] border border-slate-200 px-3 py-2 text-[0.9rem] leading-5 text-slate-600 outline-none transition focus:border-[#209dd7] focus:ring-2 focus:ring-[#209dd7]/10"
        placeholder="Card details"
        value={details}
        onChange={(event) => setDetails(event.target.value)}
      />
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          className="h-9 rounded-[6px] px-3 text-[0.84rem] font-semibold text-slate-500 transition hover:bg-slate-100"
          onClick={resetForm}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="h-9 rounded-[6px] bg-[#753991] px-3 text-[0.84rem] font-semibold text-white shadow-[0_8px_18px_rgba(117,57,145,0.22)] transition hover:bg-[#65317d] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
          disabled={!canSubmit}
        >
          Add card
        </button>
      </div>
      <span className="sr-only" data-testid={`new-card-state-${slugify(column.name)}`}>
        Adding card to {column.name}
      </span>
    </form>
  );
}
