# FairSharely EDU — aplikacija

Board, backlog i pošten prikaz doprinosa za studentske timove. **Svako se vidi, svako se računa.**

Studentski projekat · Agilni projektni menadžment · Fakultet savremenih umetnosti, Beograd · 2026

- Landing stranica: https://fairsharely-edu.github.io
- Dizajn (Figma): FairSharely EDU — UI MVP

---

## Stack

| | |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 + TypeScript |
| Stil | Tailwind CSS 4 — tokeni iz brend vodiča u `app/globals.css` |
| Prevlačenje | dnd-kit (board i redosled storija) |
| Baza i prijava | Supabase (planirano — vidi dole) |
| Hosting | Vercel |

## Pokretanje

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # provera pre push-a
```

## Ekrani

| Ruta | Ekran | Figma |
|---|---|---|
| `/prijava` | Prijava (Google + link na mejl) | 01 / M01 |
| `/novi-projekat` | Napravi projekat + poziv za ekipu | 02 / M02 |
| `/board` | Board — prevlačenje kartica između kolona | 03 / M03 |
| `/backlog` | Backlog — epici, storije, „Dodaj u sprint" | 04 / M04 |
| `/doprinos` | Doprinos — udeo završenih poena po članu | 05 / M05 |
| `/retrospektiva`, `/podesavanja` | označeni kao „Uskoro" | — |

Desktop (≥ 768 px) ima bočnu traku, telefon ima donju traku sa tabovima. Na telefonu se kartica drži pa prevuče na tab kolone.

## Kako su organizovani podaci

```
lib/
  types.ts       tipovi = predlog tabela u bazi
  mock-data.ts   PRIVREMENI demo podaci (usklađeni sa Figmom)
  store.tsx      stanje + akcije (moveTask, addTask, toggleStoryInSprint, …)
  stats.ts       proračuni za napredak sprinta i Doprinos
  format.ts      srpska množina, datumi
```

Komponente **ne čitaju** `mock-data.ts` direktno — sve ide preko `useAppStore()`. Zato je povezivanje baze posao u jednom mestu.

Doprinos se **računa** iz zadataka (udeo završenih poena), ne čuva se posebno. Kad se kartica prevuče u *Done*, Doprinos se odmah menja.

## Povezivanje baze (Supabase)

1. Napravi projekat na supabase.com i kopiraj `.env.example` u `.env.local` sa URL-om i *anon* ključem.
   **Nikada** ne stavljaj `service_role` ključ u kod ili u repozitorijum — repo je javan.
2. Napravi tabele po uzoru na `lib/types.ts`: `projects`, `members`, `sprints`, `tasks`, `epics`, `stories`.
3. `npm install @supabase/supabase-js @supabase/ssr`
4. U `lib/store.tsx`: početno stanje učitaj iz baze umesto iz `mock-data.ts`, a u svakoj akciji pored lokalne promene upiši isto u Supabase.
5. Prijava: na `/prijava` su označeni `TODO` — `signInWithOAuth` (Google) i `signInWithOtp` (link na mejl).
6. Uključi Row Level Security da član vidi samo svoje projekte.

## Rad u timu

- Ne radi direktno na `main` — napravi granu, otvori Pull Request.
- Vercel za svaki PR pravi preview link; posle merge-a u `main` sajt se sam ažurira.
- Pre push-a: `npm run build`.
