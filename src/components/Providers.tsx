"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

let smooth: Lenis | null = null;
/** Glide to the top; jump if the visitor prefers less motion. */
export const scrollToTop = () => (smooth ? smooth.scrollTo(0, { force: true }) : window.scrollTo(0, 0));

/* ---------- Smooth scroll: one driver (the GSAP ticker) feeding ScrollTrigger ---------- */
function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12, stopInertiaOnNavigate: true });
    smooth = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      smooth = null;
    };
  }, []);
  return null;
}

/* ---------- Toasts: open and close animations, stack fades as one group ---------- */
type ToastKind = "ok" | "error" | "info";
type Toast = { id: number; text: string; kind: ToastKind; closing: boolean };
const ToastCtx = createContext<(text: string, kind?: ToastKind) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

function Toaster({ toasts, close }: { toasts: Toast[]; close: (id: number) => void }) {
  return (
    <div className="toasts" role="region" aria-label="Avisos" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.kind}`} data-closing={t.closing || undefined} role="status">
          <span className="toast-dot" aria-hidden />
          <span>{t.text}</span>
          <button type="button" className="toast-x" onClick={() => close(t.id)} aria-label="Cerrar aviso">
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
      ))}
    </div>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const n = useRef(0);

  const close = useCallback((id: number) => {
    setToasts((l) => l.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), 260);
  }, []);

  const push = useCallback(
    (text: string, kind: ToastKind = "ok") => {
      const id = ++n.current;
      setToasts((l) => [...l.slice(-2), { id, text, kind, closing: false }]);
      setTimeout(() => close(id), 4200);
    },
    [close],
  );

  return (
    <ToastCtx.Provider value={push}>
      <SmoothScroll />
      {children}
      <Toaster toasts={toasts} close={close} />
    </ToastCtx.Provider>
  );
}
