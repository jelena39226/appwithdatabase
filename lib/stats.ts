/**
 * Proračuni za Board i Doprinos.
 * Doprinos = udeo ZAVRŠENIH poena po članu. Činjenice, ne ocena.
 * (Kada dođe baza, isto se može računati SQL upitom — logika ostaje ista.)
 */
import { percent } from "./format";
import type { Member, Task } from "./types";

export function sprintProgress(tasks: Task[], sprintId: string) {
  const inSprint = tasks.filter((t) => t.sprintId === sprintId);
  const total = inSprint.reduce((s, t) => s + t.points, 0);
  const done = inSprint.filter((t) => t.status === "done").reduce((s, t) => s + t.points, 0);
  return { total, done, pct: percent(done, total) };
}

export type Share = { member: Member; points: number; pct: number };

/** Udeo završenih poena po članu — za jedan sprint ili za ceo projekat (sprintId = null). */
export function contributionShares(tasks: Task[], members: Member[], sprintId: string | null): {
  shares: Share[];
  totalDone: number;
} {
  const done = tasks.filter((t) => t.status === "done" && (sprintId === null || t.sprintId === sprintId));
  const totalDone = done.reduce((s, t) => s + t.points, 0);
  const shares = members.map((member) => {
    const points = done.filter((t) => t.assigneeId === member.id).reduce((s, t) => s + t.points, 0);
    return { member, points, pct: percent(points, totalDone) };
  });
  return { shares, totalDone };
}

/** Brojke za karticu člana: završeni zadaci i poeni u sprintu, poeni u toku. */
export function memberSprintStats(tasks: Task[], memberId: string, sprintId: string) {
  const mine = tasks.filter((t) => t.assigneeId === memberId && t.sprintId === sprintId);
  const done = mine.filter((t) => t.status === "done");
  return {
    doneCount: done.length,
    donePoints: done.reduce((s, t) => s + t.points, 0),
    openPoints: mine.filter((t) => t.status !== "done").reduce((s, t) => s + t.points, 0),
  };
}
