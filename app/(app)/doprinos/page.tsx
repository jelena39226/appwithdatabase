"use client";

import { useState } from "react";
import { Dugme } from "@/components/ui/Dugme";
import { Avatar, NaslovEkrana, memberBg } from "@/components/ui/bits";
import { useToast } from "@/components/ui/Toast";
import { POEN, ZADATAK, plural } from "@/lib/format";
import { contributionShares, memberSprintStats, type Share } from "@/lib/stats";
import { useAppStore } from "@/lib/store";

type View = "sprint" | "projekat";

/** 05 — Doprinos. Zajednički uvid u to ko je šta nosio. Nije ocena. */
export default function DoprinosPage() {
  const { tasks, members, sprints, activeSprint } = useAppStore();
  const toast = useToast();
  const [view, setView] = useState<View>("sprint");

  const sprint = contributionShares(tasks, members, activeSprint.id);
  const project = contributionShares(tasks, members, null);
  const projectPct = new Map(project.shares.map((s) => [s.member.id, s.pct]));
  const sprintPct = new Map(sprint.shares.map((s) => [s.member.id, s.pct]));

  const generate = () => toast("AI retrospektiva stiže uskoro — biće na ekranu Retrospektiva.");

  const segmented = (
    <div className="flex rounded-full bg-kreda p-[3px]" role="tablist" aria-label="Prikaz">
      {(
        [
          ["sprint", `Sprint ${activeSprint.number} (u toku)`],
          ["projekat", "Ceo projekat"],
        ] as const
      ).map(([v, label]) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={view === v}
          onClick={() => setView(v)}
          className={`flex-1 whitespace-nowrap rounded-full px-3.5 py-[7px] text-[13px] transition-colors ${
            view === v ? "bg-papir font-semibold text-tinta shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "font-medium text-grafit"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="flex items-center gap-3">
        <NaslovEkrana title="Doprinos" subtitle="Zajednički uvid u to ko je šta nosio. Nije ocena." />
        <div className="hidden md:block">{segmented}</div>
        <div className="hidden md:block">
          <Dugme ai onClick={generate}>
            Generiši retrospektivu
          </Dugme>
        </div>
      </div>
      <div className="md:hidden">{segmented}</div>

      {/* Kartice članova: lista na telefonu, mreža 3×2 na desktopu */}
      <ul className="overflow-hidden rounded-[14px] border border-kreda bg-papir md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent">
        {members.map((m) => {
          const stats = memberSprintStats(tasks, m.id, activeSprint.id);
          const big = view === "sprint" ? sprintPct.get(m.id)! : projectPct.get(m.id)!;
          const sprintLine =
            stats.doneCount > 0
              ? `${stats.doneCount} ${plural(stats.doneCount, ZADATAK)} · ${stats.donePoints} p`
              : `${stats.openPoints} p u toku`;
          const otherLine =
            view === "sprint" ? `Ceo projekat: ${projectPct.get(m.id)}%` : `Sprint ${activeSprint.number}: ${sprintPct.get(m.id)}%`;
          const otherShort =
            view === "sprint" ? `ceo projekat ${projectPct.get(m.id)}%` : `sprint ${activeSprint.number} ${sprintPct.get(m.id)}%`;
          return (
            <li
              key={m.id}
              className="flex items-center gap-3 border-b border-kreda px-4 py-3 last:border-b-0 md:items-end md:rounded-[14px] md:border md:bg-papir md:px-[18px] md:py-4 md:last:border-b"
            >
              <span className="md:hidden"><Avatar member={m} size={36} /></span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 md:gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="hidden md:inline-flex"><Avatar member={m} /></span>
                  <span className="text-[15px] font-semibold">{m.name}</span>
                </div>
                {/* telefon: jedan red */}
                <span className="truncate text-[11.5px] text-grafit md:hidden">
                  {sprintLine} · {otherShort}
                </span>
                {/* desktop: dva reda */}
                <span className="hidden flex-col gap-[3px] text-xs md:flex">
                  <span className="text-grafit">{sprintLine}</span>
                  <span className="font-medium">{otherLine}</span>
                </span>
              </div>
              <span
                className={`font-display text-[30px] font-bold leading-none tracking-[-0.02em] md:text-[44px] ${big === 0 ? "text-grafit" : "text-tinta"}`}
              >
                {big}%
              </span>
            </li>
          );
        })}
      </ul>

      {/* Grafikon */}
      <section className="flex flex-col gap-4 rounded-[14px] border border-kreda bg-papir p-4 md:gap-[18px] md:px-6 md:py-[22px]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col gap-1">
            <h2 className="text-base font-semibold md:text-lg">Raspodela rada kroz sprintove</h2>
            <p className="text-xs text-grafit md:text-[13px]">
              <span className="hidden md:inline">Udeo završenih poena po članu. </span>Ravnomerne trake znače ravnomeran rad.
            </p>
          </div>
          <Legend className="hidden md:flex" />
        </div>

        {sprints.map((s) => {
          const data = s.id === activeSprint.id ? sprint : contributionShares(tasks, members, s.id);
          return (
            <BarRow
              key={s.id}
              title={`Sprint ${s.number}`}
              note={s.status === "zavrsen" ? "završen" : s.status === "u-toku" ? "u toku" : "planiran"}
              shares={data.shares}
            />
          );
        })}
        <hr className="border-kreda" />
        <BarRow title="Ceo projekat" note={`${project.totalDone} ${plural(project.totalDone, POEN)} ukupno`} shares={project.shares} strong />
        <Legend className="flex md:hidden" />
      </section>

      <div className="md:hidden">
        <Dugme ai onClick={generate} className="w-full">
          Generiši retrospektivu
        </Dugme>
      </div>
    </div>
  );
}

function BarRow({ title, note, shares, strong = false }: { title: string; note: string; shares: Share[]; strong?: boolean }) {
  const visible = shares.filter((s) => s.points > 0);
  return (
    <div className="flex flex-col gap-1.5 md:flex-row md:items-center md:gap-4">
      <div className="flex gap-1 md:w-[130px] md:shrink-0 md:flex-col md:gap-0.5">
        <span className={`text-[13px] md:text-sm ${strong ? "font-semibold" : "font-medium"}`}>{title}</span>
        <span className="text-[13px] text-tinta md:text-xs md:text-grafit">
          <span className="md:hidden">· </span>
          {note}
        </span>
      </div>
      <div className="flex h-7 flex-1 gap-[2px] md:h-9 md:gap-[3px]" role="img" aria-label={`${title}: ${visible.map((s) => `${s.member.name} ${s.pct}%`).join(", ")}`}>
        {visible.length === 0 && <div className="flex-1 rounded-lg bg-magla" />}
        {visible.map((s) => (
          <div
            key={s.member.id}
            title={`${s.member.name} · ${s.pct}%`}
            className={`flex min-w-0 items-center justify-center overflow-hidden rounded-md text-[11px] font-semibold transition-[flex-grow] duration-500 md:rounded-lg md:text-xs ${memberBg[s.member.color]}`}
            style={{ flexGrow: s.points, flexBasis: 0 }}
          >
            <span className={s.pct < 10 ? "hidden md:inline" : ""}>{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Legend({ className = "" }: { className?: string }) {
  const { members } = useAppStore();
  return (
    <div className={`flex-wrap items-center gap-x-3.5 gap-y-2 ${className}`}>
      {members.map((m) => (
        <span key={m.id} className="flex items-center gap-1.5 text-xs font-medium text-grafit">
          <span className={`size-2.5 rounded-full ${memberBg[m.color]}`} />
          {m.name}
        </span>
      ))}
    </div>
  );
}
