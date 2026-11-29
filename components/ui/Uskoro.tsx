import type { ReactNode } from "react";
import { NaslovEkrana } from "./bits";

/** Ekran koji još nije dizajniran — jasno označen, u tonu brenda. */
export function Uskoro({ title, icon, children }: { title: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <NaslovEkrana title={<span className="inline-flex items-center gap-2">{title}{icon}</span>} />
      <div className="flex max-w-[560px] flex-col gap-2 rounded-[14px] border border-dashed border-kreda bg-papir p-6">
        <span className="text-[11px] font-semibold tracking-[0.06em] text-zar">USKORO</span>
        <div className="text-sm text-grafit">{children}</div>
      </div>
    </div>
  );
}
