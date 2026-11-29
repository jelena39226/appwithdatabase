"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Polje, memberBg } from "@/components/ui/bits";
import { useAppStore } from "@/lib/store";

const POINTS = [1, 2, 3, 5, 8];

/** Novi zadatak — ide u "To do" aktivnog sprinta. TODO (baza): insert u tabelu tasks. */
export function AddTaskDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { members, currentUserId, addTask } = useAppStore();
  const [title, setTitle] = useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [assigneeId, setAssigneeId] = useState(currentUserId);
  const [points, setPoints] = useState(2);
  const [due, setDue] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });
  const firstField = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    firstField.current?.querySelector("input")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, busy]);

  if (!open) return null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || busy) return;
    if (!members.some(m=>m.id===assigneeId)){setError("Izaberi člana tima.");return;}
    setBusy(true);setError("");
    try {const saved=await addTask({ title: title.trim(), assigneeId, points, due });
    if(!saved){setError("Zadatak nije sačuvan. Proveri poruku greške i pokušaj ponovo.");return;}
    setTitle("");onClose();}catch{setError("Upis zadatka nije uspeo.");}finally{setBusy(false);}
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-tinta/40 md:items-center" onClick={()=>{if(!busy)onClose();}}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="novi-zadatak"
        className="flex w-full flex-col gap-5 rounded-t-[20px] bg-papir p-6 pb-8 md:max-w-[440px] md:rounded-[20px] md:pb-6"
      >
        <h2 id="novi-zadatak" className="font-display text-2xl font-semibold tracking-[-0.02em]">
          Novi zadatak
        </h2>
        <div ref={firstField}>
          <Polje label="Šta treba uraditi?" placeholder="npr. Prezentacija za 7. decembar" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-[13px] font-medium">Ko preuzima</legend>
          <div className="flex flex-wrap gap-2">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setAssigneeId(m.id)}
                aria-pressed={assigneeId === m.id}
                className={`flex items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-[13px] font-medium transition-colors ${
                  assigneeId === m.id ? "border-tinta bg-magla" : "border-kreda bg-papir"
                }`}
              >
                <span className={`flex size-6 items-center justify-center rounded-full text-[9px] font-semibold ${memberBg[m.color]}`}>{m.initials}</span>
                {m.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex gap-3">
          <fieldset className="flex flex-1 flex-col gap-1.5">
            <legend className="mb-1.5 text-[13px] font-medium">Poeni</legend>
            <div className="flex gap-1.5">
              {POINTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPoints(p)}
                  aria-pressed={points === p}
                  className={`size-9 rounded-full text-sm font-semibold transition-colors ${
                    points === p ? "bg-tinta text-papir" : "border border-kreda bg-papir"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </fieldset>
          <Polje label="Rok" type="date" value={due} onChange={(e) => setDue(e.target.value)} className="w-[150px]" />
        </div>

        {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex items-center justify-end gap-3 pt-1">
          <button type="button" disabled={busy} onClick={onClose} className="text-sm font-medium text-grafit hover:text-tinta">
            Otkaži
          </button>
          <Dugme type="submit" disabled={busy||!title.trim()}>
            {busy?"Upisivanje…":"Dodaj zadatak"}
          </Dugme>
        </div>
      </form>
    </div>
  );
}
