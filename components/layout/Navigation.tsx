"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { Avatar } from "@/components/ui/bits";
import { AiIskre, Logo } from "@/components/ui/brand";

const items = [
  { href: "/board", label: "Board", short: "Board" },
  { href: "/backlog", label: "Backlog", short: "Backlog" },
  { href: "/doprinos", label: "Doprinos", short: "Doprinos" },
  { href: "/retrospektiva", label: "Retrospektiva", short: "Retro", ai: true },
  { href: "/podesavanja", label: "Podešavanja", short: "Profil" },
];

/** Bočna traka — desktop (Figma: Bočna traka, 232 px). */
export function Sidebar() {
  const pathname = usePathname();
  const { project, currentUser } = useAppStore();

  return (
    <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col gap-1 border-r border-kreda bg-papir px-4 pb-5 pt-6 md:flex">
      <Link href="/board" className="pb-6 pl-2.5" aria-label="FairSharely EDU — Board">
        <Logo height={17} />
      </Link>
      <nav className="flex flex-col gap-1" aria-label="Glavna navigacija">
        {items.map((it) => {
          const active = pathname.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-[9px] text-sm text-tinta transition-colors ${
                active ? "bg-zar-svetli font-semibold" : "font-medium hover:bg-magla"
              }`}
            >
              {it.label}
              {it.ai && <AiIskre size={16} />}
            </Link>
          );
        })}
      </nav>
      <div className="flex-1" />
      <div className="flex flex-col gap-1 pb-4 pl-2.5">
        <span className="text-[11px] font-medium tracking-[0.06em] text-grafit">PROJEKAT</span>
        <span className="text-[13px] font-semibold">{project.name}</span>
        <span className="text-xs text-grafit">{project.course}</span>
      </div>
      <div className="flex items-center gap-2.5 border-t border-kreda pl-2.5 pt-3.5">
        <Avatar member={currentUser} />
        <span className="text-[13px] font-medium">{currentUser.fullName}</span>
      </div>
    </aside>
  );
}

/** Donja navigacija — telefon (Figma: Tab traka (mobilni)). */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Glavna navigacija"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-kreda bg-papir px-2 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden"
    >
      {items.map((it) => {
        const active = pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 items-center justify-center gap-1 py-1.5 text-[13px] ${
              active ? "font-semibold text-zar" : "font-medium text-grafit"
            }`}
          >
            {it.short}
            {it.ai && <AiIskre size={14} />}
          </Link>
        );
      })}
    </nav>
  );
}
