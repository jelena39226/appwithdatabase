"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { NaslovEkrana, Poeni } from "@/components/ui/bits";
import { AiIskre } from "@/components/ui/brand";
import { useToast } from "@/components/ui/Toast";
import { EPIK, POEN, STORIJA, plural } from "@/lib/format";
import { useAppStore } from "@/lib/store";
import type { Epic, Priority, Story } from "@/lib/types";

const PRIORITY_LABEL: Record<Priority, string> = { visok: "VISOK", srednji: "SREDNJI", nizak: "NIZAK" };

/** 04 — Backlog. Storije po epicima; prevuci ⋮⋮ za redosled, "Dodaj u sprint" za sprint. */
export default function BacklogPage() {
  const { stories, epics, addEpic, addStory } = useAppStore();
  const toast = useToast();
  const [filter, setFilter] = useState<string>("svi");

  const totalPoints = stories.reduce((s, st) => s + st.points, 0);
  const visibleEpics = filter === "svi" ? epics : epics.filter((e) => e.id === filter);
  const [form,setForm]=useState<"epic"|"story"|null>(null);
  const [name,setName]=useState("");const [epicId,setEpicId]=useState("");const [priority,setPriority]=useState<Priority>("srednji");const [points,setPoints]=useState(2);const [busy,setBusy]=useState(false);
  const newStory=()=>{setName("");setEpicId(epics[0]?.id??"");setForm(epics.length?"story":"epic");};
  async function submit(e:React.FormEvent){e.preventDefault();if(!name.trim())return;setBusy(true);try{const ok=form==="epic"?await addEpic(name.trim()):await addStory(epicId,name.trim(),priority,points);if(ok){setForm(null);toast("Sačuvano.");}}finally{setBusy(false);}}

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex items-start gap-3 md:items-center">
        <NaslovEkrana
          title="Backlog"
          subtitle={
            <>
              {stories.length} {plural(stories.length, STORIJA)}
              <span className="hidden md:inline">
                {" "}· {epics.length} {plural(epics.length, EPIK)}
              </span>{" "}
              · {totalPoints} {plural(totalPoints, POEN)}
              <span className="hidden md:inline">. Prevuci storiju da promeniš redosled.</span>
            </>
          }
        />
        {/* Desktop filter */}
        <label className="relative hidden md:block">
          <span className="sr-only">Filtriraj po epiku</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="[field-sizing:content] appearance-none rounded-full border border-kreda bg-papir py-[11px] pl-5 pr-9 text-sm font-semibold outline-none hover:bg-magla"
          >
            <option value="svi">Svi epici</option>
            {epics.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs">▾</span>
        </label>
        <Dugme vrsta="sekundarno" onClick={()=>{setName("");setForm("epic");}}>+ Epic</Dugme>
        <Dugme onClick={newStory} className="max-md:mt-1.5 max-md:px-3 max-md:py-1.5 max-md:text-xs">
          <span className="md:hidden">+ Storija</span>
          <span className="hidden md:inline">+ Nova storija</span>
        </Dugme>
      </div>

      {form && <form onSubmit={submit} className="flex flex-col gap-3 rounded-xl border border-kreda bg-papir p-4">
      <h2 className="font-semibold">{form==="epic"?"Novi epic":"Nova user story"}</h2>
      <label>{form==="epic"?"Naziv":"Opis storije"}<input className="block w-full rounded border p-2" value={name} required onChange={e=>setName(e.target.value)}/></label>
      {form==="story"&&<><label>Epic<select className="block w-full border p-2" required value={epicId} onChange={e=>setEpicId(e.target.value)}>{epics.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label><label>Prioritet<select className="block border p-2" value={priority} onChange={e=>setPriority(e.target.value as Priority)}><option value="visok">Visok</option><option value="srednji">Srednji</option><option value="nizak">Nizak</option></select></label><label>Poeni<select className="block border p-2" value={points} onChange={e=>setPoints(Number(e.target.value))}>{[1,2,3,5,8,13].map(n=><option key={n}>{n}</option>)}</select></label></>}
      <div className="flex gap-2"><Dugme type="submit" disabled={busy}>Sačuvaj</Dugme><Dugme vrsta="sekundarno" disabled={busy} onClick={()=>setForm(null)}>Otkaži</Dugme></div></form>}
      {/* Telefon: filter čipovi */}
      <div className="no-scrollbar -mx-5 flex gap-1.5 overflow-x-auto px-5 md:hidden">
        {[{ id: "svi", name: "Svi" } as Epic, ...epics].map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setFilter(e.id)}
            aria-pressed={filter === e.id}
            className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-[7px] text-[13px] font-semibold ${
              filter === e.id ? "bg-tinta text-papir" : "border border-kreda bg-papir"
            }`}
          >
            {e.name === "Prijava i projekat" ? "Prijava" : e.name === "Retrospektiva" ? "Retro" : e.name}
            {e.ai && <AiIskre size={14} />}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4">
        {visibleEpics.map((epic) => (
          <EpicGroup key={epic.id} epic={epic} stories={stories.filter((s) => s.epicId === epic.id).sort((a, b) => a.order - b.order)} />
        ))}
      </div>
    </div>
  );
}

function EpicGroup({ epic, stories }: { epic: Epic; stories: Story[] }) {
  const { reorderStories } = useAppStore();
  const [open, setOpen] = useState(true);
  const points = stories.reduce((s, st) => s + st.points, 0);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(e: DragEndEvent) {
    if (!e.over || e.active.id === e.over.id) return;
    const ids = stories.map((s) => s.id);
    const next = arrayMove(ids, ids.indexOf(String(e.active.id)), ids.indexOf(String(e.over.id)));
    reorderStories(epic.id, next);
  }

  return (
    <section className="md:overflow-hidden md:rounded-[14px] md:border md:border-kreda md:bg-papir">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 py-1 text-left md:bg-kreda md:px-4 md:py-3"
      >
        <span className={`hidden text-xs font-medium text-grafit transition-transform md:inline ${open ? "" : "-rotate-90"}`}>▾</span>
        <span className="text-sm font-semibold">{epic.name}</span>
        {epic.ai && <AiIskre size={16} className="max-md:size-3.5" />}
        <span className="text-[13px] text-grafit md:hidden">· {stories.length}</span>
        <span className="hidden text-xs text-grafit md:inline">
          {stories.length} {plural(stories.length, STORIJA)} · {points} p
        </span>
      </button>
      {open && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={stories.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <ul className="mt-3 flex flex-col gap-4 md:mt-0 md:gap-0">
              {stories.map((s, i) => (
                <StoryRow key={s.id} story={s} last={i === stories.length - 1} />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </section>
  );
}

function StoryRow({ story, last }: { story: Story; last: boolean }) {
  const { activeSprint, sprints, toggleStoryInSprint } = useAppStore();
  const assignedSprint = sprints.find(s => s.id === story.sprintId);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: story.id });
  const inSprint = story.sprintId !== null;
  const high = story.priority === "visok";

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      if (!await toggleStoryInSprint(story.id)) return;
      toast(inSprint ? "Storija je vraćena u backlog." : `Dodato u Sprint ${activeSprint.number} i na Board.`);
    } finally { setBusy(false); }
  }

  const action = inSprint ? (
    <button
      type="button"
      onClick={toggle}
      disabled={busy || assignedSprint?.status === "zavrsen"}
      title={assignedSprint?.status === "zavrsen" ? "Završen sprint" : "Vrati u backlog"}
      className="whitespace-nowrap text-[11px] font-medium tracking-[0.06em] text-grafit hover:text-tinta"
    >
      U SPRINTU {assignedSprint?.number ?? activeSprint.number} ✓
    </button>
  ) : (
    <Dugme vrsta="sekundarno" velicina="S" disabled={busy} onClick={toggle}>
      Dodaj u sprint
    </Dugme>
  );

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative flex gap-2.5 rounded-[14px] border border-kreda bg-papir px-3 py-4 md:items-center md:gap-3.5 md:rounded-none md:border-0 md:py-3 md:pl-3 md:pr-4 ${
        last ? "" : "md:border-b md:border-kreda"
      } ${isDragging ? "z-10 shadow-lg" : ""}`}
    >
      <button
        ref={setActivatorNodeRef}
        {...listeners}
        {...attributes}
        type="button"
        aria-label="Prevuci da promeniš redosled"
        className="cursor-grab touch-none self-start px-1 text-sm font-semibold text-kreda hover:text-grafit active:cursor-grabbing md:self-auto"
      >
        ⋮⋮
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 md:flex-row md:items-center md:gap-3.5">
        <p className={`flex-1 text-sm ${inSprint ? "text-grafit" : "font-medium text-tinta"}`}>{story.text}</p>
        <div className="flex items-center gap-2 md:contents">
          <span
            className={`text-[11px] tracking-[0.06em] md:w-[76px] ${high ? "font-semibold text-tinta" : "font-medium text-grafit"}`}
          >
            {PRIORITY_LABEL[story.priority]}
          </span>
          <Poeni points={story.points} />
          <span className="flex-1 md:hidden" />
          <div className="flex justify-end md:w-[132px]">{action}</div>
        </div>
      </div>
    </li>
  );
}
