"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState, type ReactNode } from "react";
import { EditTaskDialog } from "@/components/board/EditTaskDialog";
import { AddTaskDialog } from "@/components/board/AddTaskDialog";
import { DraggableTaskCard, TaskCard } from "@/components/board/TaskCard";
import { Dugme } from "@/components/ui/Dugme";
import { Avatar, Prekidac } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";
import { daysLeftLabel } from "@/lib/format";
import { sprintProgress } from "@/lib/stats";
import { useAppStore } from "@/lib/store";
import type { TaskStatus } from "@/lib/types";

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: "todo", label: "To do" },
  { status: "doing", label: "Doing" },
  { status: "review", label: "Review" },
  { status: "done", label: "Done" },
];

/** 03 — Board. Kartice se prevlače između kolona (desktop) ili na tab kolone (telefon). */
export default function BoardPage() {
  const { tasks, members, activeSprint, currentUserId, memberById, moveTask, advanceSprint, project, sprints } = useAppStore();
  const toast = useToast();
  const [closing,setClosing]=useState(false);const [endDate,setEndDate]=useState("");const [busy,setBusy]=useState(false);
  async function advance(){if(!endDate)return;setBusy(true);try{if(await advanceSprint(endDate)){setClosing(false);toast("Novi sprint je pokrenut.");}}finally{setBusy(false);}}
  const [mobileColumn, setMobileColumn] = useState<TaskStatus>("todo");
  const [onlyMine, setOnlyMine] = useState(false);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editingTask = tasks.find(t => t.id === editingId && t.sprintId === activeSprint.id);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const sprintTasks = tasks.filter((t) => t.sprintId === activeSprint.id);
  const progress = sprintProgress(tasks, activeSprint.id);
  const byStatus = (s: TaskStatus, mineOnly = false) =>
    sprintTasks.filter((t) => t.status === s && (!mineOnly || t.assigneeId === currentUserId));

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  function onDragStart(e: DragStartEvent) {
    setDraggingId(e.active.data.current?.taskId ?? null);
  }

  async function onDragEnd(e: DragEndEvent) {
    setDraggingId(null);
    const taskId = e.active.data.current?.taskId as string | undefined;
    const status = e.over?.data.current?.status as TaskStatus | undefined;
    if (!taskId || !status) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === status) return;
    if(!await moveTask(taskId, status))return;
    const col = COLUMNS.find((c) => c.status === status)!.label;
    toast(status === "done" ? "Bravo! Zadatak je u Done — Doprinos je ažuriran." : `Premešteno u ${col}.`);
  }

  const draggingTask = draggingId ? tasks.find((t) => t.id === draggingId) : null;

  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDraggingId(null)}>
      <div className="flex h-full flex-col gap-4 md:gap-6">
        {/* Sprint traka */}
        <div className="flex flex-col gap-2 md:gap-3.5">
          <div className="flex items-center gap-2.5 md:gap-3">
            <h1 className="font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[32px]">Sprint {activeSprint.number}</h1>
            <span suppressHydrationWarning className="rounded-full border border-kreda bg-papir px-2.5 py-1 text-xs font-medium">
              {daysLeftLabel(activeSprint.endsOn)}
            </span>
            <span className="flex-1" />
            <span className="hidden pr-1.5 md:flex" aria-label="Tim">
              {members.map((m) => (
                <Avatar key={m.id} member={m} ring className="-mr-1.5" />
              ))}
            </span>
            <Dugme onClick={() => setAdding(true)} className="max-md:px-3 max-md:py-1.5 max-md:text-xs md:ml-3">
              <span className="md:hidden">+ Zadatak</span>
              <span className="hidden md:inline">+ Dodaj zadatak</span>
            </Dugme>
          </div>
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-kreda md:h-2 md:flex-1" role="progressbar" aria-valuenow={progress.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Napredak sprinta">
              <div className="absolute inset-y-0 left-0 rounded-full bg-zar transition-[width] duration-500" style={{ width: `${progress.pct}%` }} />
            </div>
            <p className="text-xs font-medium text-grafit md:text-[13px]">
              {progress.pct}% urađeno · {progress.done} od {progress.total} poena
            </p>
          </div>
        </div>

        <section className="flex flex-col gap-2 rounded-xl border border-kreda p-3"><div className="flex flex-wrap gap-2 text-sm">{sprints.map(s=><span key={s.id} className="rounded-full border px-3 py-1">Sprint {s.number} · {s.status}</span>)}</div><Dugme vrsta="sekundarno" onClick={()=>setClosing(!closing)}>Završi sprint i pokreni sledeći</Dugme>{closing&&<form onSubmit={e=>{e.preventDefault();void advance();}} className="flex flex-col gap-2"><p className="text-sm">Samo vlasnik projekta može završiti sprint. Nezavršeni zadaci prelaze u naredni sprint, završeni ostaju u istoriji, a storije se vraćaju u backlog.</p><label>Rok novog sprinta<input type="date" required max={project.deadline||undefined} value={endDate} onChange={e=>setEndDate(e.target.value)} className="ml-2 border p-2"/></label><Dugme type="submit" disabled={busy||!endDate}>Potvrdi</Dugme></form>}</section>
        {/* DESKTOP: četiri kolone */}
        <div className="hidden min-h-[calc(100dvh-200px)] grid-cols-4 gap-4 md:grid">
          {COLUMNS.map((col) => (
            <Column key={col.status} status={col.status} label={col.label} count={byStatus(col.status).length}>
              {byStatus(col.status).map((t) => (
                <DraggableTaskCard key={t.id} dragId={`d-${t.id}`} task={t} member={memberById(t.assigneeId)!} onEdit={()=>setEditingId(t.id)} />
              ))}
            </Column>
          ))}
        </div>

        {/* TELEFON: tabovi kolona + lista */}
        <div className="flex flex-col gap-4 md:hidden">
          <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5" role="tablist" aria-label="Kolone">
            {COLUMNS.map((col) => (
              <ColumnTab
                key={col.status}
                status={col.status}
                label={col.label}
                count={byStatus(col.status, onlyMine).length}
                active={mobileColumn === col.status}
                onSelect={() => setMobileColumn(col.status)}
              />
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <span className="flex-1 text-[13px] font-medium">Samo moji zadaci</span>
            <Prekidac checked={onlyMine} onChange={setOnlyMine} label="Samo moji zadaci" />
          </div>
          <div className="flex flex-col gap-2.5" role="tabpanel">
            {byStatus(mobileColumn, onlyMine).map((t) => (
              <DraggableTaskCard key={t.id} dragId={`m-${t.id}`} task={t} member={memberById(t.assigneeId)!} onEdit={()=>setEditingId(t.id)} />
            ))}
            {byStatus(mobileColumn, onlyMine).length === 0 && (
              <p className="rounded-[10px] border border-dashed border-kreda px-4 py-6 text-center text-[13px] text-grafit">
                {onlyMine ? "Nemaš zadatke u ovoj koloni." : "Ovde još nema zadataka."}
              </p>
            )}
          </div>
          <p className="text-xs text-grafit">Drži karticu i prevuci je na drugi tab da promeniš status.</p>
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
        {draggingTask ? (
          <div className="w-[250px] max-w-[80vw]">
            <TaskCard task={draggingTask} member={memberById(draggingTask.assigneeId)!} overlay />
          </div>
        ) : null}
      </DragOverlay>

      <AddTaskDialog open={adding} onClose={() => setAdding(false)} />
      {editingTask && <EditTaskDialog key={editingTask.id} task={editingTask} onClose={()=>setEditingId(null)} />}
    </DndContext>
  );
}

function Column({ status, label, count, children }: { status: TaskStatus; label: string; count: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${status}`, data: { status } });
  return (
    <section
      ref={setNodeRef}
      aria-label={`${label}, ${count}`}
      className={`flex min-w-0 flex-col gap-2.5 rounded-[14px] p-2.5 transition-colors ${isOver ? "bg-zar-svetli outline-2 outline-dashed outline-zar/50" : "bg-kreda/45"}`}
    >
      <h2 className="flex items-center gap-2 py-1 pl-1.5 text-sm font-semibold">
        {label}
        <span className="text-[13px] font-medium text-grafit">{count}</span>
      </h2>
      {children}
    </section>
  );
}

function ColumnTab({
  status,
  label,
  count,
  active,
  onSelect,
}: {
  status: TaskStatus;
  label: string;
  count: number;
  active: boolean;
  onSelect: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `tab-${status}`, data: { status } });
  return (
    <button
      ref={setNodeRef}
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`flex shrink-0 items-center gap-[5px] rounded-full px-3 py-[7px] text-[13px] font-semibold transition-colors ${
        isOver ? "scale-105 bg-zar text-tinta" : active ? "bg-tinta text-papir" : "border border-kreda bg-papir text-tinta"
      }`}
    >
      {label}
      <span className={`text-xs font-medium ${active && !isOver ? "text-kreda" : "text-grafit"}`}>{count}</span>
    </button>
  );
}
