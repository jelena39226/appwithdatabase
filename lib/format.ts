/** Pomoćne funkcije za srpski tekst, datume i brojeve. */

/** Množina: plural(1, ["zadatak","zadatka","zadataka"]) → "zadatak" */
export function plural(n: number, [one, few, many]: [string, string, string]): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

export const ZADATAK: [string, string, string] = ["zadatak", "zadatka", "zadataka"];
export const STORIJA: [string, string, string] = ["storija", "storije", "storija"];
export const POEN: [string, string, string] = ["poen", "poena", "poena"];
export const EPIK: [string, string, string] = ["epik", "epika", "epika"];
export const DAN: [string, string, string] = ["dan", "dana", "dana"];

const MESECI = ["jan.", "feb.", "mar.", "apr.", "maj", "jun", "jul", "avg.", "sep.", "okt.", "nov.", "dec."];

/** "2026-12-03" → "3. dec." */
export function shortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return `${d.getDate()}. ${MESECI[d.getMonth()]}`;
}

/** "2027-01-15" → "15. 1. 2027." */
export function fullDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
}

/** Koliko je dana ostalo do kraja sprinta, kao tekst za oznaku. */
export function daysLeftLabel(endsOnIso: string, today = new Date()): string {
  const end = new Date(`${endsOnIso}T00:00:00`);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  if (days <= 0) return "završava se danas";
  return `još ${days} ${plural(days, DAN)}`;
}

export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}
