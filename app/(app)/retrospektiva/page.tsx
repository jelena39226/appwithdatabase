"use client";
import {useEffect,useState} from "react";
import {useAppStore} from "@/lib/store";
import {createClient} from "@/lib/supabase/client";
import {analyzeSprint} from "@/lib/retrospective";
import type {Task} from "@/lib/types";
import {Dugme} from "@/components/ui/Dugme";
export default function RetrospektivaPage(){
 const {project,sprints,activeSprint,tasks,members}=useAppStore();
 const [selected,setSelected]=useState(sprints.filter(s=>s.status==="zavrsen").at(-1)?.id??activeSprint.id);
 const sprint=sprints.find(s=>s.id===selected)??activeSprint;
 const [snapshot,setSnapshot]=useState<{id:string;tasks:Task[]}|null>(null);const [notes,setNotes]=useState("");const [message,setMessage]=useState("");const [loading,setLoading]=useState(false);const [busy,setBusy]=useState(false);
 useEffect(()=>{let ignore=false;setSnapshot(null);setNotes("");setMessage("");if(sprint.status!=="zavrsen"){setLoading(false);return;}setLoading(true);
 createClient().from("sprint_retrospectives").select("task_snapshot,notes").eq("project_id",project.id).eq("sprint_id",sprint.id).maybeSingle().then(({data,error})=>{if(ignore)return;setLoading(false);if(error||!data){setMessage("Istorijski presek nije dostupan.");return;}setSnapshot({id:sprint.id,tasks:data.task_snapshot as Task[]});setNotes(data.notes);});return()=>{ignore=true;};},[project.id,sprint.id,sprint.status]);
 const historical=sprint.status==="zavrsen";const available=!historical||snapshot?.id===sprint.id;
 const data=analyzeSprint(historical?snapshot?.tasks??[]:tasks.filter(t=>t.sprintId===sprint.id),members);
 async function save(){setBusy(true);try{const {error}=await createClient().from("sprint_retrospectives").update({notes}).eq("project_id",project.id).eq("sprint_id",sprint.id).select("sprint_id").single();if(error)throw error;setMessage("Zapisnik sačuvan.");}catch{setMessage("Čuvanje nije uspelo.");}finally{setBusy(false);}}
 return <div className="flex flex-col gap-5"><h1 className="font-display text-3xl font-semibold">Retrospektiva</h1><p className="text-sm text-grafit">Automatska analiza zasnovana na podacima, bez generativne AI. Poeni nisu ocena kvaliteta rada.</p>
 <label>Sprint<select className="ml-3 rounded border p-2" value={sprint.id} onChange={e=>setSelected(e.target.value)}>{sprints.map(s=><option key={s.id} value={s.id}>Sprint {s.number} · {s.status}</option>)}</select></label>
 {loading?<p>Učitavanje…</p>:available?<><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{[["Završeni zadaci",data.doneCount+"/"+data.count],["Završeni poeni",data.completed+"/"+data.total],["Realizacija poena",data.pct+"%"],["Nezavršeni zadaci",data.open.length]].map(([label,value])=><section key={label} className="rounded-xl border border-kreda bg-papir p-4"><p className="text-sm text-grafit">{label}</p><p className="text-2xl font-bold">{value}</p></section>)}</div>
 <section className="rounded-xl border border-kreda p-4"><h2 className="font-semibold">Raspodela rada</h2>{data.workload.map(m=><div key={m.id} className="flex justify-between border-b border-kreda py-2"><span>{m.name}</span><span>{m.done} / {m.total} p</span></div>)}</section>
 <section className="rounded-xl border border-kreda p-4"><h2 className="font-semibold">Nezavršeni zadaci</h2>{data.open.length?data.open.map(t=><p key={t.id} className="py-1">{t.title} · {t.points} p</p>):<p>Nema nezavršenih zadataka.</p>}</section>
 <section className="rounded-xl border border-kreda p-4"><h2 className="font-semibold">Predlozi za naredni sprint</h2><ul className="list-disc pl-5">{data.recommendations.map(r=><li key={r}>{r}</li>)}</ul></section>
 {historical?<section className="flex flex-col gap-3"><label htmlFor="retro-notes">Zapisnik tima</label><textarea id="retro-notes" className="min-h-40 rounded-xl border border-kreda p-3" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Šta je bilo dobro? Šta menjamo? Ko preuzima naredne korake?"/><Dugme disabled={busy} onClick={save}>Sačuvaj zapisnik</Dugme></section>:<p>Radna analiza. Zapisnik se čuva nakon završetka sprinta.</p>}</>:null}<p role="status">{message}</p></div>;
}
