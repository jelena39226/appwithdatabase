"use client";
import { useEffect,useState,type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dugme } from "@/components/ui/Dugme";
import { Polje } from "@/components/ui/bits";
import { Logo } from "@/components/ui/brand";
export default function Page(){
 const [token,setToken]=useState(""); 
 useEffect(()=>{const q=new URLSearchParams(window.location.search).get("invite");if(q)sessionStorage.setItem("fairshare-invite",q);setToken(q??sessionStorage.getItem("fairshare-invite")??"");},[]);
 async function join(){setBusy(true);try{const {data,error}=await createClient().rpc("join_project",{p_token:token});if(error)throw error;sessionStorage.removeItem("fairshare-invite");open(data);}catch{setMessage("Pozivnica nije važeća ili je istekla.");}finally{setBusy(false);}}
 const [projects,setProjects]=useState<{id:string;name:string}[]>([]);
 const [name,setName]=useState("");const [course,setCourse]=useState("");const [deadline,setDeadline]=useState("");const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");
 useEffect(()=>{createClient().from("projects").select("id,name").order("created_at",{ascending:false}).then(({data,error})=>{if(error)setMessage("Učitavanje projekata nije uspelo.");else setProjects(data??[]);});},[]);
 function open(id:string){sessionStorage.setItem("fairshare-project",id);window.location.assign("/board");}
 async function create(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");try{
 const {data,error}=await createClient().rpc("create_project_with_sprint",{p_name:name.trim(),p_course:course.trim(),p_deadline:deadline});if(error)throw error;open(data);
 }catch{setMessage("Kreiranje projekta nije uspelo.");}finally{setBusy(false);}}
 return <main className="mx-auto flex max-w-xl flex-col gap-6 p-6"><Logo height={24}/><h1 className="font-display text-3xl font-semibold">Moji projekti</h1>{token&&<Dugme disabled={busy} onClick={join}>Prihvati pozivnicu</Dugme>}<label>Link ili kod pozivnice<input className="block w-full border p-2" value={token} onChange={e=>{const v=e.target.value;try{setToken(new URL(v).searchParams.get("invite")??v);}catch{setToken(v);}}}/></label>{token&&<Dugme vrsta="sekundarno" onClick={()=>{sessionStorage.removeItem("fairshare-invite");setToken("");}}>Otkaži pozivnicu</Dugme>}{projects.map(p=><Dugme key={p.id} vrsta="sekundarno" onClick={()=>open(p.id)}>{p.name}</Dugme>)}<form onSubmit={create} className="flex flex-col gap-4 rounded-xl border border-kreda bg-papir p-5"><h2 className="text-xl font-semibold">Napravi projekat</h2><Polje label="Naziv projekta" required value={name} onChange={e=>setName(e.target.value)}/><Polje label="Predmet" value={course} onChange={e=>setCourse(e.target.value)}/><Polje label="Rok za predaju" type="date" required value={deadline} onChange={e=>setDeadline(e.target.value)}/><Dugme type="submit" disabled={busy}>Napravi projekat</Dugme></form><p role="status">{message}</p><Dugme vrsta="sekundarno" onClick={async()=>{await createClient().auth.signOut();window.location.assign("/prijava");}}>Odjavi se</Dugme></main>;
}
