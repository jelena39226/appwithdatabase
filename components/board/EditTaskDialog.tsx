"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Polje, Avatar } from "@/components/ui/bits";
import { useAppStore } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import type { Task } from "@/lib/types";

export function EditTaskDialog({ task, onClose }: { task: Task; onClose: () => void }) {
  const { members, updateTask } = useAppStore();
  const toast = useToast();
  const [title, setTitle] = useState(task.title);
  const [assigneeId, setAssigneeId] = useState(task.assigneeId);
  const [points, setPoints] = useState(String(task.points));
  const [due, setDue] = useState(task.due);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { const el = dialog.current; if (el && !el.open) el.showModal(); return () => { if (el?.open) el.close(); }; }, []);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const value = Number(points);
    if (!title.trim() || !members.some(m=>m.id===assigneeId) || points.trim()==="" || !Number.isInteger(value) || value<0 || value>2147483647) {
      setError("Unesi naziv, člana tima i nenegativan ceo broj poena."); return;
    }
    setBusy(true); setError("");
    try {
      if (await updateTask(task.id,{title:title.trim(),assigneeId,points:value,due})) {
        toast("Izmene zadatka su sačuvane."); onClose();
      } else setError("Izmene nisu sačuvane. Pokušaj ponovo.");
    } catch { setError("Izmene nisu sačuvane. Pokušaj ponovo."); }
    finally { setBusy(false); }
  }
  return (
    <dialog ref={dialog} aria-labelledby="edit-task-title" onCancel={e=>{e.preventDefault();if(!busy)onClose();}} className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[460px] overflow-auto rounded-[20px] border border-kreda bg-papir p-6 text-tinta shadow-xl backdrop:bg-tinta/40">
      <form onSubmit={submit} className="flex flex-col gap-5">
        <h2 id="edit-task-title" className="font-display text-2xl font-semibold tracking-[-0.02em]">Izmeni zadatak</h2>
        <Polje label="Naziv zadatka" value={title} onChange={e=>setTitle(e.target.value)} required disabled={busy} />
        <fieldset disabled={busy}>
          <legend className="mb-2 text-[13px] font-medium">Odgovorna osoba</legend>
          <div className="flex flex-wrap gap-2">
            {members.map(m=><button key={m.id} type="button" aria-pressed={assigneeId===m.id} onClick={()=>setAssigneeId(m.id)} className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm ${assigneeId===m.id?"border-tinta bg-magla":"border-kreda bg-papir"}`}><Avatar member={m}/>{m.fullName}</button>)}
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <Polje label="Story Points" type="number" min={0} max={2147483647} step={1} required value={points} onChange={e=>setPoints(e.target.value)} disabled={busy}/>
          <Polje label="Rok" type="date" value={due} onChange={e=>setDue(e.target.value)} disabled={busy}/>
        </div>
        {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-2"><Dugme vrsta="sekundarno" disabled={busy} onClick={onClose}>Otkaži</Dugme><Dugme type="submit" disabled={busy||!title.trim()}>{busy?"Čuvanje…":"Sačuvaj izmene"}</Dugme></div>
      </form>
    </dialog>
  );
}
