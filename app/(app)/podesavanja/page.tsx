"use client";

import { Avatar } from "@/components/ui/bits";
import { Uskoro } from "@/components/ui/Uskoro";
import { fullDate } from "@/lib/format";
import { useAppStore } from "@/lib/store";

export default function PodesavanjaPage() {
  const { project, members } = useAppStore();
  return (
    <div className="flex flex-col gap-6">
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
