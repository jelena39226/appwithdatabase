"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dugme } from "@/components/ui/Dugme";
import { Avatar } from "@/components/ui/bits";
import { Uskoro } from "@/components/ui/Uskoro";
import { fullDate } from "@/lib/format";
import { useAppStore } from "@/lib/store";

export default function PodesavanjaPage() {
  const { project, members } = useAppStore();
  const [link,setLink]=useState("");const [message,setMessage]=useState("");
  async function invite(){const {data,error}=await createClient().from("invitations").insert({project_id:project.id}).select("token").single();if(error){setMessage("Samo vlasnik projekta može kreirati pozivnicu.");return;}setLink(window.location.origin+"/novi-projekat?invite="+data.token);setMessage("Pozivnica važi sedam dana.");}
  return (
    <div className="flex flex-col gap-6">
      <Dugme onClick={async()=>{const {error}=await createClient().auth.signOut();if(error){window.alert("Odjava nije uspela.");return;}window.location.assign("/prijava");}}>Odjavi se</Dugme>
      <a href="/profil" className="underline">Moj profil</a>
      <a href="/novi-projekat" className="underline">Moji projekti</a>
      <section className="flex flex-col gap-3 rounded-xl border border-kreda p-4"><Dugme onClick={invite}>Pozovi člana tima</Dugme>{link&&<><input readOnly value={link} className="border p-2"/><Dugme vrsta="sekundarno" onClick={async()=>{try{await navigator.clipboard.writeText(link);setMessage("Link kopiran.");}catch{setMessage("Kopiraj link ručno.");}}}>Kopiraj link</Dugme></>}<p role="status">{message}</p></section>
      <Uskoro title="Podešavanja">Izmena projekta, članova i obaveštenja stiže uskoro.</Uskoro>
      <section className="flex max-w-[560px] flex-col gap-4 rounded-[14px] border border-kreda bg-papir p-6">
        <div>
          <p className="text-[11px] font-medium tracking-[0.06em] text-grafit">PROJEKAT</p>
          <p className="font-semibold">{project.name}</p>
          <p className="text-sm text-grafit">
            {project.course} · rok {fullDate(project.deadline)}
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          <p className="text-[11px] font-medium tracking-[0.06em] text-grafit">TIM</p>
          {members.map((m) => (
            <div key={m.id} className="flex items-center gap-2.5 text-sm font-medium">
              <Avatar member={m} />
              {m.fullName}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
