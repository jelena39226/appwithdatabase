"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Polje } from "@/components/ui/bits";
import { Logo } from "@/components/ui/brand";
import { useToast } from "@/components/ui/Toast";
import { useAppStore } from "@/lib/store";

/**
 * 02 — Novi projekat.
 * TODO (baza): insert u tabelu projects + generisanje invite koda.
 */
export default function NoviProjekatPage() {
  const router = useRouter();
  const toast = useToast();
  const { project, updateProject } = useAppStore();
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [deadline, setDeadline] = useState("2027-01-15");
  const inviteLink = `fairsharely.app/p/${project.inviteCode}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${inviteLink}`);
      toast("Link je kopiran — pošalji ga u grupni čet.");
    } catch {
      toast(inviteLink);
    }
  }

  function create(e: FormEvent) {
    e.preventDefault();
    updateProject({
      ...(name.trim() && { name: name.trim() }),
      ...(course.trim() && { course: course.trim() }),
      ...(deadline && { deadline }),
    });
    router.push("/board");
  }

  return (
    <form onSubmit={create} className="flex min-h-dvh flex-col md:items-center md:gap-8 md:pt-10">
      {/* Zaglavlje */}
      <header className="flex w-full items-center justify-between px-5 py-3 md:px-12 md:py-0">
        <Link href="/prijava" className="text-xl md:hidden" aria-label="Nazad">
          ←
        </Link>
        <Logo height={20} className="hidden md:block" />
        <span className="text-[13px] font-medium text-grafit">Korak 2 od 2</span>
      </header>

      <div className="flex w-full flex-1 flex-col gap-5 px-6 pt-3 md:w-[560px] md:flex-none md:gap-7 md:rounded-[20px] md:border md:border-kreda md:bg-papir md:p-10">
        <div className="flex flex-col gap-1.5 md:gap-2">
          <h1 className="font-display text-[30px] font-semibold tracking-[-0.02em] md:text-[32px]">Napravi projekat</h1>
          <p className="text-sm text-grafit">
            Jedan projekat = jedan grupni rad.<span className="hidden md:inline"> Sve možeš da promeniš kasnije.</span>
          </p>
        </div>

        <Polje label="Naziv projekta" placeholder="npr. FairShare — grupni rad" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="flex flex-col gap-5 md:flex-row md:gap-3">
          <Polje
            label="Predmet"
            placeholder="npr. Agilni projektni menadžment"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="md:flex-1"
          />
          <Polje label="Rok za predaju" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="md:w-[160px]" />
        </div>

        <hr className="hidden border-kreda md:block" />

        {/* Pozovi ekipu */}
        <section className="flex flex-col gap-2.5 rounded-[14px] border border-kreda bg-papir p-4 md:rounded-none md:border-0 md:p-0">
          <h2 className="text-[15px] font-semibold md:text-base">Pozovi ekipu</h2>
          <p className="text-[13px] text-grafit">Pošalji link u grupni čet. Članovi se pridružuju jednim klikom.</p>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1 truncate rounded-[10px] bg-magla px-3.5 py-[11px] text-sm font-medium">{inviteLink}</div>
            <Dugme vrsta="sekundarno" onClick={copy} className="max-md:px-3 max-md:py-1.5 max-md:text-xs">
              <span className="md:hidden">Kopiraj</span>
              <span className="hidden md:inline">Kopiraj link</span>
            </Dugme>
          </div>
        </section>

        {/* Akcije */}
        <div className="mt-auto flex flex-col-reverse items-center gap-3 pb-8 pt-4 md:mt-0 md:flex-row md:justify-end md:p-0">
          <Link href="/board" className="text-sm font-medium text-grafit hover:text-tinta">
            Pozovi kasnije
          </Link>
          <Dugme type="submit" className="w-full md:w-auto">
            Napravi projekat
          </Dugme>
        </div>
      </div>
    </form>
  );
}
