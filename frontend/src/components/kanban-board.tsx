"use client";

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragOverEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { LayoutGrid } from "lucide-react";
import { useMemo, useState } from "react";
import {
  addCard,
  createCard,
  createInitialBoard,
  deleteCard,
  findCard,
  getDropTarget,
  moveCard,
  renameColumn,
} from "@/lib/board";
import { KanbanCardPreview } from "./kanban-card";
import { KanbanColumn } from "./kanban-column";

const columnTones = ["yellow", "blue", "purple", "yellow", "blue"] as const;

export function KanbanBoard() {
  const [columns, setColumns] = useState(createInitialBoard);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );
  const activeCard = useMemo(
    () => (activeCardId ? findCard(columns, activeCardId) : null),
    [activeCardId, columns],
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over) {
      return;
    }

    setColumns((currentColumns) => {
      const target = getDropTarget(currentColumns, String(over.id));

      if (!target) {
        return currentColumns;
      }

      return moveCard(
        currentColumns,
        String(active.id),
        target.columnId,
        target.index,
      );
    });
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    if (!over) {
      return;
    }

    setColumns((currentColumns) => {
      const target = getDropTarget(currentColumns, String(over.id));

      if (!target) {
        return currentColumns;
      }

      return moveCard(
        currentColumns,
        String(active.id),
        target.columnId,
        target.index,
      );
    });
  };

  return (
    <div className="min-h-screen overflow-hidden bg-[#f6f8fb] text-[#032147]">
      <header className="border-b-4 border-[#209dd7] bg-[#032147] text-white shadow-[0_10px_26px_rgba(3,33,71,0.18)]">
        <div className="mx-auto flex h-[74px] w-full max-w-[1720px] items-center justify-between px-6 sm:px-9">
          <div className="flex items-center gap-4">
            <span className="relative h-8 w-8" aria-hidden="true">
              <span className="absolute left-0 top-0 h-5 w-5 rounded-[4px] border-[3px] border-[#ecad0a]" />
              <span className="absolute bottom-0 right-0 h-5 w-5 rounded-[4px] border-[3px] border-[#ecad0a]" />
            </span>
            <span className="text-[1.7rem] font-semibold tracking-normal">
              Kanban
            </span>
          </div>
          <div className="flex items-center gap-6">
            <span className="hidden h-8 w-px bg-white/25 sm:block" />
            <span
              className="grid h-10 w-10 place-items-center rounded-[7px] border border-white/35 bg-white/10 text-white"
              aria-hidden="true"
            >
              <LayoutGrid size={22} strokeWidth={2} />
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1720px] px-5 py-9 sm:px-9">
        <div className="mb-6">
          <h1 className="text-[clamp(1.65rem,1.9vw,2rem)] font-semibold leading-tight text-[#032147]">
            Project Alpha Board
          </h1>
          <div className="mt-4 h-1 w-16 rounded-full bg-[#ecad0a]" />
        </div>

        <DndContext
          id="project-alpha-board-dnd"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div
            className="kanban-scroll grid auto-cols-[minmax(18rem,1fr)] grid-flow-col gap-7 overflow-x-auto pb-5 xl:grid-flow-row xl:grid-cols-5 xl:overflow-visible"
            aria-label="Project Alpha Kanban board"
          >
            {columns.map((column, index) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tone={columnTones[index]}
                onAddCard={(columnId, title, details) => {
                  setColumns((currentColumns) =>
                    addCard(
                      currentColumns,
                      columnId,
                      createCard(title, details),
                    ),
                  );
                }}
                onDeleteCard={(cardId) => {
                  setColumns((currentColumns) =>
                    deleteCard(currentColumns, cardId),
                  );
                }}
                onRenameColumn={(columnId, name) => {
                  setColumns((currentColumns) =>
                    renameColumn(currentColumns, columnId, name),
                  );
                }}
              />
            ))}
          </div>
          <DragOverlay>
            {activeCard ? <KanbanCardPreview card={activeCard} /> : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
