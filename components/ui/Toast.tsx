"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

/** Kratka poruka na dnu ekrana ("Kopirano", "Uskoro…"). */
const ToastContext = createContext<(msg: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2600);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 transition-all duration-200 md:bottom-8 ${
          msg ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {msg && <div className="rounded-full bg-tinta px-4 py-2.5 text-sm font-medium text-papir shadow-lg">{msg}</div>}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
