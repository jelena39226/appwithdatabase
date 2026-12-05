"use client";

import { useDraggable } from "@dnd-kit/core";
import { Avatar, Poeni } from "@/components/ui/bits";
import { shortDate } from "@/lib/format";
import type { Member, Task } from "@/lib/types";

/** Kartica zadatka — naslov, avatar (boja člana), poeni, rok. Figma: Kartica zadatka. */
export function TaskCard({
  task,
  member,
  dragging = false,
  overlay = false,
  onEdit,
}: {
  task: Task;
  member: Member;
  dragging?: boolean;
  overlay?: boolean;
  onEdit?: () => void;
}) {
  const done = task.status === "done";
  return (
    <div
      className={`flex w-full flex-col gap-3 rounded-[10px] border border-kreda bg-papir p-3 text-left transition-shadow ${
        dragging ? "opacity-40" : ""
      } ${overlay ? "rotate-[1.5deg] shadow-xl" : "hover:shadow-sm"}`}
    >
      <div className="flex items-start gap-2"><p className={`min-w-0 flex-1 break-words text-sm font-medium ${done ? "text-grafit" : "text-tinta"}`}>{task.title}</p>{onEdit && <button type="button" title="Izmeni zadatak" aria-label={"Izmeni zadatak: "+task.title} onPointerDown={e=>e.stopPropagation()} onMouseDown={e=>e.stopPropagation()} onTouchStart={e=>e.stopPropagation()} onKeyDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();onEdit();}} className="shrink-0 rounded-md p-1 text-grafit hover:bg-magla hover:text-tinta focus-visible:outline-2 focus-visible:outline-tinta"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m16 3 5 5M3 21l5-1 13-13a2 2 0 0 0-5-5L3 15z"/></svg></button>}</div>
      <div className="flex items-center gap-2">
        <Avatar member={member} />
        <span className="flex-1" />
        <Poeni points={task.points} />
        <span className="text-[11px] text-grafit">{shortDate(task.due)}</span>
      </div>
    </div>
  );
}

/** Ista kartica, ali može da se prevuče. `dragId` mora biti jedinstven na stranici. */
export function DraggableTaskCard({ dragId, task, member, onEdit }: { dragId: string; task: Task; member: Member; onEdit: () => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: { taskId: task.id },
  });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onDoubleClick={(e) => { if (!isDragging && !(e.target instanceof Element && e.target.closest("button"))) onEdit(); }}
      title="Dvoklik za izmenu zadatka"
      aria-roledescription="kartica koja se prevlači"
      className="w-full cursor-grab touch-manipulation select-none active:cursor-grabbing"
    >
      <TaskCard task={task} member={member} dragging={isDragging} onEdit={onEdit} />
    </div>
  );
}
