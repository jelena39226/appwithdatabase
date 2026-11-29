"use client";

import { createClient } from "@/lib/supabase/client";
import { useState, type FormEvent } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Polje } from "@/components/ui/bits";
import { Logo, Znak } from "@/components/ui/brand";
import { useToast } from "@/components/ui/Toast";

/** Supabase OAuth and magic-link login. */
export default function PrijavaPage() {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);

  async function onGoogle() {
    setBusy(true);
    try {
      const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/auth/callback" } });
      if (error) throw error;
    } catch { toast("Google prijava nije uspela. Proveri konfiguraciju."); setBusy(false); }
  }

  async function onEmail(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError(true);
      return;
    }
    setBusy(true);
    try {
      const { error } = await createClient().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.origin + "/auth/callback" } });
      if (error) throw error;
      toast("Proveri mejl za link za prijavu.");
    } catch { toast("Slanje linka nije uspelo. Pokušaj ponovo."); } finally { setBusy(false); }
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

      {/* Forma */}
      <section className="flex flex-1 items-start justify-center px-6 py-7 md:items-center md:py-10">
        <div className="flex w-full max-w-[380px] flex-col gap-4 md:gap-5">
          <Logo height={20} className="hidden md:block" />
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[22px] font-semibold md:text-2xl">Prijavi se</h2>
            <p className="hidden text-sm text-grafit md:block">Za 5 minuta napraviš projekat, pozoveš ekipu i vidiš board.</p>
          </div>
          <Dugme vrsta="sekundarno" className="w-full" onClick={onGoogle} disabled={busy}>
            Nastavi sa Google nalogom
          </Dugme>
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-kreda" />
            <span className="text-xs text-grafit">ili mejlom</span>
            <span className="h-px flex-1 bg-kreda" />
          </div>
          <form onSubmit={onEmail} className="flex flex-col gap-4 md:gap-5" noValidate>
            <Polje
              label="Mejl"
              type="email"
              autoComplete="email"
              placeholder="tvoj@fakultet.rs"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(false);
              }}
              aria-invalid={error}
            />
            {error && <p className="-mt-2 text-xs text-[#c2410c]">Upiši ispravnu mejl adresu, npr. ime@fakultet.rs</p>}
            <Dugme type="submit" className="w-full" disabled={busy}>
              Pošalji mi link za prijavu
            </Dugme>
          </form>
          <p className="text-xs text-grafit">Bez lozinke — link stiže na mejl za par sekundi.</p>
        </div>
      </section>
    </div>
  );
}
