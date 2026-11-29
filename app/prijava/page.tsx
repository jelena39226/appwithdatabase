"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState, type FormEvent } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Polje } from "@/components/ui/bits";
import { Logo, Znak } from "@/components/ui/brand";

export default function PrijavaPage() {
  useEffect(()=>{const token=new URLSearchParams(window.location.search).get("invite");if(token)sessionStorage.setItem("fairshare-invite",token);},[]);
  const [mode,setMode]=useState<"login"|"register"|"reset">("login");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase=createClient();
      if(mode==="reset") {
        const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/auth/callback?next=reset"});
        if(error) throw error;
        setMessage("Ako nalog postoji, proveri mejl za promenu lozinke.");
      } else if(mode==="register") {
        const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin+"/auth/callback"}});
        if(error) throw error;
        if(data.session) window.location.assign("/novi-projekat");
        else setMessage("Proveri mejl i potvrdi registraciju.");
      } else {
        const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
        if(error) throw error;
        window.location.assign("/novi-projekat");
      }
    } catch { setMessage(mode==="login"?"Prijava nije uspela. Proveri mejl, lozinku i potvrdu naloga.":"Zahtev nije uspeo. Proveri podatke i pokušaj ponovo."); }
    finally {setBusy(false);}
  }
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      {/* Brend panel */}
      <section className="flex flex-col gap-5 bg-tinta px-6 pb-8 pt-10 text-papir md:w-[620px] md:shrink-0 md:justify-between md:px-16 md:py-14">
        <Znak size={38} onDark className="size-6 md:size-[38px]" />
        <div className="flex flex-col gap-4 md:gap-5">
          <h1 className="font-display text-[38px] font-bold leading-[40px] tracking-[-0.02em] md:text-[56px] md:leading-[60px]">
            Ko je šta uradio?
            <br />
            Sada se zna.
          </h1>
          <p className="text-[15px] text-kreda md:text-base">Board, backlog i pošten prikaz doprinosa — za ceo tim.</p>
        </div>
        <p className="hidden text-xs font-medium text-grafit md:block">FairSharely EDU · za studentske timove</p>
      </section>

      <section className="flex flex-1 items-start justify-center px-6 py-7 md:items-center md:py-10">
        <div className="flex w-full max-w-[380px] flex-col gap-4 md:gap-5">
          <Logo height={20} className="hidden md:block" />
          <h2 className="text-2xl font-semibold">{mode==="login"?"Prijavi se":mode==="register"?"Registruj se":"Zaboravljena lozinka"}</h2>
          <form onSubmit={submit} className="flex flex-col gap-4">
            <Polje label="Mejl" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} />
            {mode!=="reset" && <Polje label="Lozinka" type="password" autoComplete={mode==="register"?"new-password":"current-password"} required minLength={mode==="register"?8:undefined} value={password} onChange={e=>setPassword(e.target.value)} />}
            <Dugme type="submit" disabled={busy}>{busy?"Obrada…":mode==="login"?"Prijavi se":mode==="register"?"Registruj se":"Pošalji link"}</Dugme>
          </form>
          {message && <p role="status" className="text-sm">{message}</p>}
          <Dugme vrsta="sekundarno" disabled={busy} onClick={()=>{setMode(mode==="login"?"register":"login");setMessage("");setPassword("");}}>{mode==="login"?"Nemaš nalog? Registruj se":"Nazad na prijavu"}</Dugme>
          {mode==="login" && <button type="button" className="text-sm underline" onClick={()=>{setMode("reset");setMessage("");}}>Zaboravljena lozinka?</button>}
        </div>
      </section>
    </div>
  );
}
