/**
 * PRIVREMENI PODACI ZA DEMO.
 *
 * Sve što aplikacija prikazuje dolazi odavde (preko lib/store.tsx).
 * Kada se poveže Supabase, ovaj fajl se zamenjuje upitima ka bazi —
 * ostatak aplikacije ne treba da se menja. Vidi README → "Povezivanje baze".
 *
 * Brojevi su usklađeni sa dizajnom u Figmi:
 * Sprint 2 = 13 od 24 poena urađeno; Doprinos 38 / 8 / 23 / 0 / 15 / 15 %.
 */
import type { Epic, Member, Project, Sprint, Story, Task } from "./types";

export const CURRENT_USER_ID = "sara";

export const project: Project = {
  id: "p1",
  name: "FairShare — grupni rad",
  course: "Agilni projektni menadžment",
  deadline: "2027-01-15",
  inviteCode: "k7d2-fs",
};

export const members: Member[] = [
  { id: "tamara", name: "Tamara", fullName: "Tamara", initials: "TA", color: "lavanda" },
  { id: "aleksa", name: "Aleksa", fullName: "Aleksa", initials: "AL", color: "nebo" },
  { id: "tijana", name: "Tijana", fullName: "Tijana", initials: "TI", color: "menta" },
  { id: "stanka", name: "Stanka", fullName: "Stanka", initials: "ST", color: "limun" },
  { id: "sara", name: "Sara", fullName: "Sara Popov", initials: "SA", color: "ruza" },
  { id: "jelena", name: "Jelena", fullName: "Jelena", initials: "JE", color: "pesak" },
];

/** Demo: sprint 2 se uvek završava za 3 dana od danas, da board izgleda "živo". */
function isoInDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const sprints: Sprint[] = [
  { id: "s1", number: 1, status: "zavrsen", endsOn: "2026-11-23" },
  { id: "s2", number: 2, status: "u-toku", endsOn: isoInDays(3) },
];

export const ACTIVE_SPRINT_ID = "s2";

export const tasks: Task[] = [
  // Sprint 2 — board
  { id: "t1", title: "Anketa: kako studenti dele zadatke", assigneeId: "stanka", points: 2, due: "2026-12-03", status: "todo", sprintId: "s2" },
  { id: "t2", title: "Biznis model: freemium i plan za univerzitete", assigneeId: "tijana", points: 3, due: "2026-12-05", status: "todo", sprintId: "s2" },
  { id: "t3", title: "Landing stranica sa listom čekanja", assigneeId: "sara", points: 3, due: "2026-12-06", status: "doing", sprintId: "s2" },
  { id: "t4", title: "Burndown izveštaj za sprint 1", assigneeId: "aleksa", points: 1, due: "2026-11-30", status: "doing", sprintId: "s2" },
  { id: "t5", title: "Wireframe: ekran Doprinos", assigneeId: "jelena", points: 2, due: "2026-11-29", status: "review", sprintId: "s2" },
  { id: "t6", title: "PRD — prva verzija", assigneeId: "tamara", points: 5, due: "2026-11-28", status: "done", sprintId: "s2" },
  { id: "t7", title: "User stories za MVP", assigneeId: "jelena", points: 2, due: "2026-11-27", status: "done", sprintId: "s2" },
  { id: "t8", title: "Konkurencija: Trello, Asana, Notion, Jira", assigneeId: "tijana", points: 3, due: "2026-11-26", status: "done", sprintId: "s2" },
  { id: "t9", title: "Logo, boje i tipografija", assigneeId: "sara", points: 2, due: "2026-11-25", status: "done", sprintId: "s2" },
  { id: "t10", title: "Kick-off i podela uloga", assigneeId: "aleksa", points: 1, due: "2026-11-24", status: "done", sprintId: "s2" },

  // Sprint 1 — završen (20 poena: 20 / 15 / 15 / 15 / 20 / 15 %)
  { id: "s1-1", title: "Istraživanje: kako timovi rade danas", assigneeId: "tamara", points: 4, due: "2026-11-20", status: "done", sprintId: "s1" },
  { id: "s1-2", title: "Intervjui sa 5 studenata", assigneeId: "aleksa", points: 3, due: "2026-11-19", status: "done", sprintId: "s1" },
  { id: "s1-3", title: "Persona i mapa korisnika", assigneeId: "tijana", points: 3, due: "2026-11-21", status: "done", sprintId: "s1" },
  { id: "s1-4", title: "Analiza predmeta i rokova", assigneeId: "stanka", points: 3, due: "2026-11-18", status: "done", sprintId: "s1" },
  { id: "s1-5", title: "Moodboard i pravac brenda", assigneeId: "sara", points: 4, due: "2026-11-22", status: "done", sprintId: "s1" },
  { id: "s1-6", title: "Plan sprintova", assigneeId: "jelena", points: 3, due: "2026-11-17", status: "done", sprintId: "s1" },
];

export const epics: Epic[] = [
  { id: "e1", name: "Prijava i projekat" },
  { id: "e2", name: "Board" },
  { id: "e3", name: "Doprinos" },
  { id: "e4", name: "Retrospektiva", ai: true },
];

export const stories: Story[] = [
  { id: "st1", epicId: "e1", order: 1, priority: "visok", points: 2, sprintId: "s2", text: "Kao student želim da se prijavim Google nalogom da ne pamtim još jednu lozinku." },
  { id: "st2", epicId: "e1", order: 2, priority: "visok", points: 3, sprintId: null, text: "Kao vođa tima želim da pošaljem link za poziv da ekipa uđe jednim klikom." },
  { id: "st3", epicId: "e2", order: 1, priority: "visok", points: 3, sprintId: null, text: "Kao član tima želim da prevučem karticu u drugu kolonu da ažuriram status." },
  { id: "st4", epicId: "e2", order: 2, priority: "srednji", points: 2, sprintId: null, text: "Kao član tima želim da na telefonu vidim samo svoje zadatke." },
  { id: "st5", epicId: "e3", order: 1, priority: "visok", points: 5, sprintId: null, text: "Kao član tima želim da vidim koliki je udeo svakog člana u sprintu." },
  { id: "st6", epicId: "e3", order: 2, priority: "srednji", points: 3, sprintId: null, text: "Kao mentor želim da vidim raspodelu rada kroz ceo projekat." },
  { id: "st7", epicId: "e4", order: 1, priority: "srednji", points: 5, sprintId: null, text: "Kao tim želimo da AI napiše kratak pregled sprinta da uštedimo vreme." },
  { id: "st8", epicId: "e4", order: 2, priority: "nizak", points: 2, sprintId: null, text: "Kao tim želimo da izmenimo retrospektivu i sačuvamo je kao zapisnik." },
];
