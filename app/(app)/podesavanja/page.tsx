"use client";

import Link from "next/link";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Dugme } from "@/components/ui/Dugme";
import { Avatar, NaslovEkrana } from "@/components/ui/bits";
import { fullDate } from "@/lib/format";
import { useAppStore } from "@/lib/store";

const rowClass = "flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-magla focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-tinta";
function Arrow() {
  return <span aria-hidden="true" className="shrink-0 text-lg text-grafit">›</span>;
}

export default function PodesavanjaPage() {
  const { project, members } = useAppStore();
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function invite() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await createClient().from("invitations").insert({ project_id: project.id }).select("token").single();
      if (error || !data) { setMessage("Samo vlasnik projekta može kreirati pozivnicu."); return; }
      setLink(window.location.origin + "/novi-projekat?invite=" + data.token);
      setMessage("Pozivnica važi sedam dana.");
    } catch {
      setMessage("Pozivnica nije kreirana. Pokušaj ponovo.");
    } finally { setBusy(false); }
  }

  async function signOut() {
    setSigningOut(true);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      window.location.assign("/prijava");
    } catch {
      window.alert("Odjava nije uspela.");
      setSigningOut(false);
    }
  }

  return (
    <div className="flex max-w-[760px] flex-col gap-6">
      <NaslovEkrana title="Podešavanja" subtitle="Upravljaj nalogom, projektom i članovima tima." />

      <section aria-labelledby="nalog" className="flex flex-col gap-2">
        <h2 id="nalog" className="px-1 text-[11px] font-semibold tracking-[0.08em] text-grafit uppercase">Nalog</h2>
        <div className="divide-y divide-kreda overflow-hidden rounded-[14px] border border-kreda bg-papir">
          <Link href="/profil" className={rowClass}>
            <span><span className="block text-sm font-semibold">Moj profil</span><span className="mt-1 block text-xs text-grafit">Lični podaci i nalog</span></span><Arrow />
          </Link>
          <Link href="/novi-projekat" className={rowClass}>
            <span><span className="block text-sm font-semibold">Moji projekti</span><span className="mt-1 block text-xs text-grafit">Pregled i izbor projekta</span></span><Arrow />
          </Link>
        </div>
      </section>

      <section aria-labelledby="projekat" className="flex flex-col gap-2">
        <h2 id="projekat" className="px-1 text-[11px] font-semibold tracking-[0.08em] text-grafit uppercase">Projekat</h2>
        <div className="rounded-[14px] border border-kreda bg-papir p-5">
          <p className="font-display text-xl font-semibold tracking-[-0.02em]">{project.name}</p>
          {project.course && <p className="mt-1 text-sm text-grafit">{project.course}</p>}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-kreda pt-3 text-sm">
            <span className="text-grafit">Rok za predaju</span>
            <span className="font-medium">{project.deadline ? fullDate(project.deadline) : "Nije definisan"}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="tim" className="flex flex-col gap-2">
        <h2 id="tim" className="px-1 text-[11px] font-semibold tracking-[0.08em] text-grafit uppercase">Tim</h2>
        <div className="flex flex-col gap-4 rounded-[14px] border border-kreda bg-papir p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="text-sm font-semibold">Članovi tima</h3><p className="mt-1 text-xs text-grafit">Broj članova: {members.length}</p></div>
            <Dugme velicina="S" vrsta="sekundarno" disabled={busy} onClick={invite}>{busy ? "Kreiranje…" : "+ Pozovi člana"}</Dugme>
          </div>
          <div className="divide-y divide-kreda border-t border-kreda">
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-3 py-3 text-sm font-medium">
                <Avatar member={m} size={36} /><span className="min-w-0 break-words">{m.fullName}</span>
              </div>
            ))}
          </div>
          {link && <div className="flex flex-col gap-2 rounded-[10px] bg-magla p-3">
            <label htmlFor="invite-link" className="text-xs font-medium">Link pozivnice</label>
            <div className="flex flex-wrap items-center gap-2">
              <input id="invite-link" readOnly value={link} onFocus={(e)=>e.target.select()} className="min-w-0 flex-1 rounded-[8px] border border-kreda bg-papir px-3 py-2 text-xs" />
              <Dugme velicina="S" vrsta="sekundarno" onClick={async()=>{try{await navigator.clipboard.writeText(link);setMessage("Link kopiran.");}catch{setMessage("Kopiraj link ručno.");}}}>Kopiraj</Dugme>
            </div>
          </div>}
          {message && <p role="status" className="text-xs text-grafit">{message}</p>}
        </div>
      </section>

      <p className="px-1 text-xs text-grafit">Izmena projekta, članova i obaveštenja biće dostupna u narednoj verziji.</p>
      <div className="border-t border-kreda px-1 pt-4">
        <button type="button" disabled={signingOut} onClick={signOut} className="rounded-md py-2 text-sm font-medium text-tinta underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-tinta disabled:opacity-50">{signingOut ? "Odjavljivanje…" : "Odjavi se"}</button>
      </div>
    </div>
  );
}
