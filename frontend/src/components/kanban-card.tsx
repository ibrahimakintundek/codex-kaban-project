"use client";

import { GripVertical, Trash2 } from "lucide-react";
import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Card } from "@/lib/board";
import { slugify } from "@/lib/board";

type KanbanCardProps = {
  card: Card;
  onDelete: (cardId: string) => void;
};

type KanbanCardShellProps = {
  card: Card;
  isDragging?: boolean;
  dragHandle?: ReactNode;
  onDelete?: (cardId: string) => void;
  style?: CSSProperties;
};

export function KanbanCard({ card, onDelete }: KanbanCardProps) {
  const {
    attributes,
    isDragging,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: card.id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <KanbanCardShell
      ref={setNodeRef}
      card={card}
      isDragging={isDragging}
      onDelete={onDelete}
      style={style}
      dragHandle={
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="card-icon cursor-grab text-slate-400 active:cursor-grabbing"
          aria-label={`Drag ${card.title}`}
          data-testid={`drag-${slugify(card.title)}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical aria-hidden="true" size={18} strokeWidth={2.2} />
        </button>
      }
    />
  );
}

export const KanbanCardPreview = ({ card }: { card: Card }) => (
  <KanbanCardShell card={card} isDragging />
);

const KanbanCardShell = forwardRef<HTMLElement, KanbanCardShellProps>(
  function KanbanCardShell(
    { card, dragHandle, isDragging = false, onDelete, style },
    ref,
  ) {
    return (
      <article
        ref={ref}
        style={style}
        data-testid={`card-${slugify(card.title)}`}
        className={[
          "group rounded-[7px] border border-slate-200 bg-white p-4 shadow-[0_6px_18px_rgba(3,33,71,0.08)] transition",
          "hover:-translate-y-0.5 hover:border-[#209dd7]/45 hover:shadow-[0_12px_28px_rgba(3,33,71,0.12)]",
          isDragging ? "opacity-80 ring-2 ring-[#209dd7]" : "",
        ].join(" ")}
      >
        <div className="grid grid-cols-[24px_1fr_28px] items-start gap-2">
          <div className="pt-0.5">{dragHandle}</div>
          <div className="min-w-0">
            <h3 className="text-[0.94rem] font-semibold leading-5 text-[#032147]">
              {card.title}
            </h3>
            <p className="mt-2 text-[0.9rem] leading-5 text-slate-500">
              {card.details}
            </p>
          </div>
          {onDelete ? (
            <button
              type="button"
              className="card-icon text-slate-400 opacity-80 transition hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100"
              aria-label={`Delete ${card.title}`}
              title={`Delete ${card.title}`}
              onClick={() => onDelete(card.id)}
            >
              <Trash2 aria-hidden="true" size={18} strokeWidth={2} />
            </button>
          ) : null}
        </div>
      </article>
    );
  },
);
