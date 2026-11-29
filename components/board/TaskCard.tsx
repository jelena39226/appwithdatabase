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
}: {
  task: Task;
  member: Member;
  dragging?: boolean;
  overlay?: boolean;
}) {
  const done = task.status === "done";
  return (
    <div
      className={`flex w-full flex-col gap-3 rounded-[10px] border border-kreda bg-papir p-3 text-left transition-shadow ${
        dragging ? "opacity-40" : ""
      } ${overlay ? "rotate-[1.5deg] shadow-xl" : "hover:shadow-sm"}`}
    >
      <p className={`text-sm font-medium ${done ? "text-grafit" : "text-tinta"}`}>{task.title}</p>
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
export function DraggableTaskCard({ dragId, task, member }: { dragId: string; task: Task; member: Member }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: dragId,
    data: { taskId: task.id },
  });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      aria-roledescription="kartica koja se prevlači"
      className="w-full cursor-grab touch-manipulation select-none active:cursor-grabbing"
    >
      <TaskCard task={task} member={member} dragging={isDragging} />
    </div>
  );
}
