"use client";

import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fade a whole block in as ONE group, so overlapping children never show through each other. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.fromTo(ref.current, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.8, delay, ease: "power3.out", scrollTrigger: { trigger: ref.current, start: "top 88%", once: true } });
  }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}

/** Headline revealed line by line, words slide up from a clipped mask. */
export function TextReveal({ text, className = "", as: Tag = "h2" }: { text: string; className?: string; as?: "h1" | "h2" | "h3" | "p" }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.from(".tr-w", { yPercent: 110, duration: 0.9, stagger: 0.06, ease: "power4.out", scrollTrigger: { trigger: ref.current, start: "top 90%", once: true } });
  }, { scope: ref as React.RefObject<HTMLElement> });
  const Comp = Tag as "h2";
  return (
    <Comp ref={ref as React.RefObject<HTMLHeadingElement>} className={className} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden>
          <span className="tr-mask">
            <span className="tr-w">{w}</span>
          </span>{" "}
        </span>
      ))}
    </Comp>
  );
}

/** A sentence that lights up word by word as you scroll through it. */
export function ScrubText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    if (reduced()) return;
    gsap.fromTo(".sw", { opacity: 0.22 }, { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ref.current, start: "top 78%", end: "bottom 45%", scrub: 0.4 } });
  }, { scope: ref });
  return (
    <p ref={ref} className="say">
      <span className="sr-only">{text}</span>
      <span aria-hidden>{text.split(" ").map((w, i) => <span key={i} className="sw">{w} </span>)}</span>
    </p>
  );
}

/** Number that pops in: counts up and overshoots once when it scrolls into view. */
export function PopNumber({ value, suffix = "", label }: { value: number; suffix?: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(reduced() ? value : 0);
  useGSAP(() => {
    if (reduced()) return;
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: ref.current,
      start: "top 90%",
      once: true,
      onEnter: () => {
        gsap.to(o, { v: value, duration: 1.4, ease: "power2.out", onUpdate: () => setShown(Math.round(o.v)) });
        gsap.fromTo(".pn-val", { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2.4)" });
      },
    });
  }, { scope: ref });
  return (
    <div ref={ref} className="stat">
      <div className="pn-val num">{shown.toLocaleString("es-ES")}{suffix}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

/** Card that tilts toward the pointer / finger in 3D. */
export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const set = (e: React.PointerEvent) => {
    if (reduced()) return;
    const r = ref.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current!.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
    ref.current!.style.setProperty("--ry", `${(x * 16).toFixed(2)}deg`);
    ref.current!.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    ref.current!.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const reset = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };
  return (
    <div className="tilt-wrap">
      <div ref={ref} className={`tilt ${className}`} onPointerMove={set} onPointerLeave={reset} onPointerCancel={reset} onPointerUp={reset}>
        {children}
      </div>
    </div>
  );
}

/** Words that swap in place with a roll animation. */
export function WordSwap({ words, className = "" }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduced()) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2400);
    return () => clearInterval(t);
  }, [words.length]);
  return (
    <span className={`swap ${className}`} style={{ "--n": words.length } as CSSProperties}>
      <span className="sr-only">{words[0]}</span>
      {/* drawn by CSS, so search engines read the word once */}
      <span className="swap-word" key={i} data-word={words[i]} aria-hidden />
    </span>
  );
}

/** Confetti burst on a canvas. Call burst() from an event. */
export function useConfetti() {
  return (x?: number, y?: number) => {
    if (reduced()) return;
    const c = document.createElement("canvas");
    c.className = "confetti";
    c.width = innerWidth;
    c.height = innerHeight;
    document.body.appendChild(c);
    const g = c.getContext("2d")!;
    const cx = x ?? innerWidth / 2;
    const cy = y ?? innerHeight / 2;
    const colors = ["#6f9bff", "#dbe6ff", "#ffffff", "#3d6bff", "#a8c0ff"];
    const bits = Array.from({ length: 90 }, () => {
      const a = Math.random() * Math.PI * 2;
      const s = 5 + Math.random() * 9;
      return { x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 5, r: Math.random() * 6, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6 };
    });
    let t = 0;
    const frame = () => {
      g.clearRect(0, 0, c.width, c.height);
      t++;
      for (const b of bits) {
        b.vy += 0.32;
        b.vx *= 0.985;
        b.x += b.vx;
        b.y += b.vy;
        b.r += 0.2;
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.r);
        g.globalAlpha = Math.max(0, 1 - t / 100);
        g.fillStyle = b.c;
        g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      }
      if (t < 100) requestAnimationFrame(frame);
      else c.remove();
    };
    requestAnimationFrame(frame);
  };
}
