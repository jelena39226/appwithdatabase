import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { AiIskre } from "./brand";

/**
 * Dugme — pilula. Primarno = Žar (jedna glavna akcija po ekranu).
 * Figma: Komponente → Dugme (vrsta: Primarno / Sekundarno, veličina: M / S, AI).
 */
type Common = {
  vrsta?: "primarno" | "sekundarno";
  velicina?: "M" | "S";
  ai?: boolean;
  className?: string;
  children: ReactNode;
};

function classes({ vrsta = "primarno", velicina = "M", className = "" }: Omit<Common, "children" | "ai">) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-full font-semibold text-tinta whitespace-nowrap transition-[filter,transform] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none";
  const size = velicina === "S" ? "px-3 py-1.5 text-xs" : "px-5 py-[11px] text-sm";
  const look =
    vrsta === "primarno"
      ? "bg-zar hover:brightness-105"
      : "bg-papir border border-kreda hover:bg-magla";
  return `${base} ${size} ${look} ${className}`;
}

export function Dugme({ vrsta, velicina, ai, className, children, ...rest }: Common & ComponentProps<"button">) {
  return (
    <button type="button" className={classes({ vrsta, velicina, className })} {...rest}>
      {ai && <AiIskre size={velicina === "S" ? 14 : 16} color={vrsta === "sekundarno" ? "#FF6B35" : "#16161D"} />}
      {children}
    </button>
  );
}

export function DugmeLink({ vrsta, velicina, ai, className, children, href }: Common & { href: string }) {
  return (
    <Link href={href} className={classes({ vrsta, velicina, className })}>
      {ai && <AiIskre size={velicina === "S" ? 14 : 16} color={vrsta === "sekundarno" ? "#FF6B35" : "#16161D"} />}
      {children}
    </Link>
  );
}
