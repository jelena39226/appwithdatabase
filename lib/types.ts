/**
 * Tipovi podataka za FairSharely EDU.
 * Ovo je i predlog šeme baze: svaka grupa ovde = jedna tabela u Supabase-u.
 */

/** Boje članova iz brend vodiča (Tailwind: bg-lavanda, bg-nebo, …) */
export type MemberColor = "lavanda" | "nebo" | "menta" | "limun" | "ruza" | "pesak";

export type Member = {
  id: string;
  name: string; // "Tamara"
  fullName: string; // "Tamara Petrović"
  initials: string; // "TA"
  color: MemberColor;
};

export type Project = {
  id: string;
  name: string; // "FairShare — grupni rad"
  course: string; // "Agilni projektni menadžment"
  startDate?: string; // Planirani datum početka (ISO), nezavisno od created_at
  deadline: string; // ISO datum
  inviteCode: string; // "k7d2-fs"
};

export type SprintStatus = "zavrsen" | "u-toku" | "planiran";

export type Sprint = {
  id: string;
  number: number; // 1, 2, 3…
  status: SprintStatus;
  endsOn: string; // ISO datum
};

export type TaskStatus = "todo" | "doing" | "review" | "done";

export type Task = {
  id: string;
  title: string;
  assigneeId: string;
  points: number;
  due: string; // ISO datum
  status: TaskStatus;
  sprintId: string;
};

export type Priority = "visok" | "srednji" | "nizak";

export type Epic = {
  id: string;
  name: string;
  ai?: boolean; // AI funkcija (iskre ✦)
};

export type Story = {
  id: string;
  epicId: string;
  text: string; // "Kao student želim…"
  priority: Priority;
  points: number;
  sprintId: string | null; // null = još nije u sprintu
  order: number; // redosled unutar epika
};
