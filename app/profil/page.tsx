"use client";
import {useEffect,useState,type FormEvent} from "react";
import {createClient} from "@/lib/supabase/client";
import {Dugme} from "@/components/ui/Dugme";
import {Polje} from "@/components/ui/bits";
import {Logo} from "@/components/ui/brand";
export default function Profil(){
 const [id,setId]=useState("");const [email,setEmail]=useState("");const [name,setName]=useState("");const [created,setCreated]=useState("");const [busy,setBusy]=useState(true);const [message,setMessage]=useState("");
 useEffect(()=>{async function load(){try{const db=createClient();const {data:{user},error}=await db.auth.getUser();if(error||!user){window.location.replace("/prijava");return;}setId(user.id);setEmail(user.email??"");setCreated(user.created_at);const {data,error:profileError}=await db.from("profiles").select("full_name").eq("id",user.id).single();if(profileError)throw profileError;setName(data.full_name);}catch{setMessage("Profil nije učitan. Osveži stranicu.");}finally{setBusy(false);}}void load();},[]);
 async function save(e:FormEvent){e.preventDefault();if(!id||!name.trim())return;setBusy(true);setMessage("");try{const {error}=await createClient().from("profiles").update({full_name:name.trim()}).eq("id",id).select("id").single();if(error)throw error;setMessage("Profil je sačuvan.");}catch{setMessage("Profil nije sačuvan. Pokušaj ponovo.");}finally{setBusy(false);}}
 return <main className="mx-auto flex max-w-xl flex-col gap-6 p-6"><Logo height={24}/><h1 className="font-display text-3xl font-semibold">Moj profil</h1><form onSubmit={save} className="flex flex-col gap-4 rounded-xl border border-kreda bg-papir p-5"><Polje label="Ime i prezime" value={name} onChange={e=>setName(e.target.value)} required maxLength={120}/><Polje label="Mejl" value={email} readOnly/><p className="text-sm text-grafit">Datum registracije: {created?new Date(created).toLocaleDateString("sr-Latn-RS"):"—"}</p><Dugme type="submit" disabled={busy||!id||!name.trim()}>{busy?"Obrada…":"Sačuvaj profil"}</Dugme><p role="status">{message}</p></form><a href="/novi-projekat" className="underline">Moji projekti</a><Dugme vrsta="sekundarno" onClick={async()=>{await createClient().auth.signOut();window.location.assign("/prijava");}}>Odjavi se</Dugme></main>;
}
