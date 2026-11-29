import type { ComponentProps, ReactNode } from "react";
import type { Member, MemberColor } from "@/lib/types";

/** Tailwind klase za boje članova (pune klase, da ih Tailwind pronađe). */
export const memberBg: Record<MemberColor, string> = {
  lavanda: "bg-lavanda",
  nebo: "bg-nebo",
  menta: "bg-menta",
  limun: "bg-limun",
  ruza: "bg-ruza",
  pesak: "bg-pesak",
};

/** Avatar člana tima — boja člana iz brend vodiča. */
export function Avatar({
  member,
  size = 24,
  ring = false,
  className = "",
}: {
  member: Member;
  size?: 24 | 36;
  ring?: boolean;
  className?: string;
}) {
  return (
    <span
      title={member.fullName}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-tinta ${memberBg[member.color]} ${
        size === 36 ? "size-9 text-xs" : "size-6 text-[9px]"
      } ${ring ? "border-2 border-magla" : ""} ${className}`}
    >
      {member.initials}
    </span>
  );
}

/** Poeni — mala pilula "3 p". */
export function Poeni({ points, className = "" }: { points: number; className?: string }) {
  return (
    <span className={`shrink-0 rounded-full bg-magla px-[7px] py-0.5 text-[11px] font-semibold text-tinta ${className}`}>
      {points} p
    </span>
  );
}

/** Polje — oznaka + unos. */
export function Polje({
  label,
  className = "",
  ...input
}: { label: string; className?: string } & ComponentProps<"input">) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className="text-[13px] font-medium text-tinta">{label}</span>
      <input
        className="w-full rounded-[10px] border border-kreda bg-papir px-3.5 py-[11px] text-sm text-tinta placeholder:text-grafit outline-none transition-colors focus:border-tinta"
        {...input}
      />
    </label>
  );
}

/** Prekidač (uklj./isklj.) */
export function Prekidac({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? "bg-tinta" : "bg-kreda"}`}
    >
      <span
        className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-papir shadow-sm transition-transform ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

/** Naslov ekrana (Bricolage) + podnaslov. */
export function NaslovEkrana({ title, subtitle, children }: { title: ReactNode; subtitle?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <h1 className="font-display text-[28px] font-semibold tracking-[-0.02em] md:text-[32px]">{title}</h1>
      {subtitle && <p className="text-[13px] text-grafit md:text-sm">{subtitle}</p>}
      {children}
    </div>
  );
}
