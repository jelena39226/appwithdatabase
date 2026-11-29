"use client";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dugme } from "@/components/ui/Dugme";
import { Polje } from "@/components/ui/bits";
export default function ResetPassword(){
 const [password,setPassword]=useState("");const [message,setMessage]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);try{const {error}=await createClient().auth.updateUser({password});if(error)throw error;await createClient().auth.signOut();window.location.assign("/prijava");}catch{setMessage("Promena nije uspela. Zatraži novi link.");}finally{setBusy(false);}}
 return <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 p-6"><h1 className="text-2xl font-semibold">Nova lozinka</h1><Polje label="Nova lozinka" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)}/><Dugme type="submit" disabled={busy}>Sačuvaj</Dugme><p role="status">{message}</p></form>;
}
