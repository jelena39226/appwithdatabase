/** Logo, znak i AI iskre — preuzeto iz Figme (UI MVP → Komponente). */

export function Logo({ height = 20, className }: { height?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/logo.svg"
      alt="FairSharely EDU"
      width={(height * 138) / 20}
      height={height}
      className={className}
    />
  );
}

/** Znak (četiri četvrtine). Na tamnoj podlozi: bele + jedna žar. */
export function Znak({ size = 38, onDark = false, className }: { size?: number; onDark?: boolean; className?: string }) {
  const a = onDark ? "#FFFFFF" : "#16161D";
  return (
    <svg width={size} height={size} viewBox="0 0 39 39" fill="none" aria-hidden className={className}>
      <path d="M18.048 18.048H1.536C1.536 13.6687 3.27565 9.46886 6.37225 6.37225C9.46887 3.27565 13.6688 1.536 18.048 1.536V18.048Z" fill={a} />
      <path d="M20.352 18.048V1.536C24.7313 1.536 28.9311 3.27565 32.0278 6.37225C35.1244 9.46886 36.864 13.6687 36.864 18.048H20.352Z" fill="#FF6B35" />
      <path d="M20.352 20.352H36.864C36.864 24.7313 35.1244 28.9311 32.0278 32.0278C28.9311 35.1244 24.7313 36.864 20.352 36.864V20.352Z" fill={a} />
      <path d="M18.048 20.352V36.864C13.6688 36.864 9.46887 35.1244 6.37225 32.0278C3.27565 28.9311 1.536 24.7313 1.536 20.352H18.048Z" fill={a} />
    </svg>
  );
}

/** Oznaka za AI funkcije (Retrospektiva). */
export function AiIskre({ size = 16, color = "#FF6B35", className }: { size?: number; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path d="M10 4C10.6 9.4 11.6 10.4 17 11C11.6 11.6 10.6 12.6 10 18C9.4 12.6 8.4 11.6 3 11C8.4 10.4 9.4 9.4 10 4Z" fill={color} />
      <path d="M18 1.5C18.3 4.2 18.8 4.7 21.5 5C18.8 5.3 18.3 5.8 18 8.5C17.7 5.8 17.2 5.3 14.5 5C17.2 4.7 17.7 4.2 18 1.5Z" fill={color} />
      <path d="M18.5 15.5C18.7 17.3 19.2 17.8 21 18C19.2 18.2 18.7 18.7 18.5 20.5C18.3 18.7 17.8 18.2 16 18C17.8 17.8 18.3 17.3 18.5 15.5Z" fill={color} />
    </svg>
  );
}
